from celery import shared_task
import logging
from app.celery import app

logger = logging.getLogger(__name__)


@app.task
def run_matching(user_id: int):
    """用户注册/更新 embedding 后自动触发匹配"""
    from django.contrib.auth.models import User
    from .matcher import find_matches, create_pair
    from tasks.tasks import generate_first_task

    try:
        user = User.objects.get(id=user_id)
        matches = find_matches(user, top_k=3)

        if not matches:
            logger.info(f"No matches found for {user.username}")
            return

        # 取相似度最高的配对
        best = matches[0]
        pair, created = create_pair(
            user,
            best["user"],
            similarity_score=best["similarity"]
        )

        if created:
            logger.info(
                f"New pair: {user.username} ↔ {best['user'].username} "
                f"(similarity: {best['similarity']})"
            )
            # 配对成功后自动生成第一个任务
            generate_first_task.apply_async(args=[pair.id])
        else:
            logger.info(f"Pair already exists: {pair}")

    except Exception as e:
        logger.error(f"Matching failed for user {user_id}: {e}")
        raise
