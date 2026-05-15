from django.db import models
from django.contrib.auth.models import User
from tasks.models import Task
import os
from django.utils.html import format_html


def task_media_path(instance, filename):
    """上传路径：media/tasks/{task_id}/{filename}"""
    return f"tasks/{instance.post.id}/{filename}"


class TaskPost(models.Model):
    """已完成任务的公开展示"""
    task = models.OneToOneField(Task, on_delete=models.CASCADE, related_name="post")
    likes_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        app_label = "community"

    def __str__(self):
        return f"Post: {self.task}"


class TaskMedia(models.Model):
    """任务完成后附上的照片或视频"""

    MEDIA_TYPE_CHOICES = [
        ("photo", "Photo"),
        ("youtube", "YouTube"),
    ]

    post = models.ForeignKey(TaskPost, on_delete=models.CASCADE, related_name="media")
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    media_type = models.CharField(max_length=10, choices=MEDIA_TYPE_CHOICES)
    image = models.ImageField(upload_to=task_media_path, null=True, blank=True)
    youtube_url = models.URLField(null=True, blank=True)
    caption = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def preview(self):
        if self.media_type == "photo" and self.image:
            return format_html(
                '<img src="{}" style="height:48px;width:48px;object-fit:cover;border-radius:6px;">',
                self.image.url
            )
        elif self.media_type == "youtube" and self.youtube_url:
            vid = ""
            if "youtu.be/" in self.youtube_url:
                vid = self.youtube_url.split("youtu.be/")[-1].split("?")[0]
            elif "v=" in self.youtube_url:
                vid = self.youtube_url.split("v=")[-1].split("&")[0]
            if vid:
                return format_html(
                    '<img src="https://img.youtube.com/vi/{}/default.jpg" '
                    'style="height:48px;width:64px;object-fit:cover;border-radius:6px;">',
                    vid
                )
        return "—"

    preview.fget.short_description = "Preview"

    class Meta:
        ordering = ["created_at"]
        app_label = "community"
        app_label = "community"

    def youtube_embed_url(self):
        """把 YouTube URL 转成 embed URL"""
        if not self.youtube_url:
            return None
        url = self.youtube_url
        # 支持 youtu.be/xxx 和 youtube.com/watch?v=xxx
        if "youtu.be/" in url:
            vid = url.split("youtu.be/")[-1].split("?")[0]
        elif "v=" in url:
            vid = url.split("v=")[-1].split("&")[0]
        else:
            return None
        return f"https://www.youtube.com/embed/{vid}"

    def __str__(self):
        return f"{self.media_type} by {self.user.username} on {self.post}"


class TaskLike(models.Model):
    post = models.ForeignKey(TaskPost, on_delete=models.CASCADE, related_name="likes")
    user = models.ForeignKey(User, on_delete=models.CASCADE)

    class Meta:
        unique_together = ("post", "user")
        app_label = "community"


class Comment(models.Model):
    post = models.ForeignKey(TaskPost, on_delete=models.CASCADE, related_name="comments")
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.CASCADE, related_name="replies")
    content = models.TextField(max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.user.username}: {self.content[:40]}"

class ContentReport(models.Model):
    """用户举报不当内容"""

    REPORT_TYPE_CHOICES = [
        ("inappropriate", "Inappropriate content"),
        ("spam",          "Spam"),
        ("harassment",    "Harassment"),
        ("other",         "Other"),
    ]

    reporter    = models.ForeignKey(User, on_delete=models.CASCADE, related_name="reports")
    comment     = models.ForeignKey(Comment, null=True, blank=True, on_delete=models.CASCADE)
    media       = models.ForeignKey(TaskMedia, null=True, blank=True, on_delete=models.CASCADE)
    report_type = models.CharField(max_length=20, choices=REPORT_TYPE_CHOICES)
    description = models.TextField(blank=True)
    resolved    = models.BooleanField(default=False)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Report by {self.reporter.username} ({self.report_type})"

"""
用 Celery Beat 定时检查 reports，AI 分析后决定是否封禁用户
"""
class UserBan(models.Model):
    """用户黑名单"""
    user       = models.OneToOneField(User, on_delete=models.CASCADE, related_name="ban")
    reason     = models.TextField()
    banned_by  = models.CharField(max_length=20, default="ai")  # "ai" or "admin"
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = "community"

    def __str__(self):
        return f"Banned: {self.user.username} ({self.banned_by})"
