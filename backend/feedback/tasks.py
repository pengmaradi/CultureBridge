from app.celery import app
import logging

logger = logging.getLogger(__name__)


@app.task(bind=True, max_retries=3)
def process_feedback(self, task_id: int):
    """
    当双方都提交了反馈后触发：
    1. 分析反馈
    2. 决定升级/维持/终止
    3. 生成下一个任务或终止配对
    """
    from tasks.models import Task
    from .models import Feedback
    from ai.feedback_analyzer import analyze_feedback
    from tasks.tasks import generate_next_task
    from django.db import transaction

    try:

        with transaction.atomic():
            task = Task.objects.select_related(
                "pair__user_a__profile",
                "pair__user_b__profile"
            ).get(id=task_id)

            pair = task.pair
            # task = Task.objects.select_for_update().get(id=task_id)
            feedbacks = list(Feedback.objects.filter(task=task))

            if len(feedbacks) < 2:
                logger.info(f"Task {task_id}: only {len(feedbacks)}/2 feedbacks, waiting.")
                return

            if task.status == "completed":
                logger.info(f"Task {task_id}: already completed.")
                return

            # AI 分析
            result = analyze_feedback(task, feedbacks)
            score = result["score"]
            decision = result["decision"]
            hint = result.get("next_task_hint", "")

            logger.info(f"Task {task_id}: score={score}, decision={decision}")

            if decision == "escalate":
                # 升级友谊 level
                if pair.level < 5:
                    pair.level += 1
                pair.save(update_fields=["level"])
                generate_next_task.apply_async(args=[pair.id, hint])

            elif decision == "repeat":
                generate_next_task.apply_async(args=[pair.id, hint])

            elif decision == "end":
                from community.models import TaskPost
                TaskPost.objects.get_or_create(task=task)

                pair.status = "completed"
                pair.save(update_fields=["status"])
                task.status = "completed"
                task.save(update_fields=["status"])
                logger.info(f"Pair {pair.id} completed.")

            task.status = "completed"
            task.save(update_fields=["status"])

    except Exception as e:
        logger.error(f"process_feedback failed for task {task_id}: {e}")
        raise self.retry(exc=e, countdown=60)
