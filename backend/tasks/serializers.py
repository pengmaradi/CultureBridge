from rest_framework import serializers
from .models import Task, TaskTranslation
from feedback.models import Feedback
from django.utils import translation
from django.contrib.auth.models import User



class TaskSerializer(serializers.ModelSerializer):
    # 将模型中的 id 映射为前端期望的 task_id
    task_id = serializers.ReadOnlyField(source='id')
    pair_id = serializers.IntegerField(source='pair.id')

    partner = serializers.SerializerMethodField()
    has_feedback = serializers.SerializerMethodField()
    title = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()

    class Meta:
        model = Task
        # 必须显式列出所有你想在 JSON 中看到的字段
        fields = [
            'task_id',
            'pair_id',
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

    # =========================
    # 🌍 多语言字段
    # =========================
    def get_title(self, obj):
        # trans = self._get_cached_translation(obj)
        # return trans.title if trans and trans.title else "No title"
        return self._get_i18n(obj)["title"]

    def get_description(self, obj):
        # trans = self._get_cached_translation(obj)
        # return trans.description if trans and trans.description else ""
        return self._get_i18n(obj)["description"]

    # =========================
    # ⚡ 缓存 i18n（避免重复查）
    # =========================
    def _get_i18n(self, obj):
        if not hasattr(obj, "_i18n_cache"):
            lang = self._get_user_language()
            obj._i18n_cache = obj.get_i18n(lang)
        return obj._i18n_cache

    # =========================
    # 🌍 获取用户语言（优先级）
    # =========================
    def _get_user_language(self):
        request = self.context.get('request')
        if request:
            lang = request.query_params.get("lang")
            if lang:
                return lang

        # 2️⃣ 用户 profile
        if request and request.user.is_authenticated:
            user = request.user
            if hasattr(user, "profile") and user.profile.native_language:
                return user.profile.native_language

        # 3️⃣ Header
        if request:
            lang = request.headers.get("Accept-Language")
            if lang:
                return lang[:2]

        # 4️⃣ 默认
        return "en"
