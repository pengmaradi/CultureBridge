# backend/tasks/emails.py — 邮件模板：

from django.utils.translation import override, gettext as _
from django.utils.html import strip_tags
from django.core.mail import send_mail, EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings
import logging
from .utils import create_ical_attachment

logger = logging.getLogger(__name__)

def get_user_language(user) -> str:
    """根据用户的 native_language 返回 Django 语言代码"""
    lang_map = {
        'de': 'de',
        'fr': 'fr',
        'it': 'it',
        'en': 'en',
        'zh': 'zh-hans',
    }
    try:
        native = user.profile.native_language
        return lang_map.get(native, 'en')
    except Exception:
        return 'en'

def send_new_task_email_with_ical(user, task, partner_name: str):
    lang = get_user_language(user)

    with override(lang):
        subject = f"[KulturBrücke] {_('New task with')} {partner_name}!"

        # 1. 渲染 HTML 内容（使用之前写的模板）
        context = {
            'user': user,
            'task': task,
            'partner_name': partner_name,
            "project_url": settings.PROJECT_URL,
        }
        html_content = render_to_string('emails/new_task.html', context)
        text_content = strip_tags(html_content)

        # 2. 创建邮件对象
        msg = EmailMultiAlternatives(
            subject=subject,
            body=text_content,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[user.email],
        )
        msg.attach_alternative(html_content, "text/html")

        # 3. 生成并添加 iCal 附件
        try:
            ics_content = create_ical_attachment(task, partner_name)
            msg.attach(
                'invite.ics',
                ics_content,
                'text/calendar; method=REQUEST'
            )

            # 发送邮件
            msg.send(fail_silently=False)
            logger.info(f"Email with iCal sent to {user.email}")

        except Exception as e:
            logger.error(f"Failed to send email/ical: {e}")


def send_new_task_email(user, task, partner_name: str):
    """通知用户有新任务"""
    lang = get_user_language(user)

    with override(lang):
        subject = _('email_new_task_subject') % {'partner': partner_name}

        context = {
            "user": user,
            "task": task,
            "partner_name": partner_name,
            "subject": subject,
            "project_url": settings.PROJECT_URL,
        }

        text_content = f"Hi {user.username}, {_('you have a new task')}: {task.title}\n\n{_('description')}: {task.description}"

        html_content = render_to_string('emails/new_task.html', context)

        try:
            send_mail(
                subject=subject,
                message=text_content,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                html_message=html_content,
                fail_silently=False,
            )
            logger.info(f"New task email [{lang}] sent to {user.email}")
        except Exception as e:
            logger.error(f"Failed to send email to {user.email}: {e}")


def send_match_email(user, partner_name: str, similarity: float):
    """通知用户配对成功"""
    lang = get_user_language(user)

    with override(lang):
        subject = f"[KulturBrücke] {_('You\'ve been matched with')} {partner_name}!"

        context = {
            "user": user,
            "partner_name": partner_name,
            "similarity_percent": round(similarity * 100),
            "subject": subject,
            "project_url": settings.PROJECT_URL,
        }

        html_content = render_to_string('emails/match_success.html', context)
        text_content = f"{_('Hallo')} {user.username}, {_('you have been matched with')} {partner_name} {_('with')} {context['similarity_percent']}% {_('compatibility')}!"

        try:
            send_mail(
                subject=subject,
                message=text_content,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                html_message=html_content,
                fail_silently=False,
            )
            logger.info(f"Match email sent to {user.email}")
        except Exception as e:
            logger.error(f"Failed to send match email to {user.email}: {e}")
