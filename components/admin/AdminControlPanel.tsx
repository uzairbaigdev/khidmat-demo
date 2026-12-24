"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import DonationStatusTimeline, { type DonationStatusEvent } from "@/components/donations/DonationStatusTimeline";
import type { PublicUserRole } from "@/models/User";

export type AdminUser = { id: string; name: string; email: string; role: string; isActive: boolean; createdAt: string };
export type AdminDonation = { id: string; foodName: string; quantity: number; unit: string; area: string; city: string; status: string; pickupStartsAt: string; pickupEndsAt: string; donorName: string; volunteerName: string | null; statusHistory: DonationStatusEvent[]; updatedAt: string };
export type AdminFoodRequest = { id: string; familyName: string; familyEmail: string; householdSize: number; mealsRequested: number; urgency: string; area: string; city: string; deliveryAddress: string; contactPhone: string; status: string; createdAt: string };
export type AdminMedicalRequest = { id: string; familyName: string; familyEmail: string; supportType: string; summary: string; urgency: string; area: string; city: string; contactPhone: string; status: string; createdAt: string };

type Props = { users: AdminUser[]; donations: AdminDonation[]; foodRequests: AdminFoodRequest[]; medicalRequests: AdminMedicalRequest[]; loadError?: boolean };
type UpdatePayload = Record<string, string | boolean>;

const roleOptions: PublicUserRole[] = ["donor", "volunteer", "family"];
const requestTransitions: Record<string, string[]> = {
  pending: ["reviewing", "approved", "declined", "cancelled"],
  reviewing: ["approved", "declined", "cancelled"],
  approved: ["fulfilled", "declined", "cancelled"],
  fulfilled: [], declined: [], cancelled: [],
};
const pretty = (value: string) => value.replaceAll("_", " ");
const dateTime = (value: string) => new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export default function AdminControlPanel({ users, donations, foodRequests, medicalRequests, loadError = false }: Props) {
  const router = useRouter();
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [query, setQuery] = useState("");

  async function update(key: string, payload: UpdatePayload, success: string) {
    setPendingKey(key);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/admin/manage", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save this update.");
      setMessage(success);
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Could not save this update.");
    } finally {
      setPendingKey(null);
    }
  }

  function updateRole(event: ChangeEvent<HTMLSelectElement>, user: AdminUser) {
    const role = event.target.value as PublicUserRole;
    if (role !== user.role) void update(`user-role-${user.id}`, { entity: "user", id: user.id, action: "set_role", role }, `Updated ${user.name} to ${role}.`);
  }

  const filteredUsers = users.filter((user) => `${user.name} ${user.email} ${user.role}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const openFood = foodRequests.filter((request) => ["pending", "reviewing", "approved"].includes(request.status)).length;
  const activeDeliveries = donations.filter((donation) => ["claimed", "picked_up"].includes(donation.status)).length;

  return <div className="mt-6 space-y-8">
    <section aria-label="Platform totals" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[{ label: "User accounts", value: users.length }, { label: "Available donations", value: donations.filter((item) => item.status === "available").length }, { label: "Open food requests", value: openFood }, { label: "Active deliveries", value: activeDeliveries }].map((item) => <Card key={item.label}><p className="text-sm font-medium text-slate-600">{item.label}</p><p className="mt-2 text-3xl font-bold text-slate-950">{item.value}</p></Card>)}
    </section>

    {message && <p role="status" aria-live="polite" className={`rounded-xl border px-4 py-3 text-sm font-medium ${isError ? "border-rose-200 bg-rose-50 text-rose-900" : "border-brand-100 bg-brand-50 text-brand-900"}`}>{message}</p>}
    {loadError && <Card role="alert"><p className="font-semibold text-slate-900">Some administration data couldn’t be loaded.</p><p className="mt-1 text-sm text-slate-600">Refresh the dashboard to try again.</p></Card>}

    <section aria-labelledby="admin-users-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold text-brand-700">Accounts and permissions</p><h2 id="admin-users-title" className="mt-1 text-2xl font-bold text-slate-950">Users</h2></div><label className="grid gap-1 text-sm font-medium text-slate-800">Search accounts<input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder="Name, email, or role" className="min-h-11 w-full min-w-64 rounded-xl border border-slate-300 bg-white px-3.5 text-base font-normal shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" /></label></div>
      {filteredUsers.length === 0 ? <Card><p className="text-sm text-slate-600">No accounts match this search.</p></Card> : <div className="grid gap-3 lg:grid-cols-2">{filteredUsers.map((user) => <Card key={user.id}>
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-bold text-slate-950">{user.name}</h3><p className="break-all text-sm text-slate-600">{user.email}</p><p className="mt-1 text-xs text-slate-500">Joined {dateTime(user.createdAt)}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${user.isActive ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>{user.isActive ? "Active" : "Disabled"}</span></div>
        <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4"><label className="grid min-w-40 flex-1 gap-1 text-sm font-medium text-slate-800">Account role<select key={`${user.id}-${user.role}`} defaultValue={user.role} disabled={pendingKey !== null || user.role === "admin"} onChange={(event) => updateRole(event, user)} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 disabled:bg-slate-100">{roleOptions.map((role) => <option key={role} value={role}>{role}</option>)}{user.role === "admin" && <option value="admin">admin</option>}</select></label>
          <Button variant="secondary" disabled={pendingKey !== null || user.role === "admin"} onClick={() => void update(`user-active-${user.id}`, { entity: "user", id: user.id, action: "set_active", isActive: !user.isActive }, `${user.name} is now ${user.isActive ? "disabled" : "active"}.`)}>{pendingKey === `user-active-${user.id}` ? "Saving…" : user.isActive ? "Disable account" : "Enable account"}</Button>
        </div>
      </Card>)}</div>}
    </section>

    <section aria-labelledby="admin-donations-title">
      <div className="mb-4"><p className="text-sm font-semibold text-brand-700">Listings and handoffs</p><h2 id="admin-donations-title" className="mt-1 text-2xl font-bold text-slate-950">Donations and deliveries</h2></div>
      {donations.length === 0 ? <Card><p className="text-sm text-slate-600">No donation records yet.</p></Card> : <div className="grid gap-3 xl:grid-cols-2">{donations.map((donation) => <Card key={donation.id}>
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-slate-950">{donation.foodName} · {donation.quantity} {donation.unit}</h3><p className="mt-1 text-sm text-slate-600">{donation.area}, {donation.city} · Donor: {donation.donorName}</p><p className="mt-1 text-sm text-slate-600">Volunteer: {donation.volunteerName ?? "Not assigned"}</p></div><span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold capitalize text-brand-800">{pretty(donation.status)}</span></div>
        <p className="mt-3 text-sm text-slate-600">Pickup {dateTime(donation.pickupStartsAt)} – {dateTime(donation.pickupEndsAt)}</p>
        <DonationStatusTimeline statusHistory={donation.statusHistory} status={donation.status} updatedAt={donation.updatedAt} />
        <div className="mt-4 flex flex-wrap gap-2">{donation.status === "available" && <Button variant="secondary" size="sm" disabled={pendingKey !== null} onClick={() => void update(`donation-${donation.id}`, { entity: "donation", id: donation.id, action: "cancel" }, "Donation cancelled.")}>Cancel listing</Button>}{donation.status === "claimed" && <><Button variant="secondary" size="sm" disabled={pendingKey !== null} onClick={() => void update(`donation-${donation.id}`, { entity: "donation", id: donation.id, action: "reopen" }, "Pickup reopened for volunteers.")}>Reopen pickup</Button><Button variant="secondary" size="sm" disabled={pendingKey !== null} onClick={() => void update(`donation-${donation.id}`, { entity: "donation", id: donation.id, action: "cancel" }, "Donation cancelled.")}>Cancel</Button></>}{donation.status === "picked_up" && <Button size="sm" disabled={pendingKey !== null} onClick={() => void update(`donation-${donation.id}`, { entity: "donation", id: donation.id, action: "mark_delivered" }, "Delivery marked complete.")}>Confirm delivery</Button>}{pendingKey === `donation-${donation.id}` && <span className="self-center text-sm text-slate-600">Saving…</span>}</div>
      </Card>)}</div>}
    </section>

    <RequestSection title="Food assistance requests" kind="food_request" requests={foodRequests.map((item) => ({ id: item.id, title: `${item.mealsRequested} meals for ${item.householdSize} ${item.householdSize === 1 ? "person" : "people"}`, detail: `${item.area}, ${item.city} · deliver to ${item.deliveryAddress} · ${item.urgency} priority · ${item.familyName} (${item.familyEmail}) · ${item.contactPhone}`, status: item.status, createdAt: item.createdAt }))} pendingKey={pendingKey} onStatus={(id, status) => update(`food-${id}`, { entity: "food_request", id, status }, "Food request status updated.")} />
    <RequestSection title="Medical assistance requests" kind="medical_request" requests={medicalRequests.map((item) => ({ id: item.id, title: `${pretty(item.supportType)} · ${item.urgency} priority`, detail: `${item.area}, ${item.city} · ${item.familyName} (${item.familyEmail}) · ${item.contactPhone} · ${item.summary}`, status: item.status, createdAt: item.createdAt }))} pendingKey={pendingKey} onStatus={(id, status) => update(`medical-${id}`, { entity: "medical_request", id, status }, "Medical request status updated.")} />
  </div>;
}

function RequestSection({ title, kind, requests, pendingKey, onStatus }: { title: string; kind: "food_request" | "medical_request"; requests: { id: string; title: string; detail: string; status: string; createdAt: string }[]; pendingKey: string | null; onStatus: (id: string, status: string) => void }) {
  return <section aria-labelledby={`${kind}-title`}><div className="mb-4"><p className="text-sm font-semibold text-brand-700">Family support workflow</p><h2 id={`${kind}-title`} className="mt-1 text-2xl font-bold text-slate-950">{title}</h2></div>{requests.length === 0 ? <Card><p className="text-sm text-slate-600">No requests yet.</p></Card> : <div className="grid gap-3 xl:grid-cols-2">{requests.map((request) => <Card key={request.id}><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-bold text-slate-950">{request.title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{request.detail}</p><p className="mt-1 text-xs text-slate-500">Submitted {dateTime(request.createdAt)}</p></div><span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold capitalize text-brand-800">{pretty(request.status)}</span></div><label className="mt-4 grid max-w-xs gap-1 text-sm font-medium text-slate-800">Update status<select key={`${request.id}-${request.status}`} defaultValue={request.status} disabled={pendingKey !== null || requestTransitions[request.status]?.length === 0} onChange={(event) => { if (event.target.value !== request.status) onStatus(request.id, event.target.value); }} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 disabled:bg-slate-100"><option value={request.status}>{pretty(request.status)}</option>{(requestTransitions[request.status] ?? []).map((status) => <option key={status} value={status}>{pretty(status)}</option>)}</select></label></Card>)}</div>}</section>;
}
