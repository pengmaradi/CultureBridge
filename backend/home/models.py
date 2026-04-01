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

    class Meta:
        verbose_name = "Home Page"
        verbose_name_plural = "Home Pages"
