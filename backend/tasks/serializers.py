from rest_framework import serializers
from .models import Task
from feedback.models import Feedback


class TaskSerializer(serializers.ModelSerializer):
    # 将模型中的 id 映射为前端期望的 task_id
    task_id = serializers.ReadOnlyField(source='id')
    partner = serializers.SerializerMethodField()
    has_feedback = serializers.SerializerMethodField()

    class Meta:
        model = Task
        # 必须显式列出所有你想在 JSON 中看到的字段
        fields = [
            'task_id',
            'title',
            'description',
            'task_type',
            'level',
            'status',
            'partner',
            'has_feedback',
            'created_at'
        ]

    def get_partner(self, obj):
        request = self.context.get('request')
        if not request or not hasattr(request, 'user'):
            return "Partner"

        user = request.user
        pair = obj.pair
        # 逻辑：如果是 user_a，返回 user_b 的名字，反之亦然
        partner_user = pair.user_b if user == pair.user_a else pair.user_a
        return partner_user.username

    def get_has_feedback(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            # 检查数据库中是否存在该用户对该任务的反馈记录
            return Feedback.objects.filter(task=obj, user=request.user).exists()
        return False