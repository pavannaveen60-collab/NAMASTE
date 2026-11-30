from fastapi import APIRouter

from app.schemas import VoiceAnalyzeRequest, VoiceAnalyzeResponse
from app.services.intents import detect_intent
from app.services.language import detect_language, language_name

router = APIRouter(prefix="/api/voice", tags=["voice"])


@router.post("/analyze", response_model=VoiceAnalyzeResponse)
def analyze_voice(payload: VoiceAnalyzeRequest) -> VoiceAnalyzeResponse:
    language, source = detect_language(payload.text, payload.recognition_language)
    intent, category = detect_intent(payload.text)
    return VoiceAnalyzeResponse(
        language=language, language_name=language_name(language), language_source=source,
        category=category, intent=intent,
    )
