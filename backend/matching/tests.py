import json
from unittest.mock import patch
from django.test import TestCase
from django.contrib.auth.models import User
from users.models import UserProfile
from feedback.models import Feedback
from matching.models import UserPair
from tasks.models import Task
from community.models import TaskPost
from feedback.tasks import process_feedback


class ProcessFeedbackCeleryTaskTest(TestCase):

    def setUp(self):
        self.user_a = User.objects.create_user(
            username="lena",
            email="lena@example.com",
            password="password123"
        )

        self.user_b = User.objects.create_user(
            username="anne",
            email="anne@example.com",
            password="password123"
        )

        self.profile_a, created_a = UserProfile.objects.get_or_create(
            user=self.user_a
        )

        self.profile_a.native_language = "de"
        self.profile_a.city = "Bern"
        self.profile_a.save()

        self.profile_b, created_b = UserProfile.objects.get_or_create(
            user=self.user_b
        )

        self.profile_b.native_language = "fr"
        self.profile_b.city = "Zurich"
        self.profile_b.save()

        self.pair = UserPair.objects.create(
            user_a=self.user_a,
            user_b=self.user_b,
            level=2,
            status="active"
        )

        self.task = Task.objects.create(
            pair=self.pair,
            task_type="online",
            level=2,
            status="active"
        )

    @patch("ai.feedback_analyzer.httpx.post")
    @patch("tasks.tasks.generate_next_task.apply_async")
    def test_feedback_waiting_status(self, mock_generate_task, mock_post):
        """
        [Scenario 1] Unilateral feedback submission: The system should remain in a waiting state and should not trigger AI analysis.
        """

        Feedback.objects.create(
            task=self.task,
            user=self.user_a,
            mood=5,
            next_type="escalate",
            comment="Great!"
        )

        process_feedback(self.task.id)

        self.task.refresh_from_db()
        self.assertEqual(self.task.status, "active")
        mock_post.assert_not_called()
        mock_generate_task.assert_not_called()

    @patch("ai.feedback_analyzer.httpx.post")
    @patch("tasks.tasks.generate_next_task.apply_async")
    def test_decision_escalate_workflow(self, mock_generate_task, mock_post):
        """
        [Scenario 2] Both parties provide excellent feedback: The AI decides to 'escalate', the relationship level should increase by 1, and a new task is assigned.
        """

        Feedback.objects.create(
            task=self.task, user=self.user_a, mood=5,
            next_type="escalate", comment="Perfect match!"
        )

        Feedback.objects.create(
            task=self.task, user=self.user_b, mood=5,
            next_type="escalate",
            comment="Had so much fun!"
        )

        mock_response = mock_post.return_value
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "response": json.dumps({
                "score": 9,
                "decision": "escalate",
                "next_task_hint": "Try talking about local Swiss food.",
                "reason": "Both users are highly engaged."
            })
        }

        process_feedback(self.task.id)

        self.task.refresh_from_db()
        self.pair.refresh_from_db()

        self.assertEqual(self.task.status, "completed")
        self.assertEqual(self.pair.level, 3)
        mock_generate_task.assert_called_once_with(
            args=[self.pair.id, "Try talking about local Swiss food."])

    @patch("ai.feedback_analyzer.httpx.post")
    @patch("tasks.tasks.generate_next_task.apply_async")
    def test_decision_repeat_workflow(self, mock_generate_task, mock_post):
        """
        [Scenario 3] Average feedback: The AI decides to 'repeat', the level remains unchanged, and a new task is directly assigned.
        """

        Feedback.objects.create(
            task=self.task,
            user=self.user_a,
            mood=3,
            next_type="repeat",
            comment="It was okay."
        )
        Feedback.objects.create(
            task=self.task,
            user=self.user_b,
            mood=3,
            next_type="repeat",
            comment="A bit awkward."
        )

        mock_response = mock_post.return_value
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "response": json.dumps({
                "score": 5,
                "decision": "repeat",
                "next_task_hint": "Keep it text-based for now.",
                "reason": "Mixed engagement."
            })
        }

        process_feedback(self.task.id)

        self.task.refresh_from_db()
        self.pair.refresh_from_db()

        self.assertEqual(self.task.status, "completed")
        self.assertEqual(self.pair.level, 2)  # 依然维持在 Level 2
        mock_generate_task.assert_called_once_with(
            args=[self.pair.id, "Keep it text-based for now."])

    @patch("ai.feedback_analyzer.httpx.post")
    @patch("tasks.tasks.generate_next_task.apply_async")
    def test_decision_end_workflow(self, mock_generate_task, mock_post):
        """
        [Scenario 4] Extremely poor experience: The AI decides to 'end', shuts down pairing, and automatically generates a milestone summary in the community.
        """

        # 模拟低分反馈
        Feedback.objects.create(
            task=self.task,
            user=self.user_a,
            mood=1,
            next_type="end",
            comment="Not working out."
        )
        Feedback.objects.create(
            task=self.task,
            user=self.user_b,
            mood=2,
            next_type="end",
            comment="No response."
        )

        mock_response = mock_post.return_value
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "response": json.dumps({
                "score": 2,
                "decision": "end",
                "next_task_hint": "",
                "reason": "Low engagement."
            })
        }

        process_feedback(self.task.id)

        self.task.refresh_from_db()
        self.pair.refresh_from_db()

        self.assertEqual(self.task.status, "completed")
        self.assertEqual(self.pair.status, "completed")
        mock_generate_task.assert_not_called()

        post_exists = TaskPost.objects.filter(task=self.task).exists()
        self.assertTrue(post_exists)

    @patch("ai.feedback_analyzer.httpx.post")
    @patch("tasks.tasks.generate_next_task.apply_async")
    def test_ai_network_timeout_fallback(self, mock_generate_task, mock_post):
        """
        [Scenario 5] Extreme fault tolerance test: Ollama large model timeout crashes, the system seamlessly switches to local pure mathematical fallback mechanism
        """

        Feedback.objects.create(
            task=self.task,
            user=self.user_a,
            mood=5,
            next_type="escalate"
        )
        Feedback.objects.create(
            task=self.task,
            user=self.user_b,
            mood=5,
            next_type="escalate"
        )

        mock_post.side_effect = Exception("Ollama container timed out!")

        process_feedback(self.task.id)

        self.task.refresh_from_db()
        self.pair.refresh_from_db()

        self.assertEqual(self.task.status, "completed")
        self.assertEqual(self.pair.level, 3)
        mock_generate_task.assert_called_once()
