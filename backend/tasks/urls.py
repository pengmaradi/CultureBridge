from django.urls import path
from .views import MyTasksView, GenerateTaskView

urlpatterns = [
    path("", MyTasksView.as_view(), name="my-tasks"),
    path("<int:pair_id>/generate/", GenerateTaskView.as_view(), name="generate-task"),
]
