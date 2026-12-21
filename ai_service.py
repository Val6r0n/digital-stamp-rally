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
    is_japanese_landmark: bool  # True, если на фото достопримечательность Японии
    spot_slug: str              # Короткий ID на английском в snake_case (напр. "osaka_castle")
    pendingStamp: str             # Короткое название для печати (до 8 символов, напр. "大阪城")
    title: str                  # Полное название на выбранном языке
    era: str                    # Историческая эпоха или год постройки
    hidden_episode: str         # Малоизвестный исторический факт (2–3 предложения)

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
    """Распознать место с глубиной исторической справки от 1 до 3.
    Передавайте сюда значение, полученное из JS/HTML: 1 — начальный, 2 — средний, 3 — продвинутый.
    """
    image_part = _prepare_image(image_path)
    try:
        history_level = int(history_level)
    except (TypeError, ValueError):
        history_level = 1
    history_level = max(1, min(3, history_level))

    depth_instructions = {
        1: "Дай простую справку в 1–2 коротких предложениях без сложных деталей.",
        2: "Дай содержательную справку в 2–3 предложениях, добавив важный исторический контекст.",
        3: "Дай подробную справку в 4–6 предложениях с малоизвестным фактом, датами или историческими связями.",
    }
    prompt = (
        f"Определи, изображена ли на фото реальная достопримечательность Японии "
        f"(храм, святилище, замок, башня, исторический район, природный памятник и т.д.). "
        f"Если это не достопримечательность Японии, установи is_japanese_landmark = false, "
        f"а остальные поля оставь пустыми. Если это японская достопримечательность, "
        f"установи is_japanese_landmark = true, придумай единый canonical spot_slug "
        f"на английском в snake_case, в pendingStamp напиши короткое название на японском "
        f"для круглой печати (максимум 7–8 иероглифов), а title, era и hidden_episode "
        f"напиши строго на языке: {lang}. {depth_instructions[history_level]}"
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

