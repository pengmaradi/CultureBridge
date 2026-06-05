from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .matcher import find_matches, create_pair
from .models import UserPair
from .serializers import UserPairSerializer, MatchCandidateSerializer
import logging

logger = logging.getLogger(__name__)

class MatchListView(APIView):
    """返回当前用户的匹配候选列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        matches = find_matches(request.user, top_k=5)
        data = [{
            "username": m["user"].username,
            "city": m["profile"].city,
            "native_language": m["profile"].native_language,
            "learning_language": m["profile"].learning_language,
            "interests": m["profile"].interests,
            "similarity": m["similarity"],
        } for m in matches]
        return Response(data)


class PairListView(APIView):
    """返回当前用户的所有配对"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        pairs = UserPair.objects.filter(
            user_a=request.user, status="active"
        ) | UserPair.objects.filter(
            user_b=request.user, status="active"
        )
        data = [{
            "id": p.id,
            "partner": p.get_partner(request.user).username,
            "level": p.level,
            "status": p.status,
            "score": p.score,
        } for p in pairs.order_by("-created_at")]
        return Response(data)


class AcceptMatchView(APIView):
    """接受一个匹配，创建配对"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        username = request.data.get("username")
        similarity = 0.0
        if not username:
            return Response({"error": "username required"}, status=400)
        try:
            from django.contrib.auth.models import User
            from tasks.tasks import generate_first_task
            from pgvector.django import CosineDistance
            from users.models import UserProfile

            partner = User.objects.get(username=username)
            current_embedding = request.user.profile.embedding

            if current_embedding is not None:
                similarity = round(1 - float(
                    UserProfile.objects.filter(user=partner)
                    .annotate(dist=CosineDistance("embedding", current_embedding))
                    .values_list("dist", flat=True)
                    .first() or 1
                ), 4)

            pair, created = create_pair(request.user, partner, similarity_score=similarity)

            if created:
                try:
                    generate_first_task.apply_async(args=[pair.id])
                    logger.info(f"AcceptMatchView: Task queued for pair {pair.id}")
                except Exception as e:
                    logger.error(f"AcceptMatchView: Celery delay failed: {e}, running sync")
                    generate_first_task(pair.id)

            return Response({
                "pair_id": pair.id,
                "partner": partner.username,
                "created": created,
                "level": pair.level,
            }, status=201 if created else 200)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)
