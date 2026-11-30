import { PageHeading } from "@/components/PageHeading";
import { VoiceAssistant } from "@/components/VoiceAssistant";

export default function AssistantPage() {
  return <div className="mx-auto max-w-6xl">
    <PageHeading eyebrow="Voice assistant" title="How can we help?" description="Describe what you need. NAMASTE will ask a follow-up when it needs more information." />
    <VoiceAssistant />
    <p className="mt-5 text-xs leading-5 text-muted">NAMASTE identifies Hindi, Kannada, and Telugu when their scripts appear in the transcript. English is only a browser-language hint, not speech-language detection. For the best transcript, select the language you will speak. Romanized Indic speech and other languages cannot be reliably identified offline.</p>
  </div>;
}
