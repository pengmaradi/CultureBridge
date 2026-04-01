from icalendar import Calendar, Event
from datetime import datetime, timedelta
import pytz
import logging
from django.conf import settings

logger = logging.getLogger(__name__)

def create_ical_attachment(task, partner_name):
    """为任务生成 .ics 文件内容"""
    cal = Calendar()
    cal.add('prodid', f'-//KulturBrücke Tasks//{settings.PROJECT_DOMAIN}//')
    cal.add('version', '2.0')
    cal.add('method', 'REQUEST')

    event = Event()
    event.add('summary', f'KulturBrücke: {task.title} with {partner_name}')

    # 假设任务从现在开始，截止日期为 3 天后
    start_time = datetime.now(pytz.UTC)
    end_time = start_time + timedelta(days=3)

    event.add('dtstart', start_time)
    event.add('dtend', end_time)
    event.add('description', f"Task: {task.description}\nPartner: {partner_name}\nLevel: {task.level}")
    event.add('location', 'KulturBrücke Online Platform')
    event.add('uid', f'task-{task.id}@{settings.PROJECT_DOMAIN}')  # 唯一标识符

    cal.add_component(event)

    logger.info(f"cal debug: {start_time} - {end_time} task: {task.id}")

    return cal.to_ical()