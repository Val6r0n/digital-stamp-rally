import io
import logging
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel
from PIL import Image

load_dotenv()
REQUEST_TIMEOUT_MS = 30_000
client = genai.Client(http_options=types.HttpOptions(timeout=REQUEST_TIMEOUT_MS))
logger = logging.getLogger(__name__)

MODEL_TIERS = {
    1: ("gemini-3.5-flash-lite", types.ThinkingLevel.LOW),
    2: ("gemini-3.6-flash", types.ThinkingLevel.MEDIUM),
    3: ("gemini-3.8-flash", types.ThinkingLevel.HIGH),
}

class LandmarkResponse(BaseModel):
    is_japanese_landmark: bool  # True if the photo shows a Japanese landmark
    spot_slug: str              # Short English snake_case ID (for example, "osaka_castle")
    pendingStamp: str             # Short name for the stamp (up to 8 characters, for example, "大阪城")
    title: str                  # Full name in the selected language
    era: str                    # Historical era or year of construction
    hidden_episode: str         # Lesser-known historical fact (2-3 sentences)

class TranslatedLandmarkResponse(BaseModel):
    title: str
    era: str
    hidden_episode: str

def _prepare_image(image_path: str) -> types.Part:
    img = Image.open(image_path).convert("RGB")
    img.thumbnail((512, 512))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=75)
    return types.Part.from_bytes(data=buf.getvalue(), mime_type="image/jpeg")

def _call_model(
    model_name: str,
    image_part: types.Part,
    prompt: str,
    thinking_level: types.ThinkingLevel,
):
    config_kwargs = {
        "response_mime_type": "application/json",
        "response_schema": LandmarkResponse,
    }
    config_kwargs["thinking_config"] = types.ThinkingConfig(
        thinking_level=thinking_level
    )

    return client.models.generate_content(
        model=model_name,
        contents=[image_part, prompt],
        config=types.GenerateContentConfig(**config_kwargs),
    )

def recognize_spot(
    image_path: str,
    lang: str = "ja",
    history_level: int = 1,
) -> LandmarkResponse:
    """Recognize a landmark with a history depth from 1 to 3.
    Pass the value from JS/HTML: 1 = beginner, 2 = intermediate, 3 = advanced.
    """
    image_part = _prepare_image(image_path)
    try:
        history_level = int(history_level)
    except (TypeError, ValueError):
        history_level = 1
    history_level = max(1, min(3, history_level))

    depth_instructions = {
        1: "Provide a simple overview in 1-2 short sentences without complex details.",
        2: "Provide a substantial overview in 2-3 sentences with important historical context.",
        3: "Provide a detailed overview in 4-6 sentences with a lesser-known fact, dates, or historical connections.",
    }
    prompt = (
        f"Determine whether the photo shows a real Japanese landmark "
        f"(a temple, shrine, castle, tower, historic district, natural monument, etc.). "
        f"If it is not a Japanese landmark, set is_japanese_landmark = false "
        f"and leave all other fields empty. If it is a Japanese landmark, "
        f"set is_japanese_landmark = true, create a canonical spot_slug "
        f"in English snake_case, and write a short Japanese name in pendingStamp "
        f"for a circular stamp (maximum 7-8 characters). Write title, era, and hidden_episode "
        f"strictly in this language: {lang}. {depth_instructions[history_level]}"
    )

    last_error = None

    for model_level in range(history_level, 0, -1):
        model_name, thinking_level = MODEL_TIERS[model_level]
        t0 = time.time()
        try:
            response = _call_model(
                model_name,
                image_part,
                prompt,
                thinking_level=thinking_level,
            )
            if response.parsed is None:
                raise ValueError(f"{model_name} returned no parsed response")

            logger.info("Gemini model %s completed in %.2f seconds", model_name, time.time() - t0)
            return response.parsed
        except Exception as e:
            last_error = e
            logger.warning(
                "Gemini model %s failed after %.2f seconds: %s",
                model_name,
                time.time() - t0,
                e,
            )

    raise last_error

def translate_story(
    title: str,
    era: str,
    hidden_episode: str,
    lang: str,
) -> TranslatedLandmarkResponse:
    """Translate an existing story without changing its historical meaning."""
    prompt = (
        f"Translate the following landmark story strictly into {lang}. "
        "Preserve names, dates, historical meaning, and the number of sentences. "
        "Return only the requested JSON fields.\n"
        f"title: {title}\n"
        f"era: {era}\n"
        f"hidden_episode: {hidden_episode}"
    )
    model_name, _ = MODEL_TIERS[1]
    try:
        response = client.models.generate_content(
            model=model_name,
            contents=[prompt],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=TranslatedLandmarkResponse,
            ),
        )
    except Exception as e:
        logger.warning("Translation failed using %s: %s", model_name, e)
        raise

    if response.parsed is None:
        raise ValueError(f"{model_name} returned no translated response")
    return response.parsed

