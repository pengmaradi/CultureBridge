from django.db import models
from django.contrib.auth.models import User
from matching.models import UserPair


class Task(models.Model):
    TYPE_CHOICES = [
        ("online", "Online"),
        ("offline", "Offline"),
    ]

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("active", "Active"),
        ("completed", "Completed"),
        ("skipped", "Skipped"),
    ]

    pair = models.ForeignKey(UserPair, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=200)
    description = models.TextField()
    task_type = models.CharField(max_length=10, choices=TYPE_CHOICES, default="online")
    level = models.IntegerField(default=1)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    due_date = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Task"

    def __str__(self):
        return f"[L{self.level}] {self.title} ({self.pair})"
