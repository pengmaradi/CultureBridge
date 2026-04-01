from django.urls import path
from .views import (
    TaskPostListView, TaskPostDetailView,
    LikeView, CommentCreateView, CommentDeleteView,
    MediaUploadView, MediaDeleteView,
    ReportContentView,
)

urlpatterns = [
    path("", TaskPostListView.as_view(), name="post-list"),
    path("<int:post_id>/", TaskPostDetailView.as_view(), name="post-detail"),
    path("<int:post_id>/like/", LikeView.as_view(), name="post-like"),
    path("<int:post_id>/comments/", CommentCreateView.as_view(), name="comment-create"),
    path("<int:post_id>/media/", MediaUploadView.as_view(), name="media-upload"),
    path("comments/<int:comment_id>/", CommentDeleteView.as_view(), name="comment-delete"),
    path("media/<int:media_id>/", MediaDeleteView.as_view(), name="media-delete"),
    path("report/", ReportContentView.as_view(), name="report-content"),
]
