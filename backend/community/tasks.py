from app.celery import app
from django.db import models
import logging
import os

logger = logging.getLogger(__name__)

# 触发封禁的举报阈值
REPORT_THRESHOLD = 3
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3:latest")
OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")

@app.task
def process_reports():
    """
    定时检查未处理的举报
    当同一用户被举报超过阈值时，AI 分析决定是否封禁
    """
    from django.contrib.auth.models import User
    from django.db.models import Count
    from .models import ContentReport, UserBan

    # 找出未处理举报数量超过阈值的用户
    # 通过 comment__user 或 media__user 统计
    from django.db.models import Q

    # 被举报的评论作者
    comment_reports = (
        ContentReport.objects
        .filter(resolved=False, comment__isnull=False)
        .values("comment__user")
        .annotate(count=Count("id"))
        .filter(count__gte=REPORT_THRESHOLD)
    )

    # 被举报的媒体上传者
    media_reports = (
        ContentReport.objects
        .filter(resolved=False, media__isnull=False)
        .values("media__user")
        .annotate(count=Count("id"))
        .filter(count__gte=REPORT_THRESHOLD)
    )

    user_ids = set()
    for r in comment_reports:
        user_ids.add(r["comment__user"])
    for r in media_reports:
        user_ids.add(r["media__user"])

    if not user_ids:
        logger.info("process_reports: no users to review")
        return

    for user_id in user_ids:
        # 跳过已封禁的用户
        if UserBan.objects.filter(user_id=user_id).exists():
            continue

        analyze_user_reports.delay(user_id)

    logger.info(f"process_reports: queued {len(user_ids)} users for review")


@app.task
def analyze_user_reports(user_id: int):
    """AI 分析用户的举报内容，决定是否封禁"""
    import httpx, json
    from django.contrib.auth.models import User
    from .models import ContentReport, UserBan



    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return

    # 收集所有未处理的举报内容
    reports = ContentReport.objects.filter(
        resolved=False
    ).filter(
        models.Q(comment__user=user) | models.Q(media__user=user)
    ).select_related("comment", "media")

    if not reports.exists():
        return

    # 整理举报内容给 AI 分析
    report_texts = []
    for r in reports:
        if r.comment:
            report_texts.append(
                f"Comment: \"{r.comment.content}\" "
                f"(reported as: {r.report_type})"
            )
        if r.media:
            report_texts.append(
                f"Media ({r.media.media_type}): caption=\"{r.media.caption}\" "
                f"(reported as: {r.report_type})"
            )

    report_summary = "\n".join(report_texts)

    prompt = f"""You are a content moderation AI for KulturBrücke, a Swiss cultural exchange platform.

A user has been reported {reports.count()} times. Review the reported content and decide if they should be banned.

Reported content:
{report_summary}

Rules:
- Ban if content is clearly sexual, pornographic, or harassing
- Ban if there are multiple serious violations
- Do NOT ban for mild language or misunderstandings
- Consider the cultural exchange context (Swiss platform, 18+)

Respond ONLY with valid JSON:
{{
  "should_ban": true/false,
  "reason": "brief explanation",
  "severity": "low/medium/high"
}}"""

    try:
        r = httpx.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model":  OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False,
            },
            timeout=60,
        )
        r.raise_for_status()
        raw   = r.json()["response"].strip()
        start = raw.find("{")
        end   = raw.rfind("}") + 1
        data  = json.loads(raw[start:end])

        logger.info(
            f"AI review for {user.username}: "
            f"ban={data['should_ban']}, severity={data['severity']}"
        )

        if data["should_ban"]:
            # 封禁用户
            UserBan.objects.get_or_create(
                user=user,
                defaults={
                    "reason":    data["reason"],
                    "banned_by": "ai",
                }
            )
            # 停用账号
            user.is_active = False
            user.save(update_fields=["is_active"])

            # 标记所有相关举报为已处理
            reports.update(resolved=True)

            logger.warning(
                f"User {user.username} BANNED by AI: {data['reason']}"
            )

            # 发邮件通知管理员
            _notify_admin_ban(user, data["reason"], data["severity"])

        else:
            logger.info(
                f"User {user.username} reviewed - no ban: {data['reason']}"
            )
            # 低严重度举报标记为已处理
            if data["severity"] == "low":
                reports.update(resolved=True)

    except Exception as e:
        logger.error(f"AI review failed for user {user_id}: {e}")


def _notify_admin_ban(user, reason: str, severity: str):
    """通知管理员有用户被封禁"""
    from django.core.mail import send_mail
    from django.conf import settings

    try:
        send_mail(
            subject=f"[KulturBrücke] User banned: {user.username}",
            message=(
                f"User {user.username} ({user.email}) has been automatically banned.\n\n"
                f"Severity: {severity}\n"
                f"Reason: {reason}\n\n"
                f"Review in admin: {settings.PROJECT_URL}/admin/"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.ADMINS[0][1]] if settings.ADMINS else [],
            fail_silently=True,
        )
    except Exception as e:
        logger.error(f"Failed to notify admin: {e}")