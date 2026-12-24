"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import DonationStatusTimeline, { type DonationStatusEvent } from "@/components/donations/DonationStatusTimeline";

export type VolunteerDonation = {
  id: string;
  foodName: string;
  description: string;
  quantity: number;
  unit: string;
  imageUrl: string;
  area: string;
  city: string;
  address?: string;
  recipient?: { address: string; area: string; city: string; phone: string } | null;
  pickupStartsAt: string;
  pickupEndsAt: string;
  status: string;
  statusHistory: DonationStatusEvent[];
  updatedAt: string;
};

type Props = { available: VolunteerDonation[]; assigned: VolunteerDonation[]; loadError?: boolean };
type Action = "claim" | "release" | "picked_up" | "delivered";

function dateTime(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function VolunteerPickupBoard({ available, assigned, loadError = false }: Props) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function update(donationId: string, action: Action) {
    setPendingId(donationId);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/volunteer/donations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ donationId, action }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? `Could not update the pickup (HTTP ${response.status}).`);
      setMessage(action === "claim" ? "Pickup claimed. The full pickup address is now available in your assignments." : action === "release" ? "Pickup released back to available listings." : action === "picked_up" ? "Collection recorded." : "Delivery recorded as complete.");
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Could not update the pickup. Please try again.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="mt-6 space-y-8">
      {message && <p role="status" aria-live="polite" className={`rounded-xl border px-4 py-3 text-sm font-medium ${isError ? "border-rose-200 bg-rose-50 text-rose-900" : "border-brand-100 bg-brand-50 text-brand-900"}`}>{message}</p>}
      <section aria-labelledby="available-pickups-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold text-brand-700">Browse opportunities</p><h2 id="available-pickups-title" className="mt-1 text-2xl font-bold text-slate-950">Available food pickups</h2></div><p className="text-sm text-slate-600">Pickup window still open</p></div>
        {loadError ? <Card role="status"><p className="font-semibold text-slate-900">Pickup listings couldn’t be loaded.</p><p className="mt-1 text-sm text-slate-600">Please refresh in a moment.</p></Card> : available.length === 0 ? <Card><p className="font-semibold text-slate-900">No open pickups at the moment.</p><p className="mt-1 text-sm text-slate-600">New donations will appear here when donors post them.</p></Card> : <div className="grid gap-4 lg:grid-cols-2">{available.map((donation) => <Card key={donation.id} className="overflow-hidden p-0">
          <div className="relative aspect-[16/9] bg-slate-100"><Image src={donation.imageUrl} alt={`${donation.foodName} donation`} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /></div>
          <div className="p-5"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-lg font-bold text-slate-950">{donation.foodName}</h3><p className="mt-1 text-sm text-slate-600">{donation.quantity} {donation.unit}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">Available</span></div>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{donation.description}</p>
            <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2"><div><dt className="font-semibold text-slate-800">Pickup area</dt><dd className="mt-0.5 text-slate-600">{donation.area}, {donation.city}</dd></div><div><dt className="font-semibold text-slate-800">Pickup window</dt><dd className="mt-0.5 text-slate-600">{dateTime(donation.pickupStartsAt)} – {dateTime(donation.pickupEndsAt)}</dd></div></dl>
            <p className="mt-3 text-xs text-slate-500">Claiming assigns an approved request in the same neighbourhood first, then the closest available area in this city. The family delivery address appears in My pickups.</p>
            <Button className="mt-4 w-full sm:w-auto" disabled={pendingId !== null} onClick={() => update(donation.id, "claim")}>{pendingId === donation.id ? "Claiming…" : "Claim pickup"}</Button>
          </div>
        </Card>)}</div>}
      </section>

      <section aria-labelledby="my-pickups-title">
        <div className="mb-4"><p className="text-sm font-semibold text-brand-700">Your activity</p><h2 id="my-pickups-title" className="mt-1 text-2xl font-bold text-slate-950">My pickups</h2></div>
        {assigned.length === 0 ? <Card><p className="font-semibold text-slate-900">You haven’t claimed a pickup yet.</p><p className="mt-1 text-sm text-slate-600">Claim an available donation above to see its full pickup details and follow its progress.</p></Card> : <div className="grid gap-4 lg:grid-cols-2">{assigned.map((donation) => <Card key={donation.id} className="overflow-hidden p-0">
          <div className="relative aspect-[16/9] bg-slate-100"><Image src={donation.imageUrl} alt={`${donation.foodName} donation`} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /></div>
          <div className="p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="text-lg font-bold text-slate-950">{donation.foodName}</h3><p className="mt-1 text-sm text-slate-600">{donation.quantity} {donation.unit}</p></div><span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold capitalize text-brand-800">{donation.status.replaceAll("_", " ")}</span></div>
            <p className="mt-3 text-sm leading-6 text-slate-600">{donation.description}</p>
            <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm"><div><dt className="font-semibold text-slate-800">Donor pickup address</dt><dd className="mt-0.5 text-slate-600">{donation.address}, {donation.area}, {donation.city}</dd></div><div><dt className="font-semibold text-slate-800">Family delivery address</dt><dd className="mt-0.5 text-slate-600">{donation.recipient ? `${donation.recipient.address}, ${donation.recipient.area}, ${donation.recipient.city}` : "No delivery address is linked to this pickup yet. Contact KHIDMAT support."}</dd></div>{donation.recipient && <div><dt className="font-semibold text-slate-800">Family contact</dt><dd className="mt-0.5 text-slate-600"><a href={`tel:${donation.recipient.phone}`} className="underline decoration-brand-300 underline-offset-2">{donation.recipient.phone}</a></dd></div>}<div><dt className="font-semibold text-slate-800">Pickup window</dt><dd className="mt-0.5 text-slate-600">{dateTime(donation.pickupStartsAt)} – {dateTime(donation.pickupEndsAt)}</dd></div></dl>
            <DonationStatusTimeline statusHistory={donation.statusHistory} status={donation.status} updatedAt={donation.updatedAt} />
            {donation.status === "claimed" && <div className="mt-4 flex flex-col gap-2 sm:flex-row"><Button disabled={pendingId !== null} onClick={() => update(donation.id, "picked_up")}>{pendingId === donation.id ? "Updating…" : "Mark as collected"}</Button><Button variant="secondary" disabled={pendingId !== null} onClick={() => update(donation.id, "release")}>Release pickup</Button></div>}
            {donation.status === "picked_up" && <Button className="mt-4" disabled={pendingId !== null} onClick={() => update(donation.id, "delivered")}>{pendingId === donation.id ? "Updating…" : "Mark as delivered"}</Button>}
            {donation.status === "delivered" && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">Delivery complete. Thank you for helping.</p>}
          </div>
        </Card>)}</div>}
      </section>
    </div>
  );
}
