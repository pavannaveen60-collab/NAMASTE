import Link from "next/link";
import {
  ArrowRight, Droplets, Lightbulb, MapPin, Mic, Recycle, ShieldCheck, Sparkles,
} from "lucide-react";
import { HomeVoiceButton } from "@/components/HomeVoiceButton";

const services = [
  { title: "Civic services", text: "Report a local issue with a few simple steps.", icon: Recycle, href: "/civic", tint: "bg-emerald-50 text-forest" },
  { title: "Bills & payments", text: "View sample electricity and water bills.", icon: Droplets, href: "/bills", tint: "bg-orange-50 text-orange-700" },
  { title: "Reminders", text: "Keep track of important everyday tasks.", icon: Sparkles, href: "/reminders", tint: "bg-blue-50 text-blue-700" },
  { title: "Public assistance", text: "Find starting points for health and public services.", icon: ShieldCheck, href: "/assistance", tint: "bg-violet-50 text-violet-700" },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl">
      <section className="relative overflow-hidden rounded-[28px] bg-white shadow-soft">
        <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-forest via-emerald-500 to-saffron" />
        <div className="grid items-center gap-8 px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1.25fr_.75fr] lg:px-14 lg:py-14">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-forest"><span className="h-2 w-2 rounded-full bg-saffron" /> EVERYDAY ACCESS FOR ALL</p>
            <h1 className="max-w-2xl text-[38px] font-semibold leading-[1.13] tracking-tight text-ink sm:text-5xl">Everyday services,<br /><span className="text-forest">made easier to access.</span></h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">Tell NAMASTE what you need in your own words. Get a clear next step without complicated forms.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/assistant" className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-dark"><Mic size={18} /> Start speaking <ArrowRight size={16} /></Link>
              <Link href="/civic" className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-ink transition hover:border-forest hover:text-forest">Explore services</Link>
            </div>
            <p className="mt-4 text-xs text-muted">No account or AI API key needed. Microphone support depends on your browser.</p>
          </div>
          <div className="relative mx-auto w-full max-w-[330px]">
            <div className="rounded-[26px] border border-slate-100 bg-canvas p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">How can I help?</span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-forest">VOICE FIRST</span>
              </div>
              <div className="my-7"><HomeVoiceButton /></div>
            </div>
            <span className="absolute -left-4 top-12 hidden rounded-xl border border-slate-100 bg-white p-3 shadow-soft sm:block"><MapPin size={19} className="text-saffron" /></span>
            <span className="absolute -right-4 bottom-12 hidden rounded-xl border border-slate-100 bg-white p-3 shadow-soft sm:block"><Lightbulb size={19} className="text-forest" /></span>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-end justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-[.15em] text-forest">Simple help, all in one place</p><h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Explore services</h2></div>
          <Link href="/civic" className="hidden items-center gap-1 text-sm font-semibold text-forest sm:flex">View all <ArrowRight size={16} /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ title, text, icon: Icon, href, tint }) => <Link key={title} href={href} className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-emerald-100">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tint}`}><Icon size={21} strokeWidth={1.8} /></span>
            <h3 className="mt-4 font-semibold text-ink">{title}</h3>
            <p className="mt-1 text-sm leading-5 text-muted">{text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest">Open service <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
          </Link>)}
        </div>
      </section>
      <section className="mt-8 grid gap-4 rounded-2xl border border-slate-100 bg-white p-5 sm:grid-cols-3 sm:p-6">
        <div className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-forest"><Mic size={17} /></span><div><h3 className="text-sm font-semibold text-ink">Speak naturally</h3><p className="mt-1 text-xs leading-5 text-muted">Voice and typing both work where speech recognition is unavailable.</p></div></div>
        <div className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-saffron"><MapPin size={17} /></span><div><h3 className="text-sm font-semibold text-ink">Review before submit</h3><p className="mt-1 text-xs leading-5 text-muted">You can edit or cancel a complaint before it is saved.</p></div></div>
        <div className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600"><ShieldCheck size={17} /></span><div><h3 className="text-sm font-semibold text-ink">Clear about demos</h3><p className="mt-1 text-xs leading-5 text-muted">Sample bills and civic reports are not connected to real authorities.</p></div></div>
      </section>
    </div>
  );
}
