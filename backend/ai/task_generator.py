import httpx
import os
import json
import re
import logging
from django.db import transaction

logger = logging.getLogger(__name__)

OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL    = os.environ.get("OLLAMA_MODEL", "llama3:latest")

LEVEL_DESCRIPTIONS = {
    1: "online text exchange — send a message, photo or voice note",
    2: "online voice or video call — speak for 10 minutes",
    3: "first offline meeting — coffee in a public place",
    4: "shared offline experience — market, cooking, hiking",
    5: "deep friendship activity — personal and meaningful",
}


def generate_task(pair, hint=""):
    """生成任务并保存到数据库，返回 Task 对象"""
    from tasks.models import Task, TaskTranslation

    task_data = generate_task_raw_data(pair, hint)

    with transaction.atomic():
        task = Task.objects.create(
            pair      = pair,
            task_type = task_data.get("task_type", "online"),
            level     = pair.level,
            status    = "active",
        )
        for lang in ("en", "de", "fr", "it"):
            content = task_data.get(lang)
            if content and content.get("title"):
                TaskTranslation.objects.create(
                    task          = task,
                    language_code = lang,
                    title         = content.get("title", ""),
                    description   = content.get("description", ""),
                )
        logger.info(
            f"Task {task.id} created for pair {pair.id} "
            f"with {task.translations.count()} translations"
        )
        return task


def generate_task_raw_data(pair, hint="") -> dict:
    """调用 Ollama 分两步生成多语言任务数据"""

    try:
        profile_a = pair.user_a.profile
    except Exception:
        profile_a = None

    try:
        profile_b = pair.user_b.profile
    except Exception:
        profile_b = None

    level      = pair.level
    level_desc = LEVEL_DESCRIPTIONS.get(level, "online exchange")
    task_type  = "offline" if level >= 3 else "online"

    a_native    = profile_a.native_language if profile_a else "en"
    a_learning  = profile_a.learning_language if profile_a else ""
    a_interests = profile_a.interests if profile_a else ""
    a_city      = profile_a.city if profile_a else ""

    b_native    = profile_b.native_language if profile_b else "en"
    b_learning  = profile_b.learning_language if profile_b else ""
    b_interests = profile_b.interests if profile_b else ""
    b_city      = profile_b.city if profile_b else ""

    context_clause = f"Focus: {hint}" if hint else ""

    # 第一步：生成英语任务
    prompt_en = f"""Cultural exchange task for Switzerland platform.
User A: native={a_native}, learning={a_learning}, interests={a_interests}, city={a_city}
User B: native={b_native}, learning={b_learning}, interests={b_interests}, city={b_city}
Level: {level}/5 — {level_desc}
task_type: {task_type}
{context_clause}

Output ONLY this JSON, nothing else. No explanation:
{{"title": "max 6 words", "description": "one sentence max 20 words"}}"""

    try:
        r = httpx.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model":   OLLAMA_MODEL,
                "prompt":  prompt_en,
                "stream":  False,
                "options": {"num_predict": 150, "temperature": 0.7},
            },
            timeout=60,
        )
        r.raise_for_status()
        raw     = r.json()["response"].strip()
        en_data = _extract_json(raw) or {}
        en_title = en_data.get("title", "Cultural Exchange")
        en_desc  = en_data.get("description", "Share something meaningful with your partner.")
        logger.info(f"EN task generated: {en_title}")
    except Exception as e:
        logger.error(f"EN generation failed: {e}")
        return _fallback_task(task_type)

    # 第二步：翻译成 DE/FR/IT
    prompt_translate = f"""Translate this cultural exchange task into German, French, and Italian.

Title: "{en_title}"
Description: "{en_desc}"

Output ONLY this JSON, nothing else. No explanation:
{{
  "de": {{"title": "...", "description": "..."}},
  "fr": {{"title": "...", "description": "..."}},
  "it": {{"title": "...", "description": "..."}}
}}"""

    try:
        r = httpx.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model":   OLLAMA_MODEL,
                "prompt":  prompt_translate,
                "stream":  False,
                "options": {"num_predict": 400, "temperature": 0.3},
            },
            timeout=60,
        )
        r.raise_for_status()
        raw        = r.json()["response"].strip()
        trans_data = _extract_json(raw) or {}
        logger.info(f"Translations generated: {list(trans_data.keys())}")
    except Exception as e:
        logger.error(f"Translation failed: {e}")
        trans_data = {}

    fallback = _fallback_task(task_type)
    return {
        "task_type": task_type,
        "en": {"title": en_title, "description": en_desc},
        "de": trans_data.get("de", fallback["de"]),
        "fr": trans_data.get("fr", fallback["fr"]),
        "it": trans_data.get("it", fallback["it"]),
    }


def _extract_json(raw: str) -> dict | None:
    """尝试多种方式从 LLM 输出中提取 JSON"""
    start = raw.find("{")
    if start < 0:
        return None
    text = raw[start:]

    # 方法1：直接解析
    try:
        end = text.rfind("}") + 1
        return json.loads(text[:end])
    except json.JSONDecodeError:
        pass

    # 方法2：修复注释和多余逗号
    try:
        clean = re.sub(r'//[^\n]*', '', text)
        clean = re.sub(r',\s*([}\]])', r'\1', clean)
        end   = clean.rfind("}") + 1
        return json.loads(clean[:end])
    except (json.JSONDecodeError, ValueError):
        pass

    # 方法3：markdown code block
    try:
        match = re.search(r'```(?:json)?\s*(.*?)\s*```', raw, re.DOTALL)
        if match:
            return json.loads(match.group(1))
    except (json.JSONDecodeError, AttributeError):
        pass

    return None


def _fallback_task(task_type: str) -> dict:
    return {
        "task_type": task_type,
        "en": {
            "title":       "Share something from your culture",
            "description": "Send your partner a photo of something typical from your culture and explain it.",
        },
        "de": {
            "title":       "Teile etwas aus deiner Kultur",
            "description": "Schick deinem Partner ein Foto von etwas Typischem aus deiner Kultur und erkläre es.",
        },
        "fr": {
            "title":       "Partage quelque chose de ta culture",
            "description": "Envoie à ton partenaire une photo de quelque chose de typique de ta culture et explique-le.",
        },
        "it": {
            "title":       "Condividi qualcosa della tua cultura",
            "description": "Manda al tuo partner una foto di qualcosa di tipico della tua cultura e spiegagliela.",
        },
    }
