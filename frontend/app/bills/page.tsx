"use client";

import { FormEvent, useState } from "react";
import { BadgeInfo, Droplets, ReceiptText, Zap } from "lucide-react";
import { PageHeading } from "@/components/PageHeading";
import { api, DemoBill } from "@/services/api";

export default function BillsPage() {
  const [utility, setUtility] = useState("electricity");
  const [consumerId, setConsumerId] = useState("DEMO-1001");
  const [bill, setBill] = useState<DemoBill | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setBill(null);
    try {
      setBill(await api.lookupBill(utility, consumerId.trim()));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Bill lookup failed.");
    } finally {
      setLoading(false);
    }
  }

  return <div className="mx-auto max-w-5xl">
    <PageHeading eyebrow="Sample information only" title="Bills & payments" description="Try a simulated lookup for electricity or water. No real account data or payment is involved." />
    <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
      <form onSubmit={lookup} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-soft sm:p-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-700"><ReceiptText size={21} /></div>
        <h2 className="mt-4 text-lg font-semibold text-ink">Demo bill lookup</h2>
        <p className="mt-1 text-sm leading-6 text-muted">The result is a fixed sample record from this prototype.</p>
        <label className="mt-5 block text-sm font-medium text-ink">Service
          <span className="relative mt-1.5 block">
            <select value={utility} onChange={(event) => {
              const next = event.target.value;
              setUtility(next);
              setConsumerId(next === "electricity" ? "DEMO-1001" : "DEMO-2001");
            }} className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-forest">
              <option value="electricity">Electricity</option><option value="water">Water</option>
            </select>
          </span>
        </label>
        <label className="mt-4 block text-sm font-medium text-ink">Demo consumer ID
          <input value={consumerId} onChange={(event) => setConsumerId(event.target.value)} required maxLength={40} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-forest" />
        </label>
        <button disabled={loading} className="mt-5 w-full rounded-xl bg-forest px-4 py-3 font-semibold text-white hover:bg-forest-dark disabled:opacity-50">{loading ? "Looking up…" : "Look up sample bill"}</button>
        {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
      </form>
      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-soft sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-xs font-semibold uppercase tracking-[.13em] text-muted">Your sample result</p><h2 className="mt-1 text-lg font-semibold text-ink">Bill details</h2></div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">Simulated</span>
        </div>
        {bill ? <div className="mt-6">
          <div className="flex items-center gap-3 rounded-xl bg-canvas p-4">{bill.utility === "Water" ? <Droplets className="text-sky-700" /> : <Zap className="text-saffron" />}<div><p className="font-semibold text-ink">{bill.utility} service</p><p className="text-xs text-muted">Consumer ID · {bill.consumer_id}</p></div></div>
          <div className="mt-5 flex items-end justify-between border-b border-slate-100 pb-4"><span className="text-sm text-muted">Sample amount due</span><strong className="text-3xl font-semibold text-ink">₹{bill.amount.toFixed(2)}</strong></div>
          <div className="flex justify-between py-4 text-sm"><span className="text-muted">Sample due date</span><span className="font-medium text-ink">{new Date(`${bill.due_date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span></div>
          <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-xs leading-5 text-amber-900"><BadgeInfo size={15} className="mr-1 inline" /> Demonstration data only. This is not a real bill and cannot be paid here.</div>
        </div> : <div className="mt-8 rounded-2xl border border-dashed border-slate-200 px-6 py-12 text-center"><ReceiptText className="mx-auto text-slate-300" size={32} /><p className="mt-3 text-sm font-medium text-ink">No bill looked up yet</p><p className="mt-1 text-xs text-muted">Enter a demo ID and view its sample record.</p></div>}
      </section>
    </div>
  </div>;
}
