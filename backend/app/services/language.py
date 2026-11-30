import re
from collections import Counter

LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi",
    "kn": "Kannada",
    "te": "Telugu",
    "mixed": "Mixed / multiple scripts",
    "unknown": "Not identified",
}

_SCRIPT_RANGES = {
    "hi": (0x0900, 0x097F),
    "kn": (0x0C80, 0x0CFF),
    "te": (0x0C00, 0x0C7F),
}


def detect_language(text: str, recognition_language: str = "en-IN") -> tuple[str, str]:
    """Identify supported Indic scripts; Latin text uses the recognizer's locale as a hint."""
    counts: Counter[str] = Counter()
    for character in text:
        codepoint = ord(character)
        for language, (start, end) in _SCRIPT_RANGES.items():
            if start <= codepoint <= end:
                counts[language] += 1
                break

    scripts = [language for language, count in counts.items() if count >= 2]
    has_latin_script = len(re.findall(r"[A-Za-z]", text)) >= 2
    if len(scripts) > 1 or (scripts and has_latin_script):
        return "mixed", "script_heuristic"
    if scripts:
        return scripts[0], "script_heuristic"
    if re.search(r"[A-Za-z]", text):
        latin = text.casefold()
        telugu_markers = ("neellu", "avutunnayi", "nenu", "meeru")
        kannada_markers = ("nanna", "mane", "hatra", "neeru", "baruttide")
        hindi_markers = ("mera", "mere", "ghar", "kachra", "mujhe", "pani", "leak", "ho raha")
        scores = {
            "te": sum(marker in latin for marker in telugu_markers),
            "kn": sum(marker in " " + latin + " " for marker in kannada_markers),
            "hi": sum(marker in latin for marker in hindi_markers),
        }
        best = max(scores, key=scores.get)
        if scores[best] >= 2:
            return best, "romanized_heuristic"
        locale = recognition_language.lower().replace("_", "-")
        for code in ("hi", "kn", "te"):
            if locale.startswith(code + "-") or locale == code:
                return code, "recognition_locale_hint"
        if locale.startswith("en-") or locale == "en":
            return "en", "recognition_locale_hint"
    return "unknown", "insufficient_text"


def language_name(code: str) -> str:
    return LANGUAGE_NAMES.get(code, LANGUAGE_NAMES["unknown"])
