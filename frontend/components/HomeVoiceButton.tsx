"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, ArrowRight } from "lucide-react";
import { api } from "@/services/api";
import { languageEvidenceLabel, localeHintForSpeech, speechErrorMessage } from "@/services/speech";

type Result = { transcript: string };
type SpeechResult = ArrayLike<Result> & { isFinal: boolean };
type ResultEvent = { results: ArrayLike<SpeechResult>; resultIndex: number };
type ErrorEvent = { error: string };
interface Recognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: ResultEvent) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
interface RecognitionWindow extends Window {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
}

export function HomeVoiceButton() {
  const router = useRouter();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [recognitionLanguage, setRecognitionLanguage] = useState("auto");
  const recognitionRef = useRef<Recognition | null>(null);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  function startListening() {
    const speechWindow = window as RecognitionWindow;
    const Constructor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Constructor) {
      setError("Speech recognition is not available in this browser. You can still type to NAMASTE.");
      return;
    }
    const recognition = new Constructor();
    recognitionRef.current = recognition;
    const locale = recognitionLanguage === "auto" ? "" : recognitionLanguage;
    recognition.lang = locale;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    let finalTranscript = "";
    let latestTranscript = "";
    let processedResult = false;

    function analyzeTranscript(rawText: string) {
      const text = rawText.trim();
      if (!text) return;
      setTranscript(text);
      setBusy(true);
      setError("");
      void api.analyze(text, localeHintForSpeech(locale)).then((result) => {
        setLanguage(languageEvidenceLabel(result));
      }).catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : "The transcript could not be analyzed.");
      }).finally(() => setBusy(false));
    }

    recognition.onresult = (event) => {
      let interimTranscript = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const text = result?.[0]?.transcript ?? "";
        if (result?.isFinal) finalTranscript += text;
        else interimTranscript += text;
      }
      latestTranscript = `${finalTranscript}${interimTranscript}`.trim();
      setTranscript(latestTranscript);
      if (!processedResult && finalTranscript.trim()) {
        processedResult = true;
        analyzeTranscript(finalTranscript);
      }
    };
    recognition.onerror = (event) => {
      setListening(false);
      const message = speechErrorMessage(event.error);
      if (message) setError(message);
    };
    recognition.onend = () => {
      setListening(false);
      if (processedResult) return;
      const accepted = (finalTranscript || latestTranscript).trim();
      if (accepted) analyzeTranscript(accepted);
      else setError((currentError) => currentError || speechErrorMessage("no-speech"));
    };
    setTranscript("");
    setLanguage("");
    setError("");
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
      setError("The microphone could not start. Check browser permission and try again.");
    }
  }

  function continueToAssistant() {
    if (!transcript || busy) return;
    window.sessionStorage.setItem("namaste-initial-transcript", transcript);
    router.push("/assistant");
  }

  return <div className="flex flex-col items-center">
    <label className="mb-4 text-left text-xs font-medium text-muted">
      Speech input language
      <select value={recognitionLanguage} onChange={(event) => setRecognitionLanguage(event.target.value)} disabled={listening} className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-ink outline-none focus:border-forest disabled:opacity-60">
        <option value="auto">Browser default · detect transcript script</option>
        <option value="en-IN">English (India)</option>
        <option value="hi-IN">Hindi</option>
        <option value="kn-IN">Kannada</option>
        <option value="te-IN">Telugu</option>
      </select>
    </label>
    <button type="button" aria-label={listening ? "Stop listening" : "Start speaking to NAMASTE"} onClick={listening ? () => recognitionRef.current?.stop() : startListening} className={`group flex h-28 w-28 items-center justify-center rounded-full text-white shadow-lg shadow-emerald-900/10 transition hover:scale-[1.03] focus:outline-none focus:ring-4 focus:ring-emerald-100 ${listening ? "cursor-wait bg-rose-600" : "bg-forest hover:bg-forest-dark"}`}>
      {listening ? <MicOff size={42} strokeWidth={1.7} /> : <Mic size={44} strokeWidth={1.7} />}
    </button>
    <p aria-live="polite" className="mt-4 text-center text-sm font-semibold text-ink">{listening ? "Listening… speak now" : transcript ? "Transcript ready" : "Tap to start speaking"}</p>
    <p className="mt-1 text-center text-xs leading-5 text-muted">Speech locales vary by browser and device.</p>
    {transcript && <div className="mt-3 w-full rounded-xl bg-white p-3 text-center">
      <p className="text-sm text-ink">“{transcript}”</p>
      {language && <p className="mt-1 text-xs font-medium text-forest">{language}</p>}
      {error && <p role="alert" className="mt-2 text-xs text-rose-700">{error}</p>}
      <button type="button" disabled={busy || !language} onClick={continueToAssistant} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-forest px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy ? "Checking…" : "Continue to assistant"} <ArrowRight size={14} /></button>
    </div>}
    {!transcript && error && <p role="alert" className="mt-2 max-w-xs text-center text-xs leading-5 text-rose-700">{error}</p>}
    <p className="mt-4 max-w-xs text-center text-[10px] leading-4 text-muted">“Browser default” uses your browser or page language; it is not universal audio-language detection. Select a language if the transcript is inaccurate.</p>
  </div>;
}
