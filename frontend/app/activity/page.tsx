"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, MapPin, Timer } from "lucide-react";
import { PageHeading } from "@/components/PageHeading";
import { api, Complaint, Reminder } from "@/services/api";

const categoryLabels: Record<string, string> = {
  garbage: "Garbage collection",
  pothole: "Pothole / road damage",
  streetlight: "Streetlight",
  water_leakage: "Water leakage",
  other: "Other civic issue",
};

export default function ActivityPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [savedComplaints, savedReminders] = await Promise.all([api.complaints(), api.reminders()]);
      setComplaints(savedComplaints);
      setReminders(savedReminders);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load your activity.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return <div className="mx-auto max-w-6xl">
    <PageHeading eyebrow="Your saved items" title="My activity" description="Review complaint reports and reminders saved in this NAMASTE demo." />
    {error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
    {loading ? <p className="text-sm text-muted">Loading activity…</p> : <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-soft sm:p-7">
        <div className="flex items-center gap-2"><Activity size={19} className="text-forest" /><h2 className="text-lg font-semibold text-ink">Complaint history</h2><span className="ml-auto rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-muted">{complaints.length}</span></div>
        {complaints.length === 0 ? <p className="mt-6 rounded-xl bg-canvas p-5 text-sm text-muted">No complaints have been saved yet.</p> : <ul className="mt-5 divide-y divide-slate-100">
          {complaints.map((item) => <li key={item.id} className="py-4">
            <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-ink">{categoryLabels[item.category] ?? item.category}</p><p className="mt-1 text-xs text-muted">{new Date(item.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-bold text-forest">{item.tracking_id}</span></div>
            <p className="mt-2 text-sm leading-5 text-slate-600">{item.description}</p><p className="mt-2 flex items-center gap-1 text-xs text-muted"><MapPin size={13} />{item.location}</p>
          </li>)}
        </ul>}
      </section>
      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-soft sm:p-7">
        <div className="flex items-center gap-2"><Timer size={19} className="text-saffron" /><h2 className="text-lg font-semibold text-ink">Reminder history</h2><span className="ml-auto rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-muted">{reminders.length}</span></div>
        {reminders.length === 0 ? <p className="mt-6 rounded-xl bg-canvas p-5 text-sm text-muted">No reminders have been saved yet.</p> : <ul className="mt-5 divide-y divide-slate-100">
          {reminders.map((item) => <li key={item.id} className="flex items-start justify-between gap-4 py-4"><div><p className="text-sm font-semibold text-ink">{item.title}</p><p className="mt-1 text-xs text-muted">{new Date(item.due_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div><span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-semibold text-orange-800">{new Date(item.due_at) < new Date() ? "Past due" : "Upcoming"}</span></li>)}
        </ul>}
      </section>
    </div>}
    <p className="mt-5 text-xs text-muted">Activity is stored by this demo server and is not tied to an account or government system.</p>
  </div>;
}
