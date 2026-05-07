from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db import transaction
from django.db.models import Q, Prefetch
from .models import TaskPost, Comment, TaskLike, TaskMedia
from .serializers import TaskPostSerializer, CommentSerializer, TaskMediaSerializer
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
# from django.db import models
from app.content_filter import filter_comment


class TaskPostListView(APIView):
    """公告板 — 所有已完成任务"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # posts = TaskPost.objects.all()

        lang = request.query_params.get("lang") or "en"

        posts = (
            TaskPost.objects
            .select_related(
                "task",
                "task__pair__user_a",
                "task__pair__user_b",
            )
            .prefetch_related(
                "task__translations",
                "comments__replies",
                "likes",
                "media"
            )
            # .filter(task__status="completed")
        )

        # 搜索
        search = request.query_params.get("search", "").strip()
        if search:
            posts = posts.filter(
                Q(task__translations__title__icontains=search) |
                Q(task__translations__description__icontains=search)
            ).distinct()

        # 只看自己的任务
        mine = request.query_params.get("mine", "")
        if mine == "1":
            posts = posts.filter(
                Q(task__pair__user_a=request.user) |
                Q(task__pair__user_b=request.user)
            )

        # 按 level 过滤
        level = request.query_params.get("level", "")
        if level.isdigit():
            posts = posts.filter(task__level=int(level))

        serializer = TaskPostSerializer(
            posts,
            many=True,
            context={"request": request, "lang": lang}
        )
        return Response(serializer.data)


class TaskPostDetailView(APIView):
    """单个任务帖子详情"""
    permission_classes = [IsAuthenticated]

    def get(self, request, post_id):
        try:
            post = TaskPost.objects.get(id=post_id)
        except TaskPost.DoesNotExist:
            return Response({"error": "Not found"}, status=404)

        serializer = TaskPostSerializer(post, context={"request": request})
        return Response(serializer.data)


@method_decorator(csrf_exempt, name='dispatch')
class MediaUploadView(APIView):
    """上传照片或 YouTube 链接"""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, post_id):
        try:
            post = TaskPost.objects.get(id=post_id)
        except TaskPost.DoesNotExist:
            return Response({"error": "Not found"}, status=404)

        # 确认用户是这个任务的参与者
        pair = post.task.pair
        if request.user not in [pair.user_a, pair.user_b]:
            return Response({"error": "Only task participants can upload media"}, status=403)

        media_type = request.data.get("media_type")
        caption = request.data.get("caption", "")
        youtube_url = request.data.get("youtube_url", "")
        image = request.FILES.get("image")

        if media_type == "photo":
            if not image:
                return Response({"error": "Image file required"}, status=400)
            # 限制文件大小 5MB
            if image.size > 5 * 1024 * 1024:
                return Response({"error": "Image must be under 5MB"}, status=400)
            # 限制文件类型
            allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"]
            if image.content_type not in allowed:
                return Response({"error": "Only JPEG, PNG, WebP, GIF allowed"}, status=400)

            media = TaskMedia.objects.create(
                post=post, user=request.user,
                media_type="photo", image=image, caption=caption
            )

        elif media_type == "youtube":
            if not youtube_url:
                return Response({"error": "YouTube URL required"}, status=400)
            if "youtube.com" not in youtube_url and "youtu.be" not in youtube_url:
                return Response({"error": "Invalid YouTube URL"}, status=400)

            media = TaskMedia.objects.create(
                post=post, user=request.user,
                media_type="youtube", youtube_url=youtube_url, caption=caption
            )
        else:
            return Response({"error": "media_type must be photo or youtube"}, status=400)

        serializer = TaskMediaSerializer(media, context={"request": request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)


@method_decorator(csrf_exempt, name='dispatch')
class MediaDeleteView(APIView):
    """删除自己上传的媒体"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, media_id):
        try:
            media = TaskMedia.objects.get(id=media_id, user=request.user)
            if media.image:
                media.image.delete(save=False)
            media.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except TaskMedia.DoesNotExist:
            return Response({"error": "Not found"}, status=404)


class LikeView(APIView):
    """点赞 / 取消点赞"""
    permission_classes = [IsAuthenticated]

    def post(self, request, post_id):
        try:
            post = TaskPost.objects.get(id=post_id)
        except TaskPost.DoesNotExist:
            return Response({"error": "Not found"}, status=404)

        like, created = TaskLike.objects.get_or_create(
            post=post, user=request.user
        )
        if not created:
            # 已点赞 → 取消
            like.delete()
            post.likes_count = max(0, post.likes_count - 1)
            post.save(update_fields=["likes_count"])
            return Response({"liked": False, "likes_count": post.likes_count})
        else:
            post.likes_count += 1
            post.save(update_fields=["likes_count"])
            return Response({"liked": True, "likes_count": post.likes_count})


class CommentCreateView(APIView):
    """发表评论或回复"""
    permission_classes = [IsAuthenticated]

    def post(self, request, post_id):
        # 检查是否被封禁
        from .models import UserBan
        if UserBan.objects.filter(user=request.user).exists():
            return Response(
                {"error": "Your account has been suspended."},
                status=403
            )

        try:
            post = TaskPost.objects.get(id=post_id)
        except TaskPost.DoesNotExist:
            return Response({"error": "Not found"}, status=404)

        content = request.data.get("content", "").strip()
        parent_id = request.data.get("parent_id")

        if not content:
            return Response({"error": "Content required"}, status=400)
        if len(content) > 500:
            return Response({"error": "Max 500 characters"}, status=400)

        # 内容过滤
        is_clean, reason = filter_comment(content)
        if not is_clean:
            return Response({"error": reason}, status=400)

        parent = None
        if parent_id:
            try:
                parent = Comment.objects.get(id=parent_id, post=post)
            except Comment.DoesNotExist:
                return Response({"error": "Parent comment not found"}, status=404)

        comment = Comment.objects.create(
            post=post,
            user=request.user,
            parent=parent,
            content=content,
        )

        serializer = CommentSerializer(comment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class CommentDeleteView(APIView):
    """删除自己的评论"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, comment_id):
        try:
            comment = Comment.objects.get(id=comment_id, user=request.user)
            comment.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Comment.DoesNotExist:
            return Response({"error": "Not found"}, status=404)


class ReportContentView(APIView):
    """举报不当内容"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        from .models import ContentReport

        comment_id = request.data.get("comment_id")
        media_id = request.data.get("media_id")
        report_type = request.data.get("report_type", "inappropriate")
        description = request.data.get("description", "")

        if not comment_id and not media_id:
            return Response({"error": "comment_id or media_id required"}, status=400)

        report = ContentReport(
            reporter=request.user,
            report_type=report_type,
            description=description,
        )

        if comment_id:
            try:
                report.comment = Comment.objects.get(id=comment_id)
            except Comment.DoesNotExist:
                return Response({"error": "Comment not found"}, status=404)

        if media_id:
            try:
                report.media = TaskMedia.objects.get(id=media_id)
            except TaskMedia.DoesNotExist:
                return Response({"error": "Media not found"}, status=404)

        report.save()
        return Response({"message": "Report submitted. Thank you!"}, status=201)
