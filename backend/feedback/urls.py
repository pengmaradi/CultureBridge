from django.urls import path
from .views import SubmitFeedbackView, FeedbackStatusView

urlpatterns = [
    path("<int:task_id>/submit/", SubmitFeedbackView.as_view(), name="submit-feedback"),
    path("<int:task_id>/status/", FeedbackStatusView.as_view(), name="feedback-status"),
]
