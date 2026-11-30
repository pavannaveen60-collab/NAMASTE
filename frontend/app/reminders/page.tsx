"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Bell, CalendarClock, Trash2 } from "lucide-react";
import { PageHeading } from "@/components/PageHeading";
import { api, Reminder } from "@/services/api";

function localDateTimeValue() {
  const date = new Date(Date.now() + 60 * 60 * 1000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function RemindersPage() {
  const [items, setItems] = useState<Reminder[]>([]);
  const [title, setTitle] = useState("");
  const [dueAt, setDueAt] = useState(localDateTimeValue);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setItems(await api.reminders());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load reminders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const created = await api.createReminder({ title: title.trim(), due_at: new Date(dueAt).toISOString() });
      setItems((current) => [...current, created].sort((a, b) => a.due_at.localeCompare(b.due_at)));
      setTitle("");
      setDueAt(localDateTimeValue());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save your reminder.");
    }
  }

  async function remove(id: number) {
    setError("");
    try {
      await api.deleteReminder(id);
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete the reminder.");
    }
  }

  return <div className="mx-auto max-w-5xl">
    <PageHeading eyebrow="Stay on top of things" title="Reminders" description="Create simple reminders and keep them saved on this device's NAMASTE service." />
    <div className="grid gap-5 lg:grid-cols-[.85fr_1.15fr]">
      <form onSubmit={create} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-soft sm:p-7">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-forest"><Bell size={20} /></span>
        <h2 className="mt-4 text-lg font-semibold text-ink">New reminder</h2>
        <label className="mt-5 block text-sm font-medium text-ink">What should we remind you?
          <input value={title} onChange={(event) => setTitle(event.target.value)} required minLength={2} maxLength={120} placeholder="e.g. Call the water office" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-forest" />
        </label>
        <label className="mt-4 block text-sm font-medium text-ink">When?
          <input type="datetime-local" value={dueAt} onChange={(event) => setDueAt(event.target.value)} required className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-forest" />
        </label>
        <button className="mt-5 w-full rounded-xl bg-forest px-4 py-3 font-semibold text-white hover:bg-forest-dark">Save reminder</button>
      </form>
      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-soft sm:p-7">
        <div className="flex items-center gap-2"><CalendarClock size={19} className="text-forest" /><h2 className="text-lg font-semibold text-ink">Saved reminders</h2></div>
        {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        {loading ? <p className="mt-6 text-sm text-muted">Loading reminders…</p> : items.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-slate-200 px-6 py-12 text-center"><p className="text-sm font-medium text-ink">No reminders yet</p><p className="mt-1 text-xs text-muted">Your saved reminders will appear here.</p></div> : <ul className="mt-5 divide-y divide-slate-100">
          {items.map((item) => <li key={item.id} className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">{item.title}</p><p className="mt-1 text-xs text-muted">{new Date(item.due_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div>
            <button type="button" aria-label={`Delete ${item.title}`} onClick={() => void remove(item.id)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={17} /></button>
          </li>)}
        </ul>}
      </section>
    </div>
    <p className="mt-5 text-xs leading-5 text-muted">Reminders are saved in the local demonstration database. This prototype does not send push notifications or alarms.</p>
  </div>;
}
