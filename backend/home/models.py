from django.db import models
import datetime
from wagtail.models import Page
from wagtail.admin.panels import FieldPanel, MultiFieldPanel


class HomePage(Page):
    page_title = models.CharField(
        blank=True,
        max_length=255, help_text="Write an introduction for the site"
    )
    date = models.DateField("Post date", default=datetime.date.today, db_index=True)
    intro = models.TextField("Intro", default="", blank=True)

    content_panels = Page.content_panels + [
        MultiFieldPanel(
            [
                FieldPanel("page_title"),
                FieldPanel("date"),
                FieldPanel("intro"),
            ],
        )
    ]

    search_fields = Page.search_fields + []

    def serve(self, request):
        from django.shortcuts import render
        from app.secret import get_secret
        from django.conf import settings
        from django.contrib.auth import get_user_model

        User = get_user_model()
        # add filter
        # is_staff, is_active, is_superuser (full admin)
        users = User.objects.filter(is_active=True, is_superuser=False)

        template = 'home/home_page.html'

        context = {
            "page_title": self.page_title,
            "intro": self.intro,
            "date": self.date,
            'custom_variable': settings.PROJECT_DOMAIN,
            "all_users": users,
            "user_count": users.count(),
        }

        if request.method == "POST":
            pass

        return render(request, template, context)

    class Meta:
        verbose_name = "Home Page"
        verbose_name_plural = "Home Pages"
