# community/tests.py
from typing import overload

from django.test import TestCase, override_settings
from django.contrib.auth.models import User
from matching.models import UserPair
from tasks.models import Task
from .models import TaskPost, TaskMedia, TaskLike, Comment, ContentReport, UserBan
from django.db import connection
from django.test.utils import CaptureQueriesContext


class CommunityTestBase(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(username="testuser", password="1234")
        self.other_user = User.objects.create_user(username="otheruser", password="1234")

        self.pair = UserPair.objects.create(
            user_a=self.user,
            user_b=self.other_user,
        )
        self.task = Task.objects.create(
            pair=self.pair,
            title="Learn German",
            description="Practice German for 30 minutes",
        )
        self.post = TaskPost.objects.create(task=self.task)


class TaskPostTest(CommunityTestBase):

    def test_str(self):
        self.assertIn("Learn German", str(self.post))

    def test_default_likes_count(self):
        self.assertEqual(self.post.likes_count, 0)

    def test_ordering(self):
        task2 = Task.objects.create(
            pair=self.pair,
            title="Cook Pasta",
            description="Cook Italian pasta",
        )
        post2 = TaskPost.objects.create(task=task2)
        posts = list(TaskPost.objects.all())
        self.assertEqual(posts[0], post2)  # 最新在前


class TaskMediaTest(CommunityTestBase):

    @override_settings(DEBUG=True)
    def test_sql_debug(self):
        with CaptureQueriesContext(connection) as ctx:
            TaskMedia.objects.create(
                post=self.post,
                user=self.user,
                media_type="youtube",
                youtube_url="https://youtu.be/abc123"
            )

        for q in ctx.captured_queries:
            print(q["sql"], "\n")

    def test_youtube_embed_url_watch(self):
        media = TaskMedia.objects.create(
            post=self.post,
            user=self.user,
            media_type="youtube",
            youtube_url="https://www.youtube.com/watch?v=abc123",
        )
        print("=" * 20)
        print(TaskMedia.objects.count())
        print("=" * 20)

        self.assertEqual(
            media.youtube_embed_url(),
            "https://www.youtube.com/embed/abc123"
        )

    def test_youtube_embed_url_short(self):
        media = TaskMedia.objects.create(
            post=self.post,
            user=self.user,
            media_type="youtube",
            youtube_url="https://youtu.be/abc123?si=xyz",
        )
        self.assertEqual(media.youtube_embed_url(), "https://www.youtube.com/embed/abc123")

    def test_youtube_embed_url_none(self):
        media = TaskMedia.objects.create(
            post=self.post,
            user=self.user,
            media_type="photo",
        )
        self.assertIsNone(media.youtube_embed_url())

    def test_str(self):
        media = TaskMedia.objects.create(
            post=self.post,
            user=self.user,
            media_type="youtube",
            youtube_url="https://youtu.be/abc123",
        )
        self.assertIn("testuser", str(media))
        self.assertIn("youtube", str(media))

    def test_no_n_plus_one_taskmedia(self):
        for i in range(5):
            TaskMedia.objects.create(
                post=self.post,
                user=self.user,
                media_type="youtube"
            )

        with self.assertNumQueries(1):
            for media in TaskMedia.objects.select_related("user"):
                _ = media.user.username

    def test_query_efficiency(self):
        # 准备数据
        for i in range(5):
            TaskMedia.objects.create(
                post=self.post,
                user=self.user,
                media_type="youtube"
            )

        with self.assertNumQueries(1):
            list(TaskMedia.objects.select_related("user"))

class TaskLikeTest(CommunityTestBase):

    def test_like_unique_together(self):
        TaskLike.objects.create(post=self.post, user=self.user)
        with self.assertRaises(Exception):
            TaskLike.objects.create(post=self.post, user=self.user)

    def test_different_users_can_like(self):
        TaskLike.objects.create(post=self.post, user=self.user)
        TaskLike.objects.create(post=self.post, user=self.other_user)
        self.assertEqual(self.post.likes.count(), 2)


class CommentTest(CommunityTestBase):

    def test_create_comment(self):
        comment = Comment.objects.create(
            post=self.post,
            user=self.user,
            content="Great job!",
        )
        self.assertEqual(comment.content, "Great job!")
        self.assertIn("testuser", str(comment))

    def test_reply_to_comment(self):
        parent = Comment.objects.create(
            post=self.post,
            user=self.user,
            content="Parent comment",
        )
        reply = Comment.objects.create(
            post=self.post,
            user=self.other_user,
            content="Reply comment",
            parent=parent,
        )
        self.assertEqual(reply.parent, parent)
        self.assertEqual(parent.replies.count(), 1)

    def test_str_truncates_long_content(self):
        comment = Comment.objects.create(
            post=self.post,
            user=self.user,
            content="A" * 100,
        )
        self.assertLessEqual(len(str(comment)), 60)


class ContentReportTest(CommunityTestBase):

    def test_report_comment(self):
        comment = Comment.objects.create(
            post=self.post,
            user=self.user,
            content="Bad content",
        )
        report = ContentReport.objects.create(
            reporter=self.other_user,
            comment=comment,
            report_type="inappropriate",
        )
        self.assertFalse(report.resolved)
        self.assertIn("otheruser", str(report))
        self.assertIn("inappropriate", str(report))

    def test_report_resolved(self):
        report = ContentReport.objects.create(
            reporter=self.user,
            report_type="spam",
        )
        report.resolved = True
        report.save()
        self.assertTrue(ContentReport.objects.get(pk=report.pk).resolved)


class UserBanTest(CommunityTestBase):

    def test_ban_user(self):
        ban = UserBan.objects.create(
            user=self.user,
            reason="Repeated violations",
        )
        self.assertEqual(ban.banned_by, "ai")
        self.assertIn("testuser", str(ban))

    def test_ban_unique_per_user(self):
        UserBan.objects.create(user=self.user, reason="First ban")
        with self.assertRaises(Exception):
            UserBan.objects.create(user=self.user, reason="Second ban")
