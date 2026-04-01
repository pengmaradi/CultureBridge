from celery import shared_task
import httpx, os, logging
from app.celery import app

logger = logging.getLogger(__name__)


@app.task
def compute_user_embedding(profile_id: int):
    from .models import UserProfile
    from matching.tasks import run_matching

    try:
        profile = UserProfile.objects.get(id=profile_id)
        text = profile.embedding_text()
        base_url = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")

        r = httpx.post(
            f"{base_url}/api/embeddings",
            json={"model": "nomic-embed-text", "prompt": text},
            timeout=30,
        )
        r.raise_for_status()
        profile.embedding = r.json()["embedding"]
        profile.save(update_fields=["embedding"])
        logger.info(f"Embedding OK: {profile.user.username}")

        # embedding 完成后自动触发匹配
        run_matching.delay(profile.user_id)

    except Exception as e:
        logger.error(f"Embedding failed {profile_id}: {e}")
        raise
