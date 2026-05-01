from django.test import TestCase
from django.contrib.auth.models import User
from .models import UserProfile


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
