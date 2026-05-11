from django.contrib import admin

# Register your models here.
import matplotlib
from django.shortcuts import render

matplotlib.use('Agg')
import matplotlib.pyplot as plt
from io import BytesIO
from django.http import HttpResponse
from django.db.models import Count
from django.db.models.functions import TruncDate
from matching.models import UserPair
from datetime import datetime


def userpair_chart_image(request):
    # --- 1️⃣ level 分布 ---
    level_data = (
        UserPair.objects
        .values("level")
        .annotate(count=Count("id"))
        .order_by("level")
    )
    level_labels = [f"L{d['level']}" for d in level_data]
    level_counts = [d["count"] for d in level_data]

    # --- 2️⃣ status 分布 ---
    status_data = (
        UserPair.objects
        .values("status")
        .annotate(count=Count("id"))
    )
    status_labels = [str(d["status"]) for d in status_data]
    status_counts = [d["count"] for d in status_data]

    # --- 3️⃣ 时间趋势 ---
    trend_data = (
        UserPair.objects
        .annotate(date=TruncDate("created_at"))
        .values("date")
        .annotate(count=Count("id"))
        .order_by("date")
    )
    trend_dates = [d["date"] for d in trend_data]
    trend_counts = [d["count"] for d in trend_data]

    # --- 画图 ---
    plt.figure(figsize=(12, 4))

    # ① Level 柱状图
    plt.subplot(1, 3, 1)
    plt.bar(level_labels, level_counts)
    plt.title("By Level")

    # ② Status 饼图
    plt.subplot(1, 3, 2)
    if len(status_counts) > 1:
        plt.pie(status_counts, labels=status_labels, autopct="%1.1f%%")
    else:
        plt.text(0.5, 0.5, "No data", ha="center", va="center")

    plt.title("By Status")

    # ③ 时间趋势折线图
    ax = plt.subplot(1, 3, 3)
    # plt.plot(trend_dates, trend_counts, marker="o")
    ax.plot(trend_dates, trend_counts, marker="o")
    ax.set_xlim(
        datetime(2026, 5, 1),
        datetime(2027, 5, 1),
    )
    plt.xticks(rotation=30)
    plt.title("Daily New Pairs")

    plt.tight_layout()

    buffer = BytesIO()
    plt.savefig(buffer, format="png")
    plt.close()

    buffer.seek(0)
    return HttpResponse(buffer.getvalue(), content_type="image/png")

def userpair_chart_page(request):
    return render(request, "wagtailadmin/userpair_chart.html", {
        "chart_url": "/admin/userpair-chart/image/"
    })
