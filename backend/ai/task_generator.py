# 用 llama3 生成任务

import httpx
import os
import json
import logging

logger = logging.getLogger(__name__)

OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3:latest")

LEVEL_DESCRIPTIONS = {
    1: "online text exchange — send a message, photo or voice note",
    2: "online voice or video call — speak for 10 minutes",
    3: "first offline meeting — coffee in a public place",
    4: "shared offline experience — market, cooking, hiking",
    5: "deep friendship activity — personal and meaningful",
}


def generate_task(pair, hint="") -> dict:
    """
    用 llama3 为配对生成一个任务。
    返回 {"title": "...", "description": "...", "task_type": "online|offline"}
    """
    try:
        profile_a = pair.user_a.profile

    except Exception:
        profile_a = None

    try:
        profile_b = pair.user_b.profile
    except Exception:
        profile_b = None

    context_clause = f"Special focus for this task: {hint}" if hint else ""

    level = pair.level
    level_desc = LEVEL_DESCRIPTIONS.get(level, "online exchange")
    task_type = "offline" if level >= 3 else "online"

    a_interests = profile_a.interests if profile_a else ""
    a_native = profile_a.native_language if profile_a else "unknown"
    a_learning = profile_a.learning_language if profile_a else "unknown"
    a_city = profile_a.city if profile_a else ""

    b_interests = profile_b.interests if profile_b else ""
    b_native = profile_b.native_language if profile_b else "unknown"
    b_learning = profile_b.learning_language if profile_b else "unknown"
    b_city = profile_b.city if profile_b else ""

    prompt = f"""You are a cultural exchange coordinator for a platform in Switzerland.
Create ONE task for two users who are matched as language/culture exchange partners.

User A: native language={a_native}, learning={a_learning}, interests={a_interests}, city={a_city}
User B: native language={b_native}, learning={b_learning}, interests={b_interests}, city={b_city}

Friendship level: {level}/5
Task type: {level_desc}

Rules:
- The task must involve BOTH users actively
- It should be fun, low-pressure and culturally meaningful
- Maximum 2 sentences for description
- Language: English

Respond ONLY with valid JSON, no explanation:
{{"title": "short task title", "description": "what both users should do", "task_type": "{task_type}"}}"""

    try:
        print('*' * 30)
        print('OLLAMA_BASE_URL', OLLAMA_BASE_URL)
        print('OLLAMA_MODEL', OLLAMA_MODEL)
        print('*' * 30)
        r = httpx.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False,
            },
            timeout=60,
        )
        r.raise_for_status()
        raw = r.json()["response"].strip()

        # 提取 JSON
        start = raw.find("{")
        end = raw.rfind("}") + 1
        data = json.loads(raw[start:end])
        print('*' * 30)
        print('data', data)
        print('*' * 30)
        logger.info(f"Task generated for pair {pair.id}: {data['title']}")
        return data

    except Exception as e:
        logger.error(f"Task generation failed for pair {pair.id}: {e}")
        # 返回默认任务
        return {
            "title": "Share something from your culture",
            "description": "Send your partner a photo of something typical from your culture and explain it in their language.",
            "task_type": task_type,
        }
