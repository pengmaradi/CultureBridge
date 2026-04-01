from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from allauth.account.adapter import DefaultAccountAdapter
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


class SocialAccountAdapter(DefaultSocialAccountAdapter):
    """第三方登录后自动创建 UserProfile 并触发 embedding"""

    def save_user(self, request, sociallogin, form=None):
        user = super().save_user(request, sociallogin, form)
        self._setup_profile(user, sociallogin)
        return user

    def _setup_profile(self, user, sociallogin):
        from users.models import UserProfile
        from users.tasks import compute_user_embedding

        profile, created = UserProfile.objects.get_or_create(
            user=user,
            defaults={
                'native_language': 'en',
                'learning_language': '',
            }
        )

        if created:
            # 从第三方账号获取头像
            try:
                avatar_url = sociallogin.account.get_avatar_url()
                if avatar_url:
                    profile.avatar_url = avatar_url
                    profile.save(update_fields=['avatar_url'])
            except Exception:
                pass

            logger.info(f"Profile created for social user: {user.username}")
            # 触发 embedding 生成
            compute_user_embedding.delay(profile.id)