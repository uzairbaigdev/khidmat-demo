"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";

export default function MedicalAssistanceForm() {
  const router = useRouter();
  const [supportType, setSupportType] = useState("consultation");
  const [summary, setSummary] = useState("");
  const [urgency, setUrgency] = useState("standard");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [coordinationNotes, setCoordinationNotes] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setMessage("");
    setIsError(false);

    try {
      const response = await fetch("/api/assistance/medical", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supportType, summary, urgency, location: { area, city }, contactPhone, coordinationNotes }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not submit the request.");

      setMessage("Your request was submitted and is pending review by the KHIDMAT team.");
      setSupportType("consultation");
      setSummary("");
      setUrgency("standard");
      setArea("");
      setCity("");
      setContactPhone("");
      setCoordinationNotes("");
      form.reset();
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "We couldn’t submit your request. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-6">
        <p className="text-sm font-semibold text-brand-700">Request medical support</p>
        <h2 className="mt-1 text-xl font-bold text-slate-950">Share what kind of help is needed</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Provide a brief coordination summary. Do not include medical records, identity numbers, or detailed diagnoses.</p>
      </div>

      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <label htmlFor="medical-support-type" className="text-sm font-medium text-slate-800">Type of support</label>
          <select id="medical-support-type" value={supportType} onChange={(event) => setSupportType(event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20">
            <option value="consultation">Medical consultation</option>
            <option value="medicines">Help with medicines</option>
            <option value="tests">Medical tests</option>
            <option value="mobility">Mobility or care equipment</option>
            <option value="other">Other medical support</option>
          </select>
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="medical-urgency" className="text-sm font-medium text-slate-800">Priority</label>
          <select id="medical-urgency" value={urgency} onChange={(event) => setUrgency(event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20">
            <option value="standard">Standard request</option>
            <option value="urgent">Urgent — please review soon</option>
          </select>
        </div>
        <div className="sm:col-span-2 grid gap-1.5">
          <label htmlFor="medical-summary" className="text-sm font-medium text-slate-800">What support is needed?</label>
          <textarea id="medical-summary" value={summary} onChange={(event) => setSummary(event.target.value)} minLength={10} maxLength={800} rows={4} placeholder="Briefly describe the practical support you are seeking." required className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-950 shadow-sm outline-none placeholder:text-slate-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" />
          <p className="text-xs text-slate-500">10–800 characters. Please keep health information to the minimum needed for coordination.</p>
        </div>
        <TextField id="medical-phone" label="Phone for coordination" type="tel" autoComplete="tel" inputMode="tel" minLength={7} maxLength={25} value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} placeholder="0300 1234567" required />
        <TextField id="medical-area" label="Area or neighbourhood" autoComplete="address-level3" minLength={2} maxLength={100} value={area} onChange={(event) => setArea(event.target.value)} required />
        <TextField id="medical-city" label="City" autoComplete="address-level2" minLength={2} maxLength={100} value={city} onChange={(event) => setCity(event.target.value)} required />
        <div className="sm:col-span-2 grid gap-1.5">
          <label htmlFor="medical-notes" className="text-sm font-medium text-slate-800">Other coordination details <span className="font-normal text-slate-500">(optional)</span></label>
          <textarea id="medical-notes" value={coordinationNotes} onChange={(event) => setCoordinationNotes(event.target.value)} maxLength={500} rows={2} placeholder="Add practical details that could help the team coordinate support." className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-950 shadow-sm outline-none placeholder:text-slate-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" />
        </div>
        {message && <p role="status" aria-live="polite" className={`sm:col-span-2 rounded-xl border px-4 py-3 text-sm font-medium ${isError ? "border-rose-200 bg-rose-50 text-rose-900" : "border-brand-100 bg-brand-50 text-brand-900"}`}>{message}</p>}
        <div className="sm:col-span-2"><Button type="submit" size="lg" disabled={pending} aria-busy={pending} className="w-full sm:w-auto">{pending ? "Submitting request…" : "Submit medical assistance request"}</Button></div>
      </form>
    </Card>
  );
}
