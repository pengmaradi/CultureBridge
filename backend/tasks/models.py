from django.db import models
from django.contrib.auth.models import User
from matching.models import UserPair
from django.conf import settings
from wagtail.admin.panels import FieldPanel
from modelcluster.fields import ParentalKey
from modelcluster.models import ClusterableModel
from wagtail.models import Orderable


class Task(ClusterableModel):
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
    task_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default="online")
    level = models.IntegerField(default=1)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    due_date = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Task"

    def __str__(self):
        return f"[L{self.level}] Task {self.id} ({self.pair})"

    @property
    def title(self):
        return self.get_title()

    @property
    def description(self):
        return self.get_description()

    @property
    def post_likes(self):
        try:
            return self.post.likes_count
        except Exception:
            return 0

    post_likes.fget.short_description = "Likes"

    @property
    def comment_count(self):
        try:
            return self.post.comments.count()
        except Exception:
            return 0

    comment_count.fget.short_description = "Comments"

    # ✅ 兼容旧代码
    def get_title(self, lang="en"):
        return self.get_i18n(lang)["title"]
    # ✅ 兼容旧代码
    def get_description(self, lang="en"):
        return self.get_i18n(lang)["description"]

    def get_translation(self, lang="en"):
        translations = self._get_all_translations()
        t = next((x for x in translations if x.language_code == lang), None)
        if t:
            return t

        t = next((x for x in translations if x.language_code == "en"), None)
        if t:
            return t

        # return self.translations.filter(language_code=lang).first()

        return translations[0] if translations else None

    def _get_all_translations(self):
        if hasattr(self, "_prefetched_objects_cache"):
            return self._prefetched_objects_cache.get("translations", [])

        return list(self.translations.all())

    def get_i18n(self, lang="en"):
        t = (
            self.get_translation(lang)
            or self.get_translation("en")
            or self.translations.first()
        )

        return {
            "title": getattr(t, "title", f"Task {self.id}"),
            "description": getattr(t, "description", "")
        }

class TaskTranslation(Orderable):
    task = ParentalKey(
        Task,
        on_delete=models.CASCADE,
        related_name="translations"
    )

    language_code = models.CharField(
        max_length=10,
        choices=settings.LANGUAGES,
        default="en"
    )
    title = models.CharField(max_length=200, null=True, blank=True)
    description = models.TextField(null=True, blank=True)

    panels = [
        FieldPanel("language_code"),
        FieldPanel("title"),
        FieldPanel("description"),
    ]

    class Meta:
        unique_together = ["task", "language_code"]

    def __str__(self):
        return f"[L{self.language_code}] Task {self.task.id} ({self.title})"
