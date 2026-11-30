import Link from "next/link";
import { ArrowUpRight, HeartPulse, Landmark, ShieldAlert } from "lucide-react";
import { PageHeading } from "@/components/PageHeading";

const startingPoints = [
  {
    title: "Government services",
    description: "Use the official National Portal of India to find government services and verified department information.",
    url: "https://www.india.gov.in/",
    label: "india.gov.in",
    icon: Landmark,
  },
  {
    title: "Health information",
    description: "For public health updates and Ministry of Health resources, check the official ministry website.",
    url: "https://www.mohfw.gov.in/",
    label: "mohfw.gov.in",
    icon: HeartPulse,
  },
];

export default function AssistancePage() {
  return <div className="mx-auto max-w-5xl">
    <PageHeading eyebrow="Helpful starting points" title="Government & healthcare" description="NAMASTE provides navigation help, not medical, legal, or eligibility decisions." />
    <div className="mb-5 flex gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
      <ShieldAlert className="mt-0.5 shrink-0 text-amber-800" size={20} />
      <p className="text-sm leading-6 text-amber-950"><strong>Important:</strong> Information in this prototype is general and not a verified live benefits database. Confirm current rules, eligibility, and emergency guidance with the responsible official service.</p>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      {startingPoints.map(({ title, description, url, label, icon: Icon }) => <article key={title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-forest"><Icon size={21} /></span>
        <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2><p className="mt-2 text-sm leading-6 text-muted">{description}</p>
        <a href={url} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">{label} <ArrowUpRight size={15} /></a>
      </article>)}
    </div>
    <div className="mt-5 rounded-2xl border border-slate-100 bg-white p-5">
      <h2 className="font-semibold text-ink">What NAMASTE can help with today</h2>
      <p className="mt-2 text-sm leading-6 text-muted">You can browse official starting points above, or use NAMASTE's demo civic complaint and reminder tools. Complaint reports are saved only in the prototype database; they are not forwarded to a public authority.</p>
      <Link href="/assistant" className="mt-4 inline-flex rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark">Ask the voice assistant</Link>
    </div>
  </div>;
}
