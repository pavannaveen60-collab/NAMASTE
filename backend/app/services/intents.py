import re

CATEGORY_TERMS = {
    "garbage": (
        "garbage", "trash", "rubbish", "waste", "dump", "ಕಸ", "ಕಸದ", "చెత్త", "చెత్తను",
        "कचरा", "कूड़ा", "mere ghar", "ghar ke paas",
    ),
    "pothole": ("pothole", "road hole", "crater", "ಗುಂಡಿ", "గుంత", "गड्ढा", "गड्ढे"),
    "streetlight": ("streetlight", "street light", "lamp post", "lamp is not", "light is not", "ಬೀದಿ ದೀಪ", "వీధి దీపం", "वीथి ದೀಪ", "स्ट्रीट लाइट"),
    "water_leakage": ("water leak", "leaking water", "pipe leak", "water is leaking", "leak", "ನೀರಿನ ಸೋರಿಕೆ", "ನೀರು ಸೋರಿಕೆಯಾಗುತ್ತಿದೆ", "నీటి లీక్", "నీళ్లు లీక్", "పానీ లీక్", "neellu leak", "పనిలో లీక్", "पानी लीक", "पानी की लीकेज"),
}

CANCEL_TERMS = (
    "cancel", "never mind", "nevermind", "बंद करो", "रद्द", "वापस",
    "cancel my", "ಬೇಡ", "ರದ್ದು", "వద్దు", "రద్దు",
)

GREETINGS = (
    "hello", "hi", "hey", "good morning", "good evening", "good afternoon",
    "namaste", "नमस्ते", "नमस्कार", "నమస్తే", "నమస్కారం", "ನಮಸ್ಕಾರ",
)

GENERAL_QUESTION_TERMS = (
    "how are you", "what is", "what are", "what can you do", "billion",
    "wasted my time", "thank you", "thanks", "धन्यवाद", "ధన్యవాదాలు", "ಧನ್ಯವಾದ",
)

GROCERY_TERMS = (
    "grocery", "groceries", "milk", "bread", "vegetable", "vegetables",
    "కిరాణా", "పాలు", "రొట్టె", " किराना", "दूध", "रोटी",
)


def detect_category(text: str) -> str | None:
    normalized = re.sub(r"\s+", " ", text.casefold())
    for category, terms in CATEGORY_TERMS.items():
        if any(term.casefold() in normalized for term in terms):
            return category
    return None


def detect_intent(text: str) -> tuple[str, str | None]:
    normalized = re.sub(r"\s+", " ", text.strip().casefold())
    compact = normalized.strip(" .!?")

    if compact == "stop" or any(re.search(rf"\b{re.escape(term)}\b", normalized) for term in CANCEL_TERMS if term.isascii()):
        return "cancel", None
    if any(term in normalized for term in CANCEL_TERMS if not term.isascii()):
        return "cancel", None

    if any(re.search(rf"\b{re.escape(term)}\b", normalized) for term in GREETINGS if term.isascii()):
        if "how are you" in normalized or "doing" in normalized:
            return "general_conversation", None
        return "greeting", None
    if any(term in normalized for term in GREETINGS if not term.isascii()):
        return "greeting", None

    if any(term in normalized for term in GROCERY_TERMS):
        return "grocery_request", None
    if "help" in normalized or "what can you do" in normalized:
        return "help", None
    if any(term in normalized for term in GENERAL_QUESTION_TERMS):
        return "general_conversation", None

    if any(term in normalized for term in ("remind", "reminder", "याद दिल", "గుర్తు చేయి", "ನೆನಪಿಸಿ", "remember")):
        return "reminder", None
    if (re.search(r"\b(bill|payment)\b", normalized)
            or any(term in normalized for term in ("बिल की", "बिल दिखा", "బిల్లు", "ಬಿಲ್"))):
        return "bill_information", None

    category = detect_category(text)
    if category:
        if category == "garbage" and re.search(r"\b(time|waste|wasted)\b", normalized):
            return "general_conversation", None
        return "civic_complaint", category
    if not compact:
        return "unknown", None
    return "unknown", None
