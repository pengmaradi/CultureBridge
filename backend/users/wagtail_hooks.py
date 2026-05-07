from django.db.models import Avg, Count  # 用于聚合查询统计
from django.db import models
from wagtail import hooks
from wagtail.admin.site_summary import SummaryItem
from wagtail.snippets.models import register_snippet
from wagtail.snippets.views.snippets import SnippetViewSet, SnippetViewSetGroup
from wagtail.admin.panels import (
    FieldPanel, FieldRowPanel, MultiFieldPanel, InlinePanel
)
from modelcluster.fields import ParentalKey
from .models import UserProfile
from matching.models import UserPair
from tasks.models import Task
from feedback.models import Feedback
from django.urls import path
from wagtail.admin.menu import MenuItem
from .admin import userpair_chart_page, userpair_chart_image
from community.models import (
    ContentReport, UserBan, Comment, TaskMedia,
)
from tasks.models import Task


class UserBanViewSet(SnippetViewSet):
    model         = UserBan
    icon          = "lock"
    menu_label    = "Bans"
    list_display  = ["user", "banned_by", "reason", "created_at"]
    list_filter   = ["banned_by"]
    search_fields = ["user__username", "reason"]
    ordering      = ["-created_at"]
    panels        = [
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("user"), FieldPanel("banned_by")]),
            FieldPanel("reason"),
        ], heading="Ban info"),
    ]

class UserProfileViewSet(SnippetViewSet):
    model = UserProfile
    icon = "user"
    menu_label = "Profiles"
    list_display = ["user", "native_language", "learning_language", "city", "is_active"]
    list_filter = ["native_language", "learning_language", "is_active"]
    search_fields = ["user__username", "city", "interests"]
    ordering = ["-created_at"]
    panels = [
        MultiFieldPanel([
            FieldRowPanel([
                FieldPanel("user"),
                FieldPanel("is_active"),
            ]),
            FieldPanel("bio"),
            FieldRowPanel([
                FieldPanel("city"),
                FieldPanel("canton"),
            ]),
        ], heading="Basic info"),
        MultiFieldPanel([
            FieldRowPanel([
                FieldPanel("native_language"),
                FieldPanel("learning_language"),
            ]),
        ], heading="Languages"),
        MultiFieldPanel([
            FieldPanel("interests"),
            FieldPanel("skills"),
            FieldPanel("needs"),
        ], heading="Interests & Skills"),
    ]


class UserPairViewSet(SnippetViewSet):
    model = UserPair
    icon = "group"
    menu_label = "Pairs"
    list_display = ["user_a", "user_b", "level", "score", "status", "created_at"]
    list_filter = ["status", "level"]
    search_fields = ["user_a__username", "user_b__username"]
    ordering = ["-created_at"]
    panels = [
        MultiFieldPanel([
            FieldRowPanel([
                FieldPanel("user_a"),
                FieldPanel("user_b"),
            ]),
            FieldRowPanel([
                FieldPanel("status"),
                FieldPanel("level"),
                FieldPanel("score"),
            ]),
        ], heading="Pair info"),
    ]


class TaskViewSet(SnippetViewSet):
    model = Task
    icon = "list-ul"
    menu_label = "Tasks"
    list_display = ["__str__", "pair", "task_type", "level", "status", "created_at"]
    list_filter = ["status", "task_type", "level"]
    search_fields = ["translations__title"]
    ordering = ["-created_at"]
    panels = [
        MultiFieldPanel([
            FieldPanel("pair"),
            FieldRowPanel([
                FieldPanel("task_type"),
                FieldPanel("level"),
                FieldPanel("status"),
            ]),
            FieldPanel("due_date"),
        ], heading="Task info"),
        InlinePanel("translations", label="Translations", min_num=1),
    ]


class FeedbackViewSet(SnippetViewSet):
    model = Feedback
    icon = "comment"
    menu_label = "Feedback"
    list_display = ["user", "task", "mood", "next_type", "created_at"]
    list_filter = ["mood", "next_type"]
    search_fields = ["user__username", "comment"]
    ordering = ["-created_at"]
    panels = [
        MultiFieldPanel([
            FieldRowPanel([
                FieldPanel("task"),
                FieldPanel("user"),
            ]),
            FieldRowPanel([
                FieldPanel("mood"),
                FieldPanel("next_type"),
            ]),
            FieldPanel("comment"),
        ], heading="Feedback info"),
    ]


class CommentViewSet(SnippetViewSet):
    model = Comment
    icon = "comment"
    menu_label = "Comments"
    list_display = ["user", "post", "content", "created_at"]
    search_fields = ["user__username", "content"]
    ordering = ["-created_at"]
    panels = [
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("post"), FieldPanel("user")]),
            FieldPanel("parent"),
            FieldPanel("content"),
        ], heading="Comment"),
    ]


class TaskMediaViewSet(SnippetViewSet):
    model = TaskMedia
    icon = "image"
    menu_label = "Media"

    list_display = ["preview", "user", "post", "media_type", "caption", "created_at"]
    list_filter = ["media_type"]
    search_fields = ["user__username", "caption"]
    ordering = ["-created_at"]
    panels = [
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("post"), FieldPanel("user")]),
            FieldRowPanel([FieldPanel("media_type"), FieldPanel("caption")]),
            FieldPanel("image"),
            FieldPanel("youtube_url"),
        ], heading="Media"),
    ]


# 定义 SummaryItem
class CommunityMoodSummaryItem(SummaryItem):
    order = 3000  # 数字越大越靠后
    template_name = "wagtailadmin/feedback_summary.html"

    def get_context_data(self, parent_context):
        # 聚合查询：平均分和总数
        stats = Feedback.objects.aggregate(
            avg_mood=Avg('mood'),
            total=Count('id')
        )

        avg_mood = stats['avg_mood'] or 0

        # 根据分数动态定义颜色 (Tailwind/Wagtail 风格颜色)
        if avg_mood >= 4.0:
            color = "#10b981"  # Green
        elif avg_mood >= 2.5:
            color = "#f59e0b"  # Orange
        else:
            color = "#ef4444"  # Red

        return {
            "total_feedbacks": stats['total'],
            "avg_mood": round(avg_mood, 1),
            "mood_color": color,
        }

class ContentReportViewSet(SnippetViewSet):
    model         = ContentReport
    icon          = "warning"
    menu_label    = "Reports"
    list_display  = ["reporter", "report_type", "comment", "media", "resolved", "created_at"]
    list_filter   = ["report_type", "resolved"]
    ordering      = ["-created_at"]
    panels        = [
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("reporter"), FieldPanel("report_type")]),
            FieldPanel("comment"),
            FieldPanel("media"),
            FieldPanel("description"),
            FieldPanel("resolved"),
        ], heading="Report"),
    ]


# 注册 SummaryItem 到首页 (必须使用 hook 注册)
@hooks.register('construct_homepage_summary_items')
def add_feedback_summary_item(request, items):
    items.append(CommunityMoodSummaryItem(request))


class CultureBridgeGroup(SnippetViewSetGroup):
    menu_label = "KulturBrücke"
    menu_icon = "globe"
    menu_order = 200
    items = [
        UserProfileViewSet,
        UserPairViewSet,
        TaskViewSet,
        FeedbackViewSet,
        CommentViewSet,
        TaskMediaViewSet,
        ContentReportViewSet,
        UserBanViewSet,
    ]


register_snippet(CultureBridgeGroup)


@hooks.register("register_admin_urls")
def register_admin_urls():
    return [
        path("userpair-chart/", userpair_chart_page, name="userpair_chart"),
        path("userpair-chart/image/", userpair_chart_image, name="userpair_chart_image"),
    ]


@hooks.register("register_admin_menu_item")
def register_menu_item():
    return MenuItem(
        "UserPair Chart",
        "/admin/userpair-chart/",
        icon_name="site",
        order=2000,
    )
