from django.test import TestCase
from django.contrib.auth.models import User
from .models import UserProfile
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.core import mail
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch


BASE_URL = '/api/v2/users'

class UserProfileTest(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            password="1234"
        )
        self.profile = UserProfile.objects.get(user=self.user)

    def test_create_profile(self):
        self.assertEqual(self.profile.user.username, "testuser")
        self.assertTrue(self.profile.is_active)

    def test_str_method(self):
        self.profile.native_language = "en"
        self.profile.learning_language = "de"
        self.profile.save()

        self.assertIn("testuser", str(self.profile))
        self.assertIn("en", str(self.profile))

    def test_interests_list(self):
        self.profile.native_language = "en"
        self.profile.interests = "cooking, hiking, music"
        self.profile.save()

        result = self.profile.interests_list()
        self.assertEqual(result, ["cooking", "hiking", "music"])

    def test_embedding_text(self):
        self.profile.native_language = "en"
        self.profile.learning_language = "de"
        self.profile.interests = "music"
        self.profile.skills = "guitar"
        self.profile.needs = "german"
        self.profile.city = "Zurich"
        self.profile.bio = "Hello"
        self.profile.save()

        text = self.profile.embedding_text()

        self.assertIn("Interests: music.", text)
        self.assertIn("Skills I offer", text)
        self.assertIn("I want to learn", text)
        self.assertIn("City: Zurich.", text)

        self.assertIn("Interests: music.", text)
        self.assertIn("Skills I offer", text)
        self.assertIn("I want to learn", text)
        self.assertIn("City: Zurich.", text)

class UserAPITestBase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="StrongPass123!",
        )
        self.profile = UserProfile.objects.get(user=self.user)

    def authenticate(self):
        """login and setup Authorization header"""
        response = self.client.post(f"{BASE_URL}/login/", {
            "username": "testuser",
            "password": "StrongPass123!",
        })
        token = response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        return token

class RegisterTest(UserAPITestBase):

    @patch("users.views.compute_user_embedding.delay")
    def test_register_success(self, mock_task):
        response = self.client.post(f"{BASE_URL}/register/", {
            "username": "newuser",
            "email": "new@example.com",
            "password": "StrongPass123!",
            "password2": "StrongPass123!",
            "native_language": "en",
            "learning_language": "de",
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertTrue(User.objects.filter(username="newuser").exists())

    @patch("users.views.compute_user_embedding.delay")
    def test_register_password_mismatch(self, mock_task):
        response = self.client.post(f"{BASE_URL}/register/", {
            "username": "newuser",
            "email": "new@example.com",
            "password": "StrongPass123!",
            "password2": "WrongPass123!",
            "native_language": "en",
            "learning_language": "de",
        })
        print("status:", response.status_code)
        print("data:", response.data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password", response.data)

    @patch("users.views.compute_user_embedding.delay")
    def test_register_same_language(self, mock_task):
        response = self.client.post(f"{BASE_URL}/register/", {
            "username": "newuser",
            "email": "new@example.com",
            "password": "StrongPass123!",
            "password2": "StrongPass123!",
            "native_language": "en",
            "learning_language": "en",
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("learning_language", response.data)

    @patch("users.views.compute_user_embedding.delay")
    def test_register_duplicate_email(self, mock_task):
        response = self.client.post(f"{BASE_URL}/register/", {
            "username": "anotheruser",
            "email": "test@example.com",  # ❌ exisited
            "password": "StrongPass123!",
            "password2": "StrongPass123!",
            "native_language": "en",
            "learning_language": "de",
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch("users.views.compute_user_embedding.delay")
    def test_register_inappropriate_content(self, mock_task):
        response = self.client.post(f"{BASE_URL}/register/", {
            "username": "newuser",
            "email": "new@example.com",
            "password": "StrongPass123!",
            "password2": "StrongPass123!",
            "native_language": "en",
            "learning_language": "de",
            "bio": "I love porn",  # ❌ bad content!
        })
        print("inappropriate status:", response.status_code)  # 400
        print("inappropriate data:", response.data)  # This field contains inappropriate content
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

class LoginTest(UserAPITestBase):

    def test_login_with_username(self):
        response = self.client.post(f"{BASE_URL}/login/", {
            "username": "testuser",
            "password": "StrongPass123!",
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertEqual(response.data["username"], "testuser")

    def test_login_with_email(self):
        response = self.client.post(f"{BASE_URL}/login/", {
            "username": "test@example.com",  # ⭐ 邮箱登录
            "password": "StrongPass123!",
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)

    def test_login_wrong_password(self):
        response = self.client.post(f"{BASE_URL}/login/", {
            "username": "testuser",
            "password": "WrongPass!",
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn("error", response.data)

    def test_login_nonexistent_user(self):
        response = self.client.post(f"{BASE_URL}/login/", {
            "username": "nobody",
            "password": "StrongPass123!",
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

class ProfileTest(UserAPITestBase):

    def test_get_profile_authenticated(self):
        self.authenticate()
        response = self.client.get(f"{BASE_URL}/profile/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["username"], "testuser")
        self.assertEqual(response.data["email"], "test@example.com")

    def test_get_profile_unauthenticated(self):
        response = self.client.get(f"{BASE_URL}/profile/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    @patch("users.views.compute_user_embedding.delay")
    def test_patch_profile(self, mock_task):
        self.authenticate()
        response = self.client.patch(f"{BASE_URL}/profile/", {
            "bio": "I love hiking",
            "city": "Zurich",
            "canton": "ZH",
            "native_language": "en",
            "learning_language": "de",
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["city"], "Zurich")
        self.assertEqual(response.data["canton"], "ZH")
        mock_task.assert_called_once_with(self.profile.id)  # ⭐ 确认 embedding 被触发

    @patch("users.views.compute_user_embedding.delay")
    def test_patch_profile_inappropriate_content(self, mock_task):
        self.authenticate()
        response = self.client.patch(f"{BASE_URL}/profile/", {
            "bio": "I like sex",  # ❌ 不当内容
        })
        print("response status:", response.status_code) # 400
        print("response data:", response.data) # This field contains inappropriate content
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch("users.views.compute_user_embedding.delay")
    def test_patch_profile_partial(self, mock_task):
        self.authenticate()
        response = self.client.patch(f"{BASE_URL}/profile/", {
            "city": "Basel",  # 只更新一个字段
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["city"], "Basel")

class PasswordResetRequestTest(UserAPITestBase):

    def test_reset_request_valid_email(self):
        response = self.client.post(f"{BASE_URL}/password-reset/", {
            "email": "test@example.com",
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 1)  # ⭐ 确认邮件发出
        self.assertIn("reset", mail.outbox[0].subject.lower())

    def test_reset_request_invalid_email(self):
        response = self.client.post(f"{BASE_URL}/password-reset/", {
            "email": "nobody@example.com",
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_reset_request_missing_email(self):
        response = self.client.post(f"{BASE_URL}/password-reset/", {})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

class PasswordResetConfirmTest(UserAPITestBase):

    def setUp(self):
        super().setUp()
        # 生成合法的 uid + token
        self.uid = urlsafe_base64_encode(force_bytes(self.user.pk))
        self.token = default_token_generator.make_token(self.user)

    def test_reset_confirm_success(self):
        response = self.client.post(f"{BASE_URL}/password-reset/confirm/", {
            "uid": self.uid,
            "token": self.token,
            "password": "NewStrongPass123!",
            "password2": "NewStrongPass123!",
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # 确认新密码可以登录
        login = self.client.post(f"{BASE_URL}/login/", {
            "username": "testuser",
            "password": "NewStrongPass123!",
        })
        self.assertEqual(login.status_code, status.HTTP_200_OK)

    def test_reset_confirm_password_mismatch(self):
        response = self.client.post(f"{BASE_URL}/password-reset/confirm/", {
            "uid": self.uid,
            "token": self.token,
            "password": "NewStrongPass123!",
            "password2": "DifferentPass123!",
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_reset_confirm_short_password(self):
        response = self.client.post(f"{BASE_URL}/password-reset/confirm/", {
            "uid": self.uid,
            "token": self.token,
            "password": "short",
            "password2": "short",
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_reset_confirm_invalid_token(self):
        response = self.client.post(f"{BASE_URL}/password-reset/confirm/", {
            "uid": self.uid,
            "token": "invalid-token",
            "password": "NewStrongPass123!",
            "password2": "NewStrongPass123!",
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_reset_confirm_missing_fields(self):
        response = self.client.post(f"{BASE_URL}/password-reset/confirm/", {
            "uid": self.uid,
            # token, password, password2 缺失
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
