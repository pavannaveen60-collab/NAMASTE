"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Check, CircleStop, LoaderCircle, Mic, RotateCcw, Send, Volume2, X } from "lucide-react";
import { api, ComplaintCategory, LanguageCode, VoiceAnalysis } from "@/services/api";
import { languageEvidenceLabel, localeHintForSpeech, speechErrorMessage } from "@/services/speech";

type Stage = "idle" | "location" | "review" | "saving" | "complete";
type RecognitionResult = { transcript: string; confidence: number };
type RecognitionEvent = {
  results: ArrayLike<ArrayLike<RecognitionResult> & { isFinal: boolean }>;
  resultIndex: number;
};
type RecognitionErrorEvent = { error: string; message?: string };
interface BrowserRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
interface BrowserRecognitionConstructor {
  new(): BrowserRecognition;
}
type SpeechWindow = Window & {
  SpeechRecognition?: BrowserRecognitionConstructor;
  webkitSpeechRecognition?: BrowserRecognitionConstructor;
};

const locales: Record<string, string> = {
  en: "en-IN",
  hi: "hi-IN",
  kn: "kn-IN",
  te: "te-IN",
};
const categoryNames: Record<ComplaintCategory, string> = {
  garbage: "Garbage collection",
  pothole: "Pothole / road damage",
  streetlight: "Streetlight",
  water_leakage: "Water leakage",
  other: "Other civic issue",
};
const copy: Record<string, {
  askLocation: string; review: string; success: (id: string) => string; cancel: string; retry: string;
  greeting: string; thankYou: string; help: string; grocery: string; reminder: string; unknown: string; general: string;
  bill: string;
}> = {
  en: {
    askLocation: "I can help report that. Where exactly is the issue? Please mention a nearby landmark or area.",
    review: "Please review this complaint. Say “confirm” to submit or “change” to edit it.",
    success: (id) => `Your complaint has been recorded. Your tracking ID is ${id}.`,
    cancel: "I’ve cancelled this complaint. Nothing was submitted.",
    retry: "I couldn’t understand that. Please try again or type your answer.",
    greeting: "Hello! How can I help you today?",
    thankYou: "You’re welcome.",
    help: "I can help with civic complaints, sample bill information, and reminders. What would you like to do?",
    grocery: "I can help discuss grocery needs. Which items would you like?",
    reminder: "You can create and manage reminders in the Reminders section.",
    unknown: "I’m not sure I understood. Could you describe what you need in a little more detail?",
    general: "I’m doing well, thank you. How can I help you?",
    bill: "I can show sample electricity and water bills in Bills & payments. Those records are simulated.",
  },
  hi: {
    askLocation: "मैं इसकी शिकायत दर्ज करने में मदद कर सकता हूँ। समस्या ठीक कहाँ है? कृपया पास का कोई स्थान या इलाका बताएं।",
    review: "कृपया शिकायत की जाँच करें। भेजने के लिए “पुष्टि” कहें, या बदलाव के लिए “बदलें” कहें।",
    success: (id) => `आपकी शिकायत दर्ज हो गई है। आपकी ट्रैकिंग आईडी ${id} है।`,
    cancel: "शिकायत रद्द कर दी गई है। कुछ भी जमा नहीं किया गया।",
    retry: "मैं समझ नहीं पाया। कृपया फिर से बोलें या अपना जवाब लिखें।",
    greeting: "नमस्ते! आज मैं आपकी कैसे मदद कर सकता हूँ?",
    thankYou: "आपका स्वागत है।",
    help: "मैं नागरिक शिकायतों, नमूना बिल और याद दिलाने में मदद कर सकता हूँ। आप क्या करना चाहेंगे?",
    grocery: "मैं किराने की जरूरतों में मदद कर सकता हूँ। आपको कौन-सी चीज़ें चाहिए?",
    reminder: "रिमाइंडर अनुभाग में आप याद दिलाने वाले काम बना और प्रबंधित कर सकते हैं।",
    unknown: "मैं ठीक से समझ नहीं पाया। कृपया थोड़ा विस्तार से बताएं कि आपको क्या चाहिए?",
    general: "मैं ठीक हूँ, धन्यवाद। मैं आपकी कैसे मदद कर सकता हूँ?",
    bill: "मैं बिल और भुगतान अनुभाग में नमूना बिजली और पानी के बिल दिखा सकता हूँ। ये रिकॉर्ड केवल उदाहरण हैं।",
  },
  kn: {
    askLocation: "ಈ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಸಮಸ್ಯೆ ನಿಖರವಾಗಿ ಎಲ್ಲಿದೆ? ಹತ್ತಿರದ ಸ್ಥಳ ಅಥವಾ ಪ್ರದೇಶವನ್ನು ತಿಳಿಸಿ.",
    review: "ದೂರು ಪರಿಶೀಲಿಸಿ. ಸಲ್ಲಿಸಲು “ದೃಢೀಕರಿಸಿ” ಅಥವಾ ಬದಲಾಯಿಸಲು “ಬದಲಾಯಿಸಿ” ಎಂದು ಹೇಳಿ.",
    success: (id) => `ನಿಮ್ಮ ದೂರನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಟ್ರ್ಯಾಕಿಂಗ್ ಐಡಿ ${id}.`,
    cancel: "ದೂರನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ. ಏನನ್ನೂ ಸಲ್ಲಿಸಿಲ್ಲ.",
    retry: "ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳಿ ಅಥವಾ ಉತ್ತರವನ್ನು ಟೈಪ್ ಮಾಡಿ.",
    greeting: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮಗೆ ಇಂದು ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
    thankYou: "ಸ್ವಾಗತ.",
    help: "ನಾಗರಿಕ ದೂರು, ಮಾದರಿ ಬಿಲ್ ಮಾಹಿತಿ ಮತ್ತು ಜ್ಞಾಪನೆಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಹುದು. ಏನು ಬೇಕು?",
    grocery: "ಕಿರಾಣಿ ಅವಶ್ಯಕತೆಗಳನ್ನು ಚರ್ಚಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಯಾವ ವಸ್ತುಗಳು ಬೇಕು?",
    reminder: "Reminders ವಿಭಾಗದಲ್ಲಿ ಜ್ಞಾಪನೆಗಳನ್ನು ರಚಿಸಿ ಮತ್ತು ನಿರ್ವಹಿಸಬಹುದು.",
    unknown: "ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ನಿಮಗೆ ಏನು ಬೇಕು ಎಂದು 조금 ವಿವರವಾಗಿ ಹೇಳಿ.",
    general: "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಧನ್ಯವಾದಗಳು. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
    bill: "Bills & payments ವಿಭಾಗದಲ್ಲಿ ಮಾದರಿ ವಿದ್ಯುತ್ ಮತ್ತು ನೀರಿನ ಬಿಲ್ಗಳನ್ನು ತೋರಿಸಬಹುದು. ಇವುಗಳೇ ಮಾದರಿ ದಾಖಲೆಗಳು.",
  },
  te: {
    askLocation: "ఈ సమస్యను నివేదించడంలో సహాయం చేస్తాను. సమస్య ఖచ్చితంగా ఎక్కడ ఉంది? దగ్గరలోని ప్రదేశం లేదా ప్రాంతం చెప్పండి.",
    review: "దయచేసి ఫిర్యాదును సమీక్షించండి. పంపడానికి “నిర్ధారించు” లేదా మార్చడానికి “మార్చు” అని చెప్పండి.",
    success: (id) => `మీ ఫిర్యాదు నమోదు చేయబడింది. మీ ట్రాకింగ్ ఐడి ${id}.`,
    cancel: "ఫిర్యాదు రద్దు చేయబడింది. ఏదీ సమర్పించలేదు.",
    retry: "అర్థం కాలేదు. మళ్లీ చెప్పండి లేదా సమాధానాన్ని టైప్ చేయండి.",
    greeting: "నమస్తే! నేను ఈరోజు మీకు ఎలా సహాయం చేయగలను?",
    thankYou: "స్వాగతం.",
    help: "సివిక్ ఫిర్యాదులు, నమూనా బిల్లులు మరియు రిమైండర్లలో సహాయం చేయగలను. మీరు ఏమి చేయాలనుకుంటున్నారు?",
    grocery: "కిరాణా అవసరాల గురించి సహాయం చేయగలను. మీకు ఏవి కావాలి?",
    reminder: "Reminders విభాగంలో రిమైండర్లను సృష్టించి నిర్వహించవచ్చు.",
    unknown: "నాకు అర్థం కాలేదు. మీకు ఏమి కావాలో थोड़ा వివరంగా చెప్పండి.",
    general: "నేను బాగున్నాను, ధన్యవాదాలు. నేను మీకు ఎలా సహాయం చేయగలను?",
    bill: "Bills & payments విభాగంలో నమూనా విద్యుత్ మరియు నీటి బిల్లులు చూపించగలను. ఇవి నకిలీ ఉదాహరణలు.",
  },
};

function responseLanguage(code: LanguageCode): string {
  return locales[code] ?? "en-IN";
}

function getCopy(code: LanguageCode) {
  return copy[code] ?? copy.en;
}

function isCancellation(text: string) {
  return /\b(cancel|never\s+mind|nevermind)\b|^\s*stop[.!]?\s*$|^\s*(ಬೇಡ|రద్దు|వద్దు|रद्द)[.!]?\s*$/i.test(text);
}

function isConfirmation(text: string) {
  return /\b(yes|confirm|submit|correct|ಹೌದು|ದೃಢೀಕರಿಸಿ|అవును|నిర్ధారించు|हाँ|पुष्टि)\b/i.test(text);
}

function isCorrection(text: string) {
  return /\b(no|change|edit|correct|ಬದಲಾಯಿಸಿ|కాదు|మార్చు|नहीं|बदलें)\b/i.test(text);
}

export function VoiceAssistant({ dedicated = false, initialCategory = "garbage" }: {
  dedicated?: boolean;
  initialCategory?: ComplaintCategory;
}) {
  const [stage, setStage] = useState<Stage>("idle");
  const [category, setCategory] = useState<ComplaintCategory>(initialCategory);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [recognitionLanguage, setRecognitionLanguage] = useState("auto");
  const [analysis, setAnalysis] = useState<VoiceAnalysis | null>(null);
  const [transcript, setTranscript] = useState("");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([]);
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [speechPermission, setSpeechPermission] = useState<PermissionState | "unknown">("unknown");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const recognitionRef = useRef<BrowserRecognition | null>(null);
  const locale = recognitionLanguage === "auto" ? "" : recognitionLanguage;
  const t = getCopy(language);

  const speak = useCallback((text: string, code = language) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const targetLocale = responseLanguage(code);
    const availableVoices = window.speechSynthesis.getVoices();
    const matchingVoice = availableVoices.find((voice) => voice.lang.toLowerCase().replace("_", "-") === targetLocale)
      ?? availableVoices.find((voice) => voice.lang.toLowerCase().replace("_", "-").startsWith(targetLocale.slice(0, 2)));
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLocale;
    if (matchingVoice) utterance.voice = matchingVoice;
    window.speechSynthesis.speak(utterance);
  }, [language]);

  const addMessage = useCallback((role: "user" | "assistant", text: string, shouldSpeak = false, code = language) => {
    setMessages((current) => [...current, { role, text }]);
    if (shouldSpeak) speak(text, code);
  }, [language, speak]);

  const reset = useCallback((notice?: string) => {
    setStage("idle");
    setCategory("garbage");
    setDescription("");
    setLocation("");
    setAnalysis(null);
    setTrackingId("");
    setError("");
    if (notice) addMessage("assistant", notice, true);
  }, [addMessage]);

  const saveComplaint = useCallback(async () => {
    setBusy(true);
    setStage("saving");
    setError("");
    try {
      const saved = await api.createComplaint({ category, description, location, language });
      setTrackingId(saved.tracking_id);
      setStage("complete");
      const confirmation = getCopy(language).success(saved.tracking_id);
      addMessage("assistant", confirmation, true);
    } catch (reason) {
      setStage("review");
      setError(reason instanceof Error ? reason.message : "The complaint could not be saved.");
    } finally {
      setBusy(false);
    }
  }, [addMessage, category, description, language, location]);

  const processText = useCallback(async (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;
    setTranscript(text);
    addMessage("user", text);
    setDraft("");
    setError("");
    if (isCancellation(text)) {
      reset(getCopy(language).cancel);
      return;
    }
    if (stage === "location") {
      setLocation(text);
      setStage("review");
      const summary = `${getCopy(language).review}\n\n${categoryNames[category]}: ${description}\nLocation: ${text}`;
      addMessage("assistant", summary, true);
      return;
    }
    if (stage === "review") {
      if (isConfirmation(text)) {
        await saveComplaint();
      } else if (isCorrection(text)) {
        setStage("location");
        addMessage("assistant", "You can edit the category, description, or location below, then review and confirm again.", true);
      } else {
        addMessage("assistant", getCopy(language).retry, true);
      }
      return;
    }
    if (stage === "complete") {
      addMessage("assistant", "This complaint is already saved. Start a new report if you have another issue.");
      return;
    }
    try {
      setBusy(true);
      const result = await api.analyze(text, localeHintForSpeech(locale));
      setAnalysis(result);
      const resolvedLanguage: LanguageCode =
        result.language === "mixed" || result.language === "unknown"
          ? ((recognitionLanguage !== "auto"
              ? recognitionLanguage.slice(0, 2)
              : localeHintForSpeech(locale).slice(0, 2)) as LanguageCode)
          : result.language;
      setLanguage(resolvedLanguage);
      if (result.intent === "cancel") {
        reset(getCopy(resolvedLanguage).cancel);
      } else if (result.category) {
        setCategory(result.category);
        setDescription(text);
        setStage("location");
        const prompt = getCopy(resolvedLanguage).askLocation;
        addMessage("assistant", prompt, true, resolvedLanguage);
      } else {
        const responseCopy = getCopy(resolvedLanguage);
        const reply =
          result.intent === "greeting" ? responseCopy.greeting
          : result.intent === "general_conversation" ? (/thank|thanks|धन्यवाद|ధన్యవాదాలు|ಧನ್ಯವಾದ/i.test(text) ? responseCopy.thankYou : responseCopy.general)
          : result.intent === "grocery_request" ? responseCopy.grocery
          : result.intent === "help" ? responseCopy.help
          : result.intent === "bill_information" ? responseCopy.bill
          : result.intent === "reminder" ? responseCopy.reminder
          : responseCopy.unknown;
        addMessage("assistant", reply, true, resolvedLanguage);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The voice request could not be analyzed.");
    } finally {
      setBusy(false);
    }
  }, [addMessage, category, description, language, locale, reset, saveComplaint, stage, recognitionLanguage]);

  useEffect(() => {
    const speechWindow = window as SpeechWindow;
    setSupported(Boolean(speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition));
    if (navigator.permissions?.query) {
      void navigator.permissions.query({ name: "microphone" as PermissionName })
        .then((permission) => {
          setSpeechPermission(permission.state);
          permission.onchange = () => setSpeechPermission(permission.state);
        })
        .catch(() => setSpeechPermission("unknown"));
    }
    return () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    const initialTranscript = window.sessionStorage.getItem("namaste-initial-transcript");
    if (initialTranscript) {
      window.sessionStorage.removeItem("namaste-initial-transcript");
      void processText(initialTranscript);
    }
  }, [processText]);

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setSupported(false);
      setError("Speech recognition is not available in this browser. You can still type your message below.");
      return;
    }
    const recognition = new Recognition();
    recognition.lang = locale;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    let finalTranscript = "";
    let latestTranscript = "";
    let processedResult = false;
    setTranscript("");
    recognition.onresult = (event) => {
      let interimTranscript = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const recognizedText = result?.[0]?.transcript ?? "";
        if (result?.isFinal) finalTranscript += recognizedText;
        else interimTranscript += recognizedText;
      }
      latestTranscript = `${finalTranscript}${interimTranscript}`.trim();
      setTranscript(latestTranscript);
      if (!processedResult && finalTranscript.trim()) {
        const accepted = finalTranscript.trim();
        processedResult = true;
        void processText(accepted);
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
      if (accepted) void processText(accepted);
      else setError((currentError) => currentError || speechErrorMessage("no-speech"));
    };
    recognitionRef.current = recognition;
    setError("");
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
      setError("The microphone could not start. Check browser permission or type your message instead.");
    }
  };

  const submitDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void processText(draft);
  };

  const title = dedicated ? "Register a civic complaint" : "Talk to NAMASTE";
  const reviewText = `${getCopy(language).review}\n\n${categoryNames[category]}: ${description}\nLocation: ${location}`;

  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(290px,.85fr)]">
      <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-soft">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-xl font-semibold text-ink">{title}</h2>
              <p className="mt-1 text-sm text-muted">Speak naturally, or type if that is easier.</p>
            </div>
            <label className="text-xs font-medium text-muted">
              Speech input language
              <select value={recognitionLanguage} onChange={(event) => setRecognitionLanguage(event.target.value)} className="mt-1 block rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-ink outline-none focus:border-forest">
                <option value="auto">Browser default · detect transcript script</option>
                <option value="en-IN">English (India)</option>
                <option value="hi-IN">Hindi</option>
                <option value="kn-IN">Kannada</option>
                <option value="te-IN">Telugu</option>
              </select>
            </label>
          </div>
        </div>
        <div className="px-5 py-5 sm:px-7">
          <div className="flex flex-col items-center rounded-2xl bg-canvas px-4 py-6 text-center">
            <button type="button" onClick={toggleListening} aria-label={listening ? "Stop listening" : "Start listening"} className={`flex h-[92px] w-[92px] items-center justify-center rounded-full text-white shadow-lg transition focus:outline-none focus:ring-4 focus:ring-emerald-100 ${listening ? "bg-rose-600" : "bg-forest hover:bg-forest-dark"}`}>
              {listening ? <CircleStop size={38} /> : <Mic size={38} />}
            </button>
            <p className="mt-4 text-sm font-semibold text-ink">{listening ? "Listening… speak now" : "Tap to speak"}</p>
            <p className="mt-1 max-w-md text-xs leading-5 text-muted">
              {supported ? "Browser speech recognition may use an online service. Select the language you will speak; browsers do not reliably auto-detect all Indian languages." : "Speech recognition is unavailable here. Typing remains available."}
            </p>
            {speechPermission === "denied" && <p role="status" className="mt-3 max-w-md rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">Microphone permission is blocked for this site. In Chrome, open the site controls beside the address, allow Microphone, then reload this page.</p>}
            {!supported && <p role="status" className="mt-3 max-w-md rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">This browser does not expose Speech Recognition. Use Chrome with microphone permission or type your request below.</p>}
            {analysis && <span className="mt-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-forest">{languageEvidenceLabel(analysis)}</span>}
          </div>
          {transcript && <div className="mt-4 rounded-xl border border-slate-100 p-3"><p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Latest transcription</p><p className="mt-1 text-sm text-ink">{transcript}</p></div>}
          {messages.length > 0 && <div className="mt-5 max-h-64 space-y-3 overflow-y-auto pr-1" aria-live="polite">
            {messages.map((message, index) => <div key={`${index}-${message.role}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[90%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "bg-forest text-white" : "bg-slate-100 text-ink"}`}>
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider opacity-65">{message.role === "user" ? "You" : "NAMASTE"}</span>
                {message.text}
              </div>
            </div>)}
          </div>}
          <form onSubmit={submitDraft} className="mt-5 flex gap-2">
            <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={stage === "location" ? "Type the location or nearby landmark…" : stage === "review" ? "Type confirm, change, or cancel…" : "Tell me what you need…"} className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-forest focus:ring-2 focus:ring-emerald-50" aria-label="Message NAMASTE" />
            <button type="submit" disabled={!draft.trim() || busy} aria-label="Send message" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest text-white disabled:cursor-not-allowed disabled:opacity-40"><Send size={18} /></button>
          </form>
          {!supported && <p className="mt-2 text-xs text-muted">Use the text box above; no voice service key or account is required.</p>}
          {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        </div>
      </div>
      <aside className="space-y-4">
        {stage === "location" || stage === "review" || stage === "saving" ? (
          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-soft sm:p-6">
            <h3 className="font-semibold text-ink">Complaint details</h3>
            <p className="mb-4 mt-1 text-xs leading-5 text-muted">Nothing is submitted until you confirm below.</p>
            <label className="mb-3 block text-xs font-semibold text-muted">Issue type
              <select value={category} onChange={(event) => setCategory(event.target.value as ComplaintCategory)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-ink">
                {Object.entries(categoryNames).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
              </select>
            </label>
            <label className="mb-3 block text-xs font-semibold text-muted">What happened?
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} maxLength={1000} className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal text-ink outline-none focus:border-forest" />
            </label>
            <label className="block text-xs font-semibold text-muted">Location
              <input value={location} onChange={(event) => setLocation(event.target.value)} maxLength={240} placeholder="Area, landmark, or street" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal text-ink outline-none focus:border-forest" />
            </label>
            {stage === "review" && <div className="mt-4 flex gap-2">
              <button onClick={() => addMessage("assistant", reviewText, true)} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-ink hover:bg-slate-50"><Volume2 size={16} /> Read back</button>
              <button onClick={() => setStage("location")} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-ink hover:bg-slate-50"><RotateCcw size={16} /> Edit</button>
            </div>}
            <div className="mt-3 flex gap-2">
              <button onClick={() => reset(getCopy(language).cancel)} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-600"><X size={16} /> Cancel</button>
              {stage === "review" ? <button onClick={() => void saveComplaint()} disabled={busy || description.trim().length < 8 || location.trim().length < 3} className="flex flex-[1.4] items-center justify-center gap-2 rounded-xl bg-forest px-3 py-3 text-sm font-semibold text-white disabled:opacity-40">{busy ? <LoaderCircle className="animate-spin" size={16} /> : <Check size={16} />} Confirm & submit</button> : <button onClick={() => {
                if (description.trim().length < 8 || location.trim().length < 3) setError("Add a description and a location (at least 3 characters) before reviewing.");
                else {
                  setStage("review");
                  addMessage("assistant", `${getCopy(language).review}\n\n${categoryNames[category]}: ${description}\nLocation: ${location}`, true);
                }
              }} className="flex flex-[1.4] items-center justify-center gap-2 rounded-xl bg-forest px-3 py-3 text-sm font-semibold text-white">Review details</button>}
            </div>
          </div>
        ) : null}
        {stage === "complete" && <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white"><Check size={21} /></div>
          <h3 className="mt-3 text-lg font-semibold text-ink">Complaint recorded</h3>
          <p className="mt-1 text-sm leading-6 text-muted">Your report has been saved on this demo service. Keep this tracking ID:</p>
          <p className="mt-3 rounded-xl bg-white px-4 py-3 font-mono text-lg font-bold tracking-wider text-forest">{trackingId}</p>
          <button onClick={() => reset()} className="mt-4 text-sm font-semibold text-forest underline underline-offset-4">Report another issue</button>
        </div>}
        <div className="rounded-3xl border border-amber-100 bg-amber-50/70 p-5">
          <p className="text-sm font-semibold text-ink">Your confirmation comes first</p>
          <p className="mt-1 text-xs leading-5 text-muted">NAMASTE only saves after you confirm. You can cancel at any point. This prototype does not forward complaints to a municipal authority.</p>
        </div>
      </aside>
    </section>
  );
}
