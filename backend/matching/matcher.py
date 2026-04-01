from pgvector.django import CosineDistance
from django.db import models
from django.contrib.auth.models import User
from users.models import UserProfile
from .models import UserPair
import logging

logger = logging.getLogger(__name__)


def find_matches(user, top_k=5):
    """
    给指定用户找最匹配的 top_k 个用户。
    规则：
    - 双方都有 embedding
    - 如果双方都填写了 learning_language，做语言互补筛选
    - 排除已配对的用户
    - 按 embedding 余弦相似度排序
    """
    try:
        profile = user.profile
    except UserProfile.DoesNotExist:
        logger.warning(f"No profile for user {user.username}")
        return []

    if profile.embedding is None:
        logger.warning(f"No embedding for user {user.username}")
        return []

    # 已配对的用户 ID
    paired_ids = set(
        UserPair.objects.filter(
            user_a=user, status__in=["pending", "active"]
        ).values_list("user_b_id", flat=True)
    ) | set(
        UserPair.objects.filter(
            user_b=user, status__in=["pending", "active"]
        ).values_list("user_a_id", flat=True)
    )
    paired_ids.add(user.id)

    # 基础查询
    qs = UserProfile.objects.filter(
        is_active=True,
        embedding__isnull=False,
    ).exclude(user_id__in=paired_ids)

    if profile.learning_language:
        qs = qs.filter(native_language=profile.learning_language)

    # Skills/Needs 软匹配
    # 我的 needs 里的关键词，对方的 skills 里有没有
    if profile.needs:
        needs_keywords = [k.strip() for k in profile.needs.replace(',', ' ').split() if len(k.strip()) > 2]
        if needs_keywords:
            from django.db.models import Q
            skills_filter = Q()
            for keyword in needs_keywords:
                skills_filter |= Q(skills__icontains=keyword)

    # 互补语言匹配 + 向量相似度排序
    candidates = qs.order_by(
        CosineDistance("embedding", profile.embedding)
    )[:top_k]

    results = []
    for candidate in candidates:
        similarity = round(1 - float(
            UserProfile.objects.filter(id=candidate.id)
            .annotate(dist=CosineDistance("embedding", profile.embedding))
            .values_list("dist", flat=True)
            .first() or 1
        ), 4)
        results.append({
            "user": candidate.user,
            "profile": candidate,
            "similarity": similarity,
        })

    logger.info(f"Found {len(results)} matches for {user.username}")
    return results


def create_pair(user_a, user_b, similarity_score=0.0):
    """创建配对，避免重复"""
    # 保证 user_a.id < user_b.id 防止重复
    if user_a.id > user_b.id:
        user_a, user_b = user_b, user_a

    pair, created = UserPair.objects.get_or_create(
        user_a=user_a,
        user_b=user_b,
        defaults={
            "status": "active",
            "score": similarity_score,
            "level": 1,
        }
    )
    return pair, created
