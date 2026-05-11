from app.celery import app
from django.db import models
import logging
import os

"""
AI-powered Automated Content Moderation + Automated Account Banning System
User Report → AI Moderation → Automated Account Banning → Administrator Notification
User Report Content
    ↓
process_reports()
    ↓
High-Risk User Statistics
    ↓
analyze_user_reports(user_id)
    ↓
Call LLM to Moderate Content
    ↓
AI Determines Banning Decision
    ↓
Account Ban + Email Notification
"""
logger = logging.getLogger(__name__)

# The reporting threshold that triggers a ban
REPORT_THRESHOLD = 3
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3:latest")
OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")


@app.task
def process_reports():
    """
    Regularly check unprocessed reports

    When the number of reports against the same user exceeds a certain threshold,
    AI analysis determines whether to ban the user.
    """
    from django.contrib.auth.models import User
    from django.db.models import Count
    from .models import ContentReport, UserBan

    # Identify users whose number of unprocessed reports exceeds a certain threshold.
    # Statistics via comment__user or media__user
    from django.db.models import Q

    # The author of the reported comment
    # Statistics on the number of comments reported
    comment_reports = (
        ContentReport.objects
        .filter(resolved=False, comment__isnull=False)
        .values("comment__user")
        .annotate(count=Count("id"))
        # Find people who exceed the threshold
        .filter(count__gte=REPORT_THRESHOLD)
    )

    logger.info(f"{len(comment_reports)} media reports")

    # The reported media uploader
    media_reports = (
        ContentReport.objects
        .filter(resolved=False, media__isnull=False)
        .values("media__user")
        .annotate(count=Count("id"))
        # Find people who exceed the threshold
        .filter(count__gte=REPORT_THRESHOLD)
    )

    logger.info(f"{len(media_reports)} media reports")

    user_ids = set()
    for r in comment_reports:
        user_ids.add(r["comment__user"])
    for r in media_reports:
        user_ids.add(r["media__user"])

    if not user_ids:
        logger.info("process_reports: no users to review")
        return

    for user_id in user_ids:
        # Skip banned users to avoid duplicate reviews
        if UserBan.objects.filter(user_id=user_id).exists():
            continue

        # Asynchronous AI review
        analyze_user_reports.delay(user_id)

    logger.info(f"process_reports: queued {len(user_ids)} users for review")


@app.task
def analyze_user_reports(user_id: int):
    """AI analyzes user reports to determine whether to ban users."""
    import httpx, json
    from django.contrib.auth.models import User
    from .models import ContentReport, UserBan

    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return

    # Collect all unprocessed reports.
    reports = ContentReport.objects.filter(
        resolved=False
    ).filter(
        models.Q(comment__user=user) | models.Q(media__user=user)
    ).select_related("comment", "media")

    if not reports.exists():
        return

    # Organize the report content and send it to AI for analysis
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
        # Call Ollama LLM
        r = httpx.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False,
            },
            timeout=60,
        )
        r.raise_for_status()
        raw = r.json()["response"].strip()
        start = raw.find("{")
        end = raw.rfind("}") + 1
        data = json.loads(raw[start:end])

        logger.info(
            f"AI review for {user.username}: "
            f"ban={data['should_ban']}, severity={data['severity']}"
        )

        # AI automatically bans accounts
        if data["should_ban"]:
            # Banned users
            UserBan.objects.get_or_create(
                user=user,
                defaults={
                    "reason": data["reason"],
                    "banned_by": "ai",
                }
            )
            # Deactivate account
            user.is_active = False
            user.save(update_fields=["is_active"])

            # Mark all related reports as processed.
            reports.update(resolved=True)

            logger.warning(
                f"User {user.username} BANNED by AI: {data['reason']}"
            )

            # Send email notification to administrator
            _notify_admin_ban(user, data["reason"], data["severity"])

        else:
            logger.info(
                f"User {user.username} reviewed - no ban: {data['reason']}"
            )
            # Low-severity reports are marked as processed.
            if data["severity"] == "low":
                reports.update(resolved=True)

    except Exception as e:
        logger.error(f"AI review failed for user {user_id}: {e}")


def _notify_admin_ban(user, reason: str, severity: str):
    """Notify the administrator that a user has been banned."""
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
