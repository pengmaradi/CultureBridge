import httpx
from django.conf import settings

async def generate(prompt: str, model=None):
    model = model or settings.OLLAMA_MODEL
    url = f"{settings.OLLAMA_BASE_URL}/api/generate"
    try:
        async with httpx.AsyncClient(timeout=120) as client:
            r = await client.post(url, json={"model": model, "prompt": prompt, "stream": False})
            r.raise_for_status()
            return r.json()["response"]

    # except (httpx.Timeout, httpx.ConnectError) as e:
    #     return {"error": str(e)}
    except (httpx.RequestError, httpx.HTTPStatusError) as e:
        raise e

    except Exception as e:
        raise e
