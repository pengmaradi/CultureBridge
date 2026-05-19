
import logging, httpx, os, json
from django.conf import settings

logger = logging.getLogger(__name__)

# 在 Docker 环境中使用 host.docker.internal:11434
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


def analyze_feedback(task: object, feedbacks: list) -> dict:

    pair = task.pair

    if not feedbacks:
        return {
            "score": 5,
            "decision": "repeat",
            "next_task_hint": "Awaiting user activity.",
            "reason": "No feedbacks provided for analysis."
        }

    avg_mood = sum(f.mood for f in feedbacks) / len(feedbacks)

    feedback_text = "\n".join([
        f"- {f.user.username}: mood={f.mood}/5, preferred_next={f.next_type}, comment='{f.comment}'"
        for f in feedbacks
    ])

    system_prompt = (
        "You are a cultural exchange expert in Switzerland. Analyze user feedback and output JSON ONLY. "
        "Decide: 'escalate' (high engagement), 'repeat' (mixed), or 'end' (low engagement)."
    )

    user_prompt = f"""
    Task: "{task}" (Level {pair.level}/5)
    Feedbacks received:
    {feedback_text}

    Rules:
    - score 8-10: Both happy -> escalate.
    - score 5-7: Mixed -> repeat.
    - score 1-4: Low engagement or conflict -> end.

    Respond in JSON:
    {{
      "score": <int 1-10>,
      "decision": "<escalate|repeat|end>",
      "next_task_hint": "<hint for AI task generator>",
      "reason": "<explanation>"
    }}"""

    try:
        response = httpx.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model": OLLAMA_MODEL,
                "system": system_prompt,
                "prompt": user_prompt,
                "stream": False,
                "format": "json",  # 强制 Ollama 输出 JSON 格式
                "options": {
                    "temperature": 0.3,  # 降低随机性，让决策更稳定
                }
            },
            timeout=45,
        )
        response.raise_for_status()
        raw_output = response.json().get("response", "").strip()

        if raw_output.startswith("```"):
            raw_output = raw_output.strip("`").replace("json\n", "", 1)

        # 解析 JSON
        data = json.loads(raw_output)

        # 验证必要字段
        if all(k in data for k in ["score", "decision"]):
            logger.info(f"AI Decision for Task {task.id}: {data['decision']} (Score: {data['score']})")
            return data

        raise ValueError("Missing fields in AI response")

    except Exception as e:
        logger.warning(f"AI Analysis failed for task {task.id}, using fallback logic. Error: {e}")

        # 2. 逻辑兜底 (Fallback Logic)
        # 如果 AI 挂了，我们根据平均情绪分自动决策
        if avg_mood >= 4.0:
            decision = "escalate"
        elif avg_mood >= 2.5:
            decision = "repeat"
        else:
            decision = "end"

        return {
            "score": int(avg_mood * 2),  # 5分制转10分制
            "decision": decision,
            "next_task_hint": "Continue the exchange with a similar cultural theme.",
            "reason": "System fallback due to AI timeout or error.",
        }
