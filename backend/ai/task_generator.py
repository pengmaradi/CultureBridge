import logging, re, json, os, httpx
from django.db import transaction
from django.conf import settings
from ollama import Client

logger = logging.getLogger(__name__)

OLLAMA_BASE_URL = getattr(
    settings,
    "OLLAMA_BASE_URL",
    "http://ollama:11434"
)

OLLAMA_MODEL = getattr(
    settings,
    "OLLAMA_MODEL",
    "llama3.2:latest"
)

OLLAMA_EMBED_MODEL = getattr(
    settings,
    "OLLAMA_EMBED_MODEL",
    "nomic-embed-text:latest",
)

client = Client(host=OLLAMA_BASE_URL)

LEVEL_DESCRIPTIONS = {
    1: "online text exchange — send a message, photo or voice note",
    2: "online voice or video call — speak for 10 minutes",
    3: "first offline meeting — coffee in a public place",
    4: "shared offline experience — market, cooking, hiking",
    5: "deep friendship activity — personal and meaningful",
}


def generate_task(pair, hint=""):
    """生成任务并保存到数据库，返回 Task 对象"""
    """
    Generate task and save to database
    """

    from tasks.models import Task, TaskTranslation

    task_data = generate_task_raw_data(pair, hint)
    task_type = "offline" if pair.level >= 3 else "online"

    with transaction.atomic():
        task = Task.objects.create(
            pair=pair,
            # task_type=task_data.get("task_type", "online"),
            task_type=task_type,
            level=pair.level,
            status="active",
        )

        for lang in ("en", "de", "fr", "it"):
            content = task_data.get(lang)

            if not content:
                continue

            if content.get("title"):
                TaskTranslation.objects.create(
                    task=task,
                    language_code=lang,
                    title=content.get("title", ""),
                    description=content.get("description", ""),
                )

        logger.info(
            f"Task {task.id} created for pair {pair.id} "
            f"with {task.translations.count()} translations"
        )

        return task


def generate_task_raw_data(pair, hint="") -> dict:
    """调用 Ollama 分两步生成多语言任务数据"""
    """
    Generate multilingual cultural exchange task
    """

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
    primary_city = a_city if a_city else (b_city if b_city else "Bern")

    context_clause = f"Focus: {hint}" if hint else ""

    # 第一步：生成英语任务
    prompt_en = f"""
You are a creative cultural exchange facilitator for a Swiss platform.

IMPORTANT: Generate a UNIQUE and SPECIFIC task based on the users' actual interests.
DO NOT default to hiking unless both users explicitly list it as their top interest.
Be creative and vary the activity type each time.

Rules:
- Base the task on their SHARED or COMPLEMENTARY interests
- If interests include cooking → suggest cooking together
- If interests include music → suggest sharing playlists or singing
- If interests include art → suggest visiting a gallery or drawing together
- If interests include language → suggest a language swap exercise
- safe, friendly, no romance, no dating tone
- Be specific and actionable

User A:
native={a_native},
learning={a_learning},
interests={a_interests},
city={a_city}

User B:
native={b_native},
learning={b_learning},
interests={b_interests},
city={b_city}

Level: {level}/5 — {level_desc}
task_type: {task_type}
{context_clause}

Output ONLY this JSON, nothing else. No explanation:
{{"title": "max 6 words", "description": "one sentence max 20 words"}}
"""

    # =========================
    # STEP 1: EN generation
    # =========================
    try:
        response = client.generate(
            model=OLLAMA_MODEL,
            prompt=prompt_en,
            format={
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "description": {"type": "string"},
                },
                "required": ["title", "description"],
            },
            options={
                "temperature": 0.3, # from 0.7 to 0.3
                "num_predict": 400,
            }
        )

        raw = response.get("response", {})
        en_data = _extract_json(raw) or {}
        if isinstance(en_data, str):
            import json
            en_data = json.loads(en_data)

        en_title = en_data.get("title", "Cultural Exchange")
        en_desc = en_data.get("description", "Share something meaningful.")

        logger.info(f"EN task generated: {en_title} pair_id={pair.id}")

    except Exception as e:
        logger.error(f"EN generation failed: {e}")
        return _fallback_task(task_type)

    # =========================
    # STEP 2: translate in DE/FR/IT
    # =========================
    prompt_translate = f"""
You are a strict professional translator for a Swiss platform.
Translate the following English task into German, French, and Italian.

CRITICAL RULES:
1. TARGET CITY IS LOCK-IN: The task location is strictly "{primary_city}". You MUST use "{primary_city}" (or its exact standard translation like Berna/Berne) in ALL languages. Do NOT mention any other Swiss cities (like Basel, Bâle, Zurich, etc.).
2. INTERACTION: Ensure the sense of "together / with me" (mit mir / avec moi / con me) is preserved.
3. NATURAL SCENERY: Do NOT translate "countryside" as "Landstrasse". Use natural regional terms (e.g., "Berner Natur", "campagne de Berne", "campagna di Berna").

English Original:
Title: "{en_title}"
Description: "{en_desc}"

Output ONLY this JSON, nothing else. No explanation:
{{
  "de": {{"title": "...", "description": "..."}},
  "fr": {{"title": "...", "description": "..."}},
  "it": {{"title": "...", "description": "..."}}
}}"""

    try:
        response = client.generate(
            model=OLLAMA_MODEL,
            prompt=prompt_translate,
            format={
                "type": "object",
                "properties": {
                    "de": lang_schema(),
                    "fr": lang_schema(),
                    "it": lang_schema(),
                },
                "required": ["de", "fr", "it"],
            },
            options={
                "temperature": 0.2,
                "num_predict": 400,
            }
        )

        raw = response.get("response", {})
        trans_data = _extract_json(raw) or {}
        if isinstance(trans_data, str):
            trans_data = json.loads(trans_data)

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

# =========================
# Helpers
# =========================
def lang_schema():
    return {
        "type": "object",
        "properties": {
            "title": {"type": "string"},
            "description": {"type": "string"},
        },
        "required": ["title", "description"],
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
            "title": "Share something from your culture",
            "description": "Send your partner a photo of something typical from your culture and explain it.",
        },
        "de": {
            "title": "Teile etwas aus deiner Kultur",
            "description": "Schick deinem Partner ein Foto von etwas Typischem aus deiner Kultur und erkläre es.",
        },
        "fr": {
            "title": "Partage quelque chose de ta culture",
            "description": "Envoie à ton partenaire une photo de quelque chose de typique de ta culture et explique-le.",
        },
        "it": {
            "title": "Condividi qualcosa della tua cultura",
            "description": "Manda al tuo partner una foto di qualcosa di tipico della tua cultura e spiegagliela.",
        },
    }
