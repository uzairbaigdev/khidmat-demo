"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";

export default function FoodAssistanceForm() {
  const router = useRouter();
  const [householdSize, setHouseholdSize] = useState("1");
  const [mealsRequested, setMealsRequested] = useState("1");
  const [urgency, setUrgency] = useState("standard");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [notes, setNotes] = useState("");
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
      const response = await fetch("/api/assistance/food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          householdSize,
          mealsRequested,
          urgency,
          location: { area, city },
          deliveryAddress,
          contactPhone,
          dietaryNotes,
          notes,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not submit the request.");

      setMessage("Your request was submitted. It is now pending review by the KHIDMAT team.");
      setHouseholdSize("1");
      setMealsRequested("1");
      setUrgency("standard");
      setArea("");
      setCity("");
      setDeliveryAddress("");
      setContactPhone("");
      setDietaryNotes("");
      setNotes("");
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
        <p className="text-sm font-semibold text-brand-700">Request food support</p>
        <h2 className="mt-1 text-xl font-bold text-slate-950">Tell us what your household needs</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Share only the information needed to review and coordinate your request. Your request starts as pending.</p>
      </div>

      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <TextField id="assistance-household" label="People in your household" type="number" inputMode="numeric" min={1} max={30} step={1} value={householdSize} onChange={(event) => setHouseholdSize(event.target.value)} required />
        <TextField id="assistance-meals" label="Meals needed" type="number" inputMode="numeric" min={1} max={500} step={1} value={mealsRequested} onChange={(event) => setMealsRequested(event.target.value)} required />

        <div className="grid gap-1.5">
          <label htmlFor="assistance-urgency" className="text-sm font-medium text-slate-800">Priority</label>
          <select id="assistance-urgency" value={urgency} onChange={(event) => setUrgency(event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20">
            <option value="standard">Standard request</option>
            <option value="urgent">Urgent — please review soon</option>
          </select>
        </div>
        <TextField id="assistance-phone" label="Phone for coordination" type="tel" autoComplete="tel" inputMode="tel" minLength={7} maxLength={25} value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} placeholder="0300 1234567" required />
        <TextField id="assistance-area" label="Area or neighbourhood" autoComplete="address-level3" minLength={2} maxLength={100} value={area} onChange={(event) => setArea(event.target.value)} required />
        <TextField id="assistance-city" label="City" autoComplete="address-level2" minLength={2} maxLength={100} value={city} onChange={(event) => setCity(event.target.value)} required />
        <div className="sm:col-span-2"><TextField id="assistance-delivery-address" label="Delivery address" autoComplete="street-address" minLength={5} maxLength={200} value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} hint="Shared with the volunteer assigned to your approved request." required /></div>

        <div className="sm:col-span-2 grid gap-1.5">
          <label htmlFor="assistance-dietary" className="text-sm font-medium text-slate-800">Dietary needs or allergies <span className="font-normal text-slate-500">(optional)</span></label>
          <textarea id="assistance-dietary" value={dietaryNotes} onChange={(event) => setDietaryNotes(event.target.value)} maxLength={500} rows={2} placeholder="For example, vegetarian meals or a food allergy" className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-950 shadow-sm outline-none placeholder:text-slate-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" />
        </div>
        <div className="sm:col-span-2 grid gap-1.5">
          <label htmlFor="assistance-notes" className="text-sm font-medium text-slate-800">Anything else we should know? <span className="font-normal text-slate-500">(optional)</span></label>
          <textarea id="assistance-notes" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} rows={3} placeholder="Add helpful details for the team. Please do not include financial or medical records." className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-950 shadow-sm outline-none placeholder:text-slate-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" />
        </div>

        {message && <p role="status" aria-live="polite" className={`sm:col-span-2 rounded-xl border px-4 py-3 text-sm font-medium ${isError ? "border-rose-200 bg-rose-50 text-rose-900" : "border-brand-100 bg-brand-50 text-brand-900"}`}>{message}</p>}
        <div className="sm:col-span-2"><Button type="submit" size="lg" disabled={pending} aria-busy={pending} className="w-full sm:w-auto">{pending ? "Submitting request…" : "Submit food assistance request"}</Button></div>
      </form>
    </Card>
  );
}
