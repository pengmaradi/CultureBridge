from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from tasks.models import Task
from .models import Feedback
from .tasks import process_feedback
from app.content_filter import filter_comment


class SubmitFeedbackView(APIView):
    """提交任务反馈"""
    permission_classes = [IsAuthenticated]

    def post(self, request, task_id):
        try:
            task = Task.objects.get(id=task_id, status="active")
        except Task.DoesNotExist:
            return Response({"error": "Task not found"}, status=404)

        # 确认用户在这个任务的配对里
        pair = task.pair
        if request.user not in [pair.user_a, pair.user_b]:
            return Response({"error": "Not your task"}, status=403)

        # 避免重复提交
        if Feedback.objects.filter(task=task, user=request.user).exists():
            return Response({"error": "Already submitted"}, status=400)

        mood = request.data.get("mood")
        next_type = request.data.get("next_type", "same")
        comment = request.data.get("comment", "")

        if comment:
            is_clean, reason = filter_comment(comment)
            if not is_clean:
                return Response({"error": reason}, status=400)

        if not mood or int(mood) not in range(1, 6):
            return Response({"error": "mood must be 1-5"}, status=400)

        Feedback.objects.create(
            task=task,
            user=request.user,
            mood=int(mood),
            next_type=next_type,
            comment=comment,
        )

        # 检查双方是否都提交了
        feedback_count = Feedback.objects.filter(task=task).count()
        both_submitted = feedback_count >= 2

        if both_submitted:
            # 异步触发 AI 分析
            # 找不到任务，因为状态已经改成了 "analyzing"
            # task.status = "analyzing"
            # task.save(update_fields=["status"])
            process_feedback.apply_async(args=[task.id])
            message = "Both feedbacks received. AI is analyzing..."
        else:
            message = "Feedback received. Waiting for partner."

        return Response({
            "message": message,
            "both_submitted": both_submitted,
            "mood": mood,
        }, status=status.HTTP_201_CREATED)


class FeedbackStatusView(APIView):
    """查看任务反馈状态"""
    permission_classes = [IsAuthenticated]

    def get(self, request, task_id):
        try:
            task = Task.objects.get(id=task_id)
        except Task.DoesNotExist:
            return Response({"error": "Task not found"}, status=404)

        feedbacks = Feedback.objects.filter(task=task)
        my_feedback = feedbacks.filter(user=request.user).first()

        return Response({
            "task_id": task.id,
            "task_title": task.get_title(),
            "my_feedback": my_feedback.mood if my_feedback else None,
            "total_feedbacks": feedbacks.count(),
            "both_submitted": feedbacks.count() >= 2,
        })
