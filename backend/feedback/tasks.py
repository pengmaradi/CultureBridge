from app.celery import app
import logging
from tasks.models import Task
from .models import Feedback
from ai.feedback_analyzer import analyze_feedback
from tasks.tasks import generate_next_task
from django.db import transaction
from community.models import TaskPost

logger = logging.getLogger(__name__)


@app.task(bind=True, max_retries=3)
def process_feedback(self, task_id: int):
    """
    当双方都提交了反馈后触发：
    1. 分析反馈
    2. 决定升级/维持/终止
    3. 生成下一个任务或终止配对
    """

    try:
        task = Task.objects.select_related(
            "pair__user_a__profile",
            "pair__user_b__profile"
        ).get(id=task_id)

        if task.status == "completed":
            logger.info(f"Task {task_id}: already completed. Exiting.")
            return

        feedbacks = list(Feedback.objects.filter(task=task))
        if len(feedbacks) < 2:
            logger.info(
                f"Task {task_id}: only {len(feedbacks)}/2 feedbacks, waiting for the other partner.")
            return

    except Task.DoesNotExist:
        logger.error(f"process_feedback failed for task {task_id}: Task not found")
        return
    except Exception as e:
        logger.error(f"process_feedback failed for task {task_id}: {e}")
        raise self.retry(exc=e, countdown=60)

    try:
        logger.info(f"Task {task_id}: Starting AI feedback analysis...")
        result = analyze_feedback(task, feedbacks)
        score = result["score"]
        decision = result["decision"]
        hint = result.get("next_task_hint", "")
    except Exception as e:
        logger.error(f"AI Analysis failed for task {task_id}: {e}")
        # 如果大模型挂了，触发 Celery 的重试机制，60秒后再试
        raise self.retry(exc=e, countdown=60)

    try:
        with transaction.atomic():
            task_locked = Task.objects.select_for_update().select_related(
                "pair").get(id=task_id)

            if task_locked.status == "completed":
                logger.info(f"Task {task_id}: already completed.")
                return

            pair = task_locked.pair
            logger.info(
                f"Applying decision '{decision}' (Score: {score}) to Task {task_id}")

            if decision == "escalate":
                if pair.level < 5:
                    pair.level += 1
                pair.save(update_fields=["level"])
                generate_next_task.apply_async(args=[pair.id, hint])
            elif decision == "repeat":
                generate_next_task.apply_async(args=[pair.id, hint])

            elif decision == "end":

                TaskPost.objects.get_or_create(task=task)

                pair.status = "completed"
                pair.save(update_fields=["status"])
                logger.info(
                    f"Pair {pair.id} has been ended/completed by AI decision.")

            task_locked.status = "completed"
            task_locked.save(update_fields=["status"])

    except Exception as e:
        logger.error(
            f"Database write transaction failed for task {task_id}: {e}")
        raise self.retry(exc=e, countdown=30)
