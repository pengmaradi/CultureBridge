from app.celery import app
import logging

logger = logging.getLogger(__name__)


@app.task(bind=True, max_retries=3)
def generate_first_task(self, pair_id: int):
    """配对成功后生成第一个任务"""
    from matching.models import UserPair
    from .models import Task
    from ai.task_generator import generate_task
    from .emails import send_new_task_email, send_match_email, send_new_task_email_with_ical
    from community.models import TaskPost

    try:
        pair = UserPair.objects.select_related(
            "user_a__profile", "user_b__profile"
        ).get(id=pair_id)

        # 避免重复生成
        if pair.tasks.filter(status="active").exists():
            logger.info(f"Task already exists for pair {pair_id}")
            return

        # AI 生成第一个任务内容
        data = generate_task(pair)
        task = Task.objects.create(
            pair=pair,
            title=data["title"],
            description=data["description"],
            task_type=data.get("task_type", "online"),
            level=pair.level,
        )
        logger.info(f"Task created: {task}")
        TaskPost.objects.get_or_create(task=task)

        # 发送配对成功邮件 + 新任务邮件
        send_match_email(pair.user_a, pair.user_b.username, pair.score)
        send_match_email(pair.user_b, pair.user_a.username, pair.score)

        send_new_task_email_with_ical(pair.user_a, task, pair.user_b.username)
        # send_new_task_email(pair.user_a, task, pair.user_b.username)
        send_new_task_email_with_ical(pair.user_b, task, pair.user_a.username)
        # send_new_task_email(pair.user_b, task, pair.user_a.username)

    except Exception as e:
        logger.error(f"generate_first_task failed for pair {pair_id}: {e}")
        raise


@app.task(bind=True, max_retries=3)
def generate_next_task(self, pair_id: int, hint: str = ""):
    """反馈后生成下一个任务"""
    from matching.models import UserPair
    from .models import Task
    from ai.task_generator import generate_task
    from .emails import send_new_task_email
    from community.models import TaskPost
    from django.db import transaction

    try:
        with transaction.atomic():
            # 1. 先获取 pair 对象 (必须在引用 pair 变量之前)
            pair = UserPair.objects.select_related(
                "user_a__profile", "user_b__profile"
            ).get(id=pair_id)

            # 2. 现在可以安全地使用 pair.level 了
            # (如果你的 generate_task 内部已经处理了 prompt，这里甚至不需要写下面这段)
            logger.info(f"Generating next task for Level {pair.level} with hint: {hint}")

            # 3. 清理/完成旧任务
            active_tasks = pair.tasks.filter(status="active")
            for old_task in active_tasks:
                TaskPost.objects.get_or_create(task=old_task)
            active_tasks.update(status="completed")

            # 4. 调用 AI 生成新任务数据
            # 建议将 prompt 构建逻辑封装在 generate_task 内部
            data = generate_task(pair, hint=hint)

            # 5. 创建并保存新任务
            task = Task.objects.create(
                pair=pair,
                title=data["title"],
                description=data["description"],
                task_type=data.get("task_type", "online"),
                level=pair.level,
                status="active"
            )

            # 6. 为社区广场创建条目
            TaskPost.objects.get_or_create(task=task)

            # 7. 发送通知邮件
            send_new_task_email(pair.user_a, task, pair.user_b.username)
            send_new_task_email(pair.user_b, task, pair.user_a.username)

    except UserPair.DoesNotExist:
        logger.error(f"Pair {pair_id} not found.")
    except Exception as e:
        logger.error(f"generate_next_task failed: {e}")
        # 使用 self.retry 必须确保函数定义里有 self 参数
        raise self.retry(exc=e, countdown=60)
