from django.db import models
from django.contrib.auth.models import User


class UserPair(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("active", "Active"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    user_a = models.ForeignKey(User, on_delete=models.CASCADE, related_name="pairs_as_a")
    user_b = models.ForeignKey(User, on_delete=models.CASCADE, related_name="pairs_as_b")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    level = models.IntegerField(default=1)  # 1–5 友谊深度
    score = models.FloatField(default=0.0)  # AI 匹配分数
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user_a", "user_b")
        verbose_name = "User Pair"

    def __str__(self):
        return f"{self.user_a.username} ↔ {self.user_b.username} (level {self.level})"

    def get_partner(self, user):
        return self.user_b if self.user_a == user else self.user_a
