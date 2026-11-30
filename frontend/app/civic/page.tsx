import Link from "next/link";
import { ArrowRight, Construction, Droplets, Lightbulb, Recycle } from "lucide-react";
import { PageHeading } from "@/components/PageHeading";

const issues = [
  { id: "garbage", title: "Garbage collection", text: "Report overflowing bins or uncollected waste.", icon: Recycle, example: "Garbage accumulating near my bus stop." },
  { id: "pothole", title: "Pothole or road damage", text: "Flag a pothole or damaged road surface.", icon: Construction, example: "There is a pothole on my street." },
  { id: "streetlight", title: "Streetlight", text: "Report a streetlight that is not working.", icon: Lightbulb, example: "The streetlight outside our lane is broken." },
  { id: "water_leakage", title: "Water leakage", text: "Report a visible leak or burst public pipe.", icon: Droplets, example: "Water is leaking from a pipe near the park." },
];

export default function CivicPage() {
  return <div className="mx-auto max-w-6xl">
    <PageHeading eyebrow="Local community" title="Civic services" description="Choose an issue to start a guided report. Your report stays in this demo and is not sent to your local authority." />
    <div className="grid gap-4 sm:grid-cols-2">
      {issues.map(({ id, title, text, icon: Icon, example }) => <article key={id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft sm:p-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-forest"><Icon size={21} /></span>
        <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2><p className="mt-1 text-sm leading-6 text-muted">{text}</p>
        <p className="mt-4 rounded-xl bg-canvas px-3 py-2.5 text-xs italic leading-5 text-slate-600">“{example}”</p>
        <Link href={`/complaint?category=${id}`} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark">Report this issue <ArrowRight size={15} /></Link>
      </article>)}
    </div>
    <div className="mt-6 rounded-2xl border border-amber-100 bg-amber-50/70 p-4 text-sm leading-6 text-muted"><strong className="text-ink">Prototype notice:</strong> NAMASTE records the details locally for demonstration and creates a tracking code. It does not notify a civic agency or guarantee action.</div>
  </div>;
}
