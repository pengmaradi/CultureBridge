"""
开始第 6 步——反馈循环。
核心逻辑是用户提交反馈后，
llama3 分析双方反馈，
决定升级/维持/终止配对，
然后生成下一个任务。
"""

from django.db import models
from django.contrib.auth.models import User
from tasks.models import Task


class Feedback(models.Model):
    MOOD_CHOICES = [
        (1, "Very difficult"),
        (2, "Difficult"),
        (3, "OK"),
        (4, "Good"),
        (5, "Excellent"),
    ]

    NEXT_TYPE_CHOICES = [
        ("online", "Online task"),
        ("offline", "Offline meetup"),
        ("same", "Same type again"),
    ]

    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name="feedbacks")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="feedbacks")
    mood = models.IntegerField(choices=MOOD_CHOICES)
    next_type = models.CharField(max_length=10, choices=NEXT_TYPE_CHOICES, default="same")
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("task", "user")
        verbose_name = "Feedback"

    def __str__(self):
        return f"{self.user.username} → Task {self.task_id} (mood={self.mood})"
