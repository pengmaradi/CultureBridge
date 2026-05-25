from rest_framework import serializers
from .models import TaskPost, Comment, TaskLike, TaskMedia
from django.utils import translation

class TaskMediaSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    embed_url = serializers.SerializerMethodField()
    author = serializers.SerializerMethodField()
    is_mine = serializers.SerializerMethodField()

    class Meta:
        model = TaskMedia
        fields = [
            "id", "media_type", "image_url", "embed_url",
            "youtube_url", "caption", "author", "created_at", "is_mine",
        ]

    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get("request")
            if request:
                url = request.build_absolute_uri(obj.image.url)
                return url.replace("http://", "https://", 1)
        return None

    def get_embed_url(self, obj):
        return obj.youtube_embed_url()

    def get_author(self, obj):
        name = obj.user.username
        return name[0].upper() + "***"

    def get_is_mine(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.user == request.user
        return False


class ReplySerializer(serializers.ModelSerializer):

    """
    1. field = serializers.SerializerMethodField()
    2. needs method def get_field(self, obj):
    """
    author = serializers.SerializerMethodField()
    is_mine = serializers.SerializerMethodField()

    class Meta:
        fields = [
            'id',
            'author',
            'created_at',
            'is_mine',
            'content',
        ]
        model = Comment

    def get_obscured_filename(self, obj):
        # Your existing method
        if not obj.image:
            return None
        name = obj.image.name.split('/')[-1]
        return name[0].upper() + "***"

    def get_author(self, obj):
        # 只显示用户名首字母 + *** 保护隐私
        name = obj.user.username
        return name[0].upper() + "***"

    def get_is_mine(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.user == request.user
        return False


class CommentSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()
    replies = ReplySerializer(many=True, read_only=True)
    is_mine = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ["id", "author", "content", "created_at", "replies", "is_mine"]

    def get_author(self, obj):
        name = obj.user.username
        return name[0].upper() + "***"

    def get_is_mine(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.user == request.user
        return False


class TaskPostSerializer(serializers.ModelSerializer):
    title = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()

    task_type = serializers.CharField(source="task.task_type")
    level = serializers.IntegerField(source="task.level")

    comments = serializers.SerializerMethodField()
    comments_count = serializers.SerializerMethodField()

    liked = serializers.SerializerMethodField()
    media = serializers.SerializerMethodField()
    is_participant = serializers.SerializerMethodField()
    partner = serializers.SerializerMethodField()

    class Meta:
        model = TaskPost
        fields = [
            "id", "title", "description", "task_type", "level",
            "likes_count", "liked", "comments_count", "comments",
            "media", "created_at", "is_participant", "partner",
        ]

    def _get_i18n(self, obj):
        lang = self._get_lang()
        cache_key = f"_i18n_cache_{lang}"

        if not hasattr(obj, cache_key):
            setattr(obj, cache_key, obj.task.get_i18n(lang))

        return getattr(obj, cache_key)

    def _get_lang(self):
        request = self.context.get("request")

        if request:
            # 1. query param
            lang = request.query_params.get("lang")
            if lang:
                return lang

            # 2. user profile
            user = request.user
            if user.is_authenticated and hasattr(user, "profile"):
                if user.profile.native_language:
                    return user.profile.native_language

            # 3. header
            accept = request.META.get("HTTP_ACCEPT_LANGUAGE", "")
            if accept:
                return accept.split(",")[0].split("-")[0]

        return "en"

    def get_title(self, obj):
        i18n = self._get_i18n(obj)
        return i18n.get("title", "") if i18n else ""

    def get_description(self, obj):
        i18n = self._get_i18n(obj)
        return i18n.get("description", "") if i18n else ""

    def get_is_participant(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        pair = obj.task.pair
        return request.user in [pair.user_a, pair.user_b]

    def get_comments(self, obj):
        # 只返回顶层评论（带 replies）
        top = obj.comments.filter(parent=None)
        return CommentSerializer(top, many=True, context=self.context).data

    def get_comments_count(self, obj):
        return obj.comments.count()

    def get_liked(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.likes.filter(user=request.user).exists()
        return False

    def get_media(self, obj):
        return TaskMediaSerializer(
            obj.media.all(), many=True, context=self.context
        ).data

    def get_partner(self, obj):
        request = self.context.get('request')
        pair = obj.task.pair

        if not request or not request.user.is_authenticated:
            user = pair.user_a
        else:
            if request.user == pair.user_a:
                user = pair.user_b
            else:
                user = pair.user_a

        return user.username
