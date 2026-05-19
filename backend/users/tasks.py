from celery import shared_task
import httpx, os, logging
from app.celery import app
from django.conf import settings
from ollama import Client

logger = logging.getLogger(__name__)

OLLAMA_BASE_URL = getattr(settings, "OLLAMA_BASE_URL", "http://ollama:11434")
OLLAMA_MODEL = getattr(settings, "OLLAMA_MODEL", "llama3.2:latest")
OLLAMA_EMBED_MODEL = getattr(
    settings,
    "OLLAMA_EMBED_MODEL",
    "nomic-embed-text:latest",
)

client = Client(host=OLLAMA_BASE_URL)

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

# with @app.task compute_user_embedding can works with delay()
# Celery background job
@app.task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
)
def compute_user_embedding(self, profile_id: int) -> None:
    from .models import UserProfile
    from matching.tasks import run_matching

    try:
        logger.info(
            f"[Embedding] Start profile_id={profile_id}"
        )
        # get user profile
        profile = UserProfile.objects.select_related(
            "user",
        ).get(id=profile_id)

        # Convert user data to text
        text = profile.embedding_text()

        if not text or not text.strip():
            logger.warning(
                f"[Embedding] Empty embedding text for profile={profile_id}"
            )
            return

        logger.info(
            f"[Embedding] Calling Ollama model={OLLAMA_EMBED_MODEL}"
        )

        # generate embeddings
        response = client.embed(
            model=OLLAMA_EMBED_MODEL,
            input=text,
        )

        embeddings = response.get("embeddings")

        if not embeddings or len(embeddings) == 0:
            raise ValueError(
                "No embeddings returned from Ollama"
            )

        embedding_vector = embeddings[0]

        if not embedding_vector:
            raise ValueError(
                "Embedding vector is empty"
            )

        logger.info(
            f"[Embedding] Vector length={len(embedding_vector)} "
            f"profile={profile_id}"
        )

        # save embedding
        profile.embedding = embedding_vector

        profile.save(
            update_fields=["embedding"]
        )

        logger.info(
            f"[Embedding] Success user={profile.user.username}"
        )

        # trigger automatic matching
        run_matching.delay(profile.user_id)

        logger.info(
            f"[Embedding] Matching queued user_id={profile.user_id}"
        )

    except UserProfile.DoesNotExist:
        logger.error(
            f"[Embedding] Profile not found profile_id={profile_id}"
        )

    except Exception as exc:
        logger.error(
            f"[Embedding] Failed profile_id={profile_id}: {exc}",
            exc_info=True,
        )

        raise self.retry(exc=exc)
