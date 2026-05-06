from django.db.models import Q
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from matching.models import UserPair
from .models import Task
from .tasks import generate_first_task
from .serializers import TaskSerializer

class MyTasksView(APIView):

    """返回当前用户所有活跃任务"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # 1. 一次性查出用户参与的所有活跃配对的任务
        # queryset
        # 使用 select_related 优化数据库查询 (减少 N+1 问题)
        tasks = (Task.objects.filter(
            pair__status="active",
            status="active"
        ).filter(
            Q(pair__user_a=request.user) | Q(pair__user_b=request.user)
        ).select_related(
            'pair__user_a', 'pair__user_b'
        ).prefetch_related(
            'translations'
        ).distinct().order_by('-created_at'))

        # 2. 直接将整个 QuerySet 丢给序列化器
        # many=True 告诉 DRF 这是一个列表
        serializer = TaskSerializer(tasks, many=True, context={'request': request})

        # # 3. 此时 serializer.data 已经是一个包含所有 task_id, partner, has_feedback 的列表了
        # # 你可以打印第一个来 Debug
        # if serializer.data:
        #     print(f"Debug: First task has_feedback = {serializer.data[0]['has_feedback']}")
        #     print(f"request = {request}")

        return Response(serializer.data)


class GenerateTaskView(APIView):
    """手动为一个配对生成任务"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pair_id):
        try:
            pair = UserPair.objects.get(
                id=pair_id, status="active"
            )
            # 确认用户在这个配对里
            if request.user not in [pair.user_a, pair.user_b]:
                return Response({"error": "Not your pair"}, status=403)

            generate_first_task.apply_async(args=[pair.id])
            return Response({"message": "Task generation started."})

        except UserPair.DoesNotExist:
            return Response({"error": "Pair not found"}, status=404)
