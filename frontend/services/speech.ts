import type { VoiceAnalysis } from "@/services/api";

export function speechErrorMessage(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone or speech access is blocked. Allow microphone access for this site in Chrome’s address-bar settings, then try again.";
    case "audio-capture":
      return "No usable microphone was found. Connect or enable a microphone, then try again.";
    case "network":
      return "The browser speech service could not be reached. Check your internet connection, or choose another speech input method.";
    case "language-not-supported":
      return "This browser does not support the selected recognition language. Choose another language or type your message.";
    case "no-speech":
      return "No speech was detected. Check your microphone, speak after the listening indicator appears, and try again.";
    case "aborted":
      return "";
    default:
      return `Speech recognition failed (${code}). Check microphone permission or type your message instead.`;
  }
}

export function languageEvidenceLabel(analysis: VoiceAnalysis): string {
  if (analysis.language_source === "script_heuristic") {
    return `Transcript script: ${analysis.language_name}`;
  }
  if (analysis.language_source === "recognition_locale_hint") {
    return `Browser locale hint: ${analysis.language_name} (not detected from speech)`;
  }
  return "Language not identified from this transcript";
}

export function localeHintForSpeech(selectedLocale: string): string {
  if (selectedLocale) return selectedLocale;
  if (typeof document !== "undefined" && document.documentElement.lang) return document.documentElement.lang;
  return typeof navigator === "undefined" ? "en-IN" : navigator.language || "en-IN";
}
