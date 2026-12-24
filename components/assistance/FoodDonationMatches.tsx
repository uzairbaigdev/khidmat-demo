"use client";

import Image from "next/image";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import type { FoodDonationMatch } from "@/lib/matching/foodDonations";

type AiAdvice = { summary: string; recommendations: { donationId: string; reason: string }[] };

export default function FoodDonationMatches({ matches, loadError = false }: { matches: FoodDonationMatch[]; loadError?: boolean }) {
  const [consents, setConsents] = useState<Record<string, boolean>>({});
  const [adviceByRequest, setAdviceByRequest] = useState<Record<string, AiAdvice>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pendingRequest, setPendingRequest] = useState<string | null>(null);
  const requestGroups = new Map<string, FoodDonationMatch[]>();
  for (const match of matches) {
    const current = requestGroups.get(match.requestId) ?? [];
    if (current.length < 5) current.push(match);
    requestGroups.set(match.requestId, current);
  }
  const groups = [...requestGroups.values()];

  async function askGemini(requestId: string) {
    if (!consents[requestId]) return;
    setPendingRequest(requestId);
    setErrors((current) => ({ ...current, [requestId]: "" }));
    try {
      const response = await fetch("/api/assistance/food/ai-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, consent: true }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Gemini match assistance is unavailable.");
      setAdviceByRequest((current) => ({ ...current, [requestId]: result.advice as AiAdvice }));
    } catch (error) {
      setErrors((current) => ({ ...current, [requestId]: error instanceof Error ? error.message : "Gemini match assistance is unavailable." }));
    } finally {
      setPendingRequest(null);
    }
  }

  return (
    <section aria-labelledby="food-matches-title" className="mt-8">
      <div className="mb-4"><p className="text-sm font-semibold text-brand-700">Location and needs based</p><h2 id="food-matches-title" className="mt-1 text-2xl font-bold text-slate-950">Potential food matches</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Suggestions compare your request’s city, neighbourhood, meal quantity, and urgency with donations whose pickup window is open. Matches are suggestions, not reservations; a volunteer must coordinate delivery.</p></div>
      {loadError ? <Card role="status"><p className="font-semibold text-slate-900">Food matches couldn’t be loaded.</p><p className="mt-1 text-sm text-slate-600">Your request is saved. Please refresh this page to check for matches.</p></Card> : groups.length === 0 ? <Card><p className="font-semibold text-slate-900">No current donation matches.</p><p className="mt-1 text-sm text-slate-600">Matches appear when an open donation is listed in the same city as one of your pending or reviewing food requests.</p></Card> : <div className="space-y-6">{groups.map((group) => {
        const request = group[0];
        const advice = adviceByRequest[request.requestId];
        const reasonByDonation = new Map(advice?.recommendations.map((item) => [item.donationId, item.reason]) ?? []);
        const orderedGroup = advice ? [...group].sort((left, right) => {
          const leftIndex = advice.recommendations.findIndex((item) => item.donationId === left.donation.id);
          const rightIndex = advice.recommendations.findIndex((item) => item.donationId === right.donation.id);
          if (leftIndex === -1 && rightIndex === -1) return right.score - left.score;
          if (leftIndex === -1) return 1;
          if (rightIndex === -1) return -1;
          return leftIndex - rightIndex;
        }) : group;
        return <div key={request.requestId}>
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"><span className="font-semibold text-slate-900">Request in {request.requestArea}, {request.requestCity}</span><span className="text-slate-600">{request.mealsRequested} meals · {request.urgency} priority</span></div>
          <Card className="mb-4 border-violet-200 bg-violet-50/60 p-4 sm:p-5">
            <h3 className="font-bold text-slate-950">Gemini match assistance</h3>
            <p className="mt-1 text-sm leading-6 text-slate-700">Ask Gemini to compare these existing suggestions and explain the strongest options. It cannot reserve donations or change their availability.</p>
            <label className="mt-3 flex items-start gap-3 text-sm leading-6 text-slate-700"><input type="checkbox" checked={Boolean(consents[request.requestId])} onChange={(event) => setConsents((current) => ({ ...current, [request.requestId]: event.target.checked }))} className="mt-1 size-4 shrink-0 rounded border-slate-400 accent-brand-700" /><span>I agree to send this request’s city, neighbourhood, meal quantity, and priority plus matching donation names, descriptions, quantities, areas, cities, and pickup times to Google Gemini for this analysis. Names, phone numbers, street addresses, and medical details are not sent.</span></label>
            <Button className="mt-3" size="sm" disabled={!consents[request.requestId] || pendingRequest !== null} aria-busy={pendingRequest === request.requestId} onClick={() => void askGemini(request.requestId)}>{pendingRequest === request.requestId ? "Reviewing matches…" : advice ? "Refresh AI match advice" : "Get AI match advice"}</Button>
            {advice && <p role="status" className="mt-3 rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800"><span className="font-semibold">Gemini summary: </span>{advice.summary}</p>}
            {errors[request.requestId] && <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{errors[request.requestId]}</p>}
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">{orderedGroup.map((match) => <Card key={`${match.requestId}-${match.donation.id}`} className="overflow-hidden p-0">
            <div className="relative aspect-[16/9] bg-slate-100"><Image src={match.donation.imageUrl} alt={`${match.donation.foodName} food donation`} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /></div>
            <div className="p-5"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-lg font-bold text-slate-950">{match.donation.foodName}</h3><p className="mt-1 text-sm text-slate-600">{match.donation.quantity} {match.donation.unit}</p></div><span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">{match.score}% match</span></div>
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{match.donation.description}</p>
              <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2"><div><dt className="font-semibold text-slate-800">Donation area</dt><dd className="mt-0.5 text-slate-600">{match.donation.area}, {match.donation.city}</dd></div><div><dt className="font-semibold text-slate-800">Pickup until</dt><dd className="mt-0.5 text-slate-600">{new Date(match.donation.pickupEndsAt).toLocaleString()}</dd></div></dl>
              <div className="mt-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-700">Why it matched</p><ul className="mt-2 flex flex-wrap gap-2">{match.reasons.map((reason) => <li key={reason} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">{reason}</li>)}</ul></div>
              {reasonByDonation.has(match.donation.id) && <p className="mt-3 rounded-xl bg-violet-50 px-4 py-3 text-sm leading-6 text-violet-950"><span className="font-semibold">AI note: </span>{reasonByDonation.get(match.donation.id)}</p>}
              {match.quantityFit === "review" && <p className="mt-3 text-xs leading-5 text-amber-800">Meal equivalence for this unit needs to be confirmed by the support team.</p>}
            </div>
          </Card>)}</div>
        </div>;
      })}</div>}
    </section>
  );
}

