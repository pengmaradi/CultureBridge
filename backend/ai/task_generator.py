import logging, re, json, os, httpx
from django.db import transaction
from django.conf import settings
from ollama import Client

logger = logging.getLogger(__name__)

OLLAMA_BASE_URL = getattr(settings, "OLLAMA_BASE_URL", "http://ollama:11434")

OLLAMA_MODEL = getattr(settings, "OLLAMA_MODEL", "llama3.2:latest")

client = Client(host=OLLAMA_BASE_URL)

LEVEL_DESCRIPTIONS = {
    1: "light online exchange — share a short message, photo or voice note to get to know each other",
    2: "online conversation — a brief voice or video chat to practise languages in a relaxed way",
    3: "first offline meeting — a simple coffee or short walk in a safe, public Swiss location",
    4: "shared offline activity — a small local experience such as a market visit, museum stop or easy outdoor walk",
    5: "meaningful shared moment — a calm, trust‑building activity that deepens cultural understanding",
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


def generate_task_raw_data(pair, hint="", retry=0) -> dict:
    """
    Production-grade task generator:
    - Stable Chat API usage
    - Strong JSON extraction
    - Interest normalization + shared interest detection
    - Automatic duplicate avoidance
    - Automatic quality scoring
    - Automatic retry (max 2)
    - Clean prompt templates
    """

    # -----------------------------
    # Extract profiles safely
    # -----------------------------
    profile_a = getattr(pair.user_a, "profile", None)
    profile_b = getattr(pair.user_b, "profile", None)

    level = pair.level
    level_desc = LEVEL_DESCRIPTIONS.get(level, "online exchange")
    task_type = "offline" if level >= 3 else "online"

    a_native = getattr(profile_a, "native_language", "en")
    a_learning = getattr(profile_a, "learning_language", "")
    a_interests = getattr(profile_a, "interests", "")
    a_city = getattr(profile_a, "city", "")

    b_native = getattr(profile_b, "native_language", "en")
    b_learning = getattr(profile_b, "learning_language", "")
    b_interests = getattr(profile_b, "interests", "")
    b_city = getattr(profile_b, "city", "")

    primary_city = a_city or b_city or "Bern"

    # -----------------------------
    # Interest logic
    # -----------------------------
    if hint:
        interest_clause = f"Use ONLY this theme: {hint}"
    else:
        shared = _extract_shared_interests(a_interests, b_interests)
        interest_clause = f"Shared or complementary interests: {', '.join(shared) if shared else 'general cultural exchange'}"

    # -----------------------------
    # Prompt templates
    # -----------------------------
    SYSTEM_EN = (
        "You are an expert cultural exchange facilitator for a Swiss platform.\n"
        "You must output ONLY a valid JSON object matching the schema.\n"
        "No explanations, no markdown, no commentary."
    )

    USER_EN = f"""
Generate a UNIQUE, SPECIFIC cultural exchange task.

Task Type: {task_type}
Interaction Level: {level}/5 ({level_desc})
Topic Constraints: {interest_clause}
Target Location: {primary_city}

Rules:
- Title max 6 words
- Description max 20 words
- No romance, no dating tone
- Must be actionable and safe
- If offline, activity must be possible in {primary_city}
- Do NOT invent interests
- Do NOT mention other cities

Profiles:
User A: native={a_native}, learning={a_learning}, interests={a_interests}, city={a_city}
User B: native={b_native}, learning={b_learning}, interests={b_interests}, city={b_city}

Output JSON:
{{
  "title": "Short catchy title",
  "description": "Clear actionable instruction"
}}
"""

    SYSTEM_TRANSLATE = (
        "You are a professional Swiss translator.\n"
        "Translate EXACTLY, without adding new ideas.\n"
        "Output ONLY valid JSON."
    )

    USER_TRANSLATE = f"""
Translate the following English task into German (de), French (fr), and Italian (it).

English:
Title: "{''}"
Description: "{''}"

City rules:
- City must remain '{primary_city}' (or Berne/Berna)
- Preserve 'together' meaning
- No new content

Output JSON:
{{
  "de": {{"title": "...", "description": "..."}},
  "fr": {{"title": "...", "description": "..."}},
  "it": {{"title": "...", "description": "..."}}
}}
"""

    # -----------------------------
    # STEP 1 — English generation
    # -----------------------------
    try:
        response_en = client.chat(
            model=OLLAMA_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_EN},
                {"role": "user", "content": USER_EN},
            ],
            format={
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "description": {"type": "string"},
                },
                "required": ["title", "description"],
            },
            options={"temperature": 0.4, "num_predict": 300},
        )

        raw_en = response_en.message.content if hasattr(response_en, 'message') else str(response_en)

        en_data = _extract_json(raw_en) or {}
        if isinstance(en_data, str):
            en_data = json.loads(en_data)

        en_title = en_data.get("title", "").strip()
        en_desc = en_data.get("description", "").strip()

        # -----------------------------
        # Quality scoring
        # -----------------------------
        if not _score_task(en_title, en_desc):
            raise ValueError("Low-quality task generated")

        # -----------------------------
        # Duplicate detection
        # -----------------------------
        if _is_duplicate_task(pair, en_title):
            raise ValueError("Duplicate task detected")

    except Exception as e:
        if retry < 2:
            return generate_task_raw_data(pair, hint, retry + 1)
        return _fallback_task(task_type)

    # -----------------------------
    # STEP 2 — Translation
    # -----------------------------
    try:
        USER_TRANSLATE_FILLED = USER_TRANSLATE.replace('""', en_title, 1).replace('""', en_desc, 1)

        response_trans = client.chat(
            model=OLLAMA_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_TRANSLATE},
                {"role": "user", "content": USER_TRANSLATE_FILLED},
            ],
            format={
                "type": "object",
                "properties": {
                    "de": lang_schema(),
                    "fr": lang_schema(),
                    "it": lang_schema(),
                },
                "required": ["de", "fr", "it"],
            },
            options={"temperature": 0.1, "num_predict": 300},
        )

        raw_trans = (
            response_trans.get("message", {}).get("content")
            or response_trans.get("response")
            or ""
        )

        trans_data = _extract_json(raw_trans) or {}
        if isinstance(trans_data, str):
            trans_data = json.loads(trans_data)

    except Exception:
        trans_data = {}

    fallback = _fallback_task(task_type)

    return {
        "task_type": task_type,
        "en": {"title": en_title, "description": en_desc},
        "de": trans_data.get("de") or fallback["de"],
        "fr": trans_data.get("fr") or fallback["fr"],
        "it": trans_data.get("it") or fallback["it"],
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

def _score_task(title, desc):
    if not title or not desc:
        return False
    if len(title.split()) > 8:
        return False
    if len(desc.split()) < 4:
        return False
    # if not any(v in desc.lower() for v in ["share", "create", "explore", "show", "exchange", "prepare", "compare"]):
    #     return False
    return True


def _is_duplicate_task(pair, title):
    from tasks.models import TaskTranslation
    return TaskTranslation.objects.filter(
        task__pair=pair,
        language_code="en",
        title__iexact=title
    ).exists()



def _extract_shared_interests(a: str, b: str) -> list:
    if not a or not b:
        return []

    a_set = {x.strip().lower() for x in a.split(",")}
    b_set = {x.strip().lower() for x in b.split(",")}

    shared = list(a_set.intersection(b_set))
    return shared or ["general cultural exchange"]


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
