from celery import shared_task
import httpx, os, logging
from app.celery import app

logger = logging.getLogger(__name__)

"""
Asynchronous AI recommendation/matching pipeline
UserProfile
   ↓
Generate profile text
   ↓
Calling the Ollama embedding API
   ↓
Obtain vector embedding
   ↓
Save to database
   ↓
Automatic matching
"""

# Celery background job
@app.task
def compute_user_embedding(profile_id: int) -> None:
    from .models import UserProfile
    from matching.tasks import run_matching

    try:
        # get user profile
        profile = UserProfile.objects.get(id=profile_id)

        # Convert user data to text
        text = profile.embedding_text()
        base_url = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")

        # Calling the Ollama embedding API
        r = httpx.post(
            f"{base_url}/api/embeddings",
            json={"model": "nomic-embed-text", "prompt": text}, # Using embedding models
            timeout=30,
        )
        r.raise_for_status()

        # save embedding
        profile.embedding = r.json()["embedding"]
        profile.save(update_fields=["embedding"])
        logger.info(f"Embedding OK: {profile.user.username}")

        # Automatic embedding
        run_matching.delay(profile.user_id)

    except Exception as e:
        logger.error(f"Embedding failed {profile_id}: {e}")
        raise
