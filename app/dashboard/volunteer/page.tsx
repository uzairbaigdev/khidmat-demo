import type { Metadata } from "next";
import { Suspense } from "react";
import Card from "@/components/ui/Card";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardLoading from "@/components/dashboard/DashboardLoading";
import VolunteerPickupBoard, { type VolunteerDonation } from "@/components/volunteer/VolunteerPickupBoard";
import { requireUserRole } from "@/lib/auth/currentUser";
import { connectToDatabase } from "@/lib/mongodb";
import Donation from "@/models/Donation";

export const metadata: Metadata = { title: "Volunteer workspace | KHIDMAT" };

async function VolunteerDashboardContent() {
  const user = await requireUserRole("volunteer");
  let available: VolunteerDonation[] = [];
  let assigned: VolunteerDonation[] = [];
  let loadError = false;
  try {
    await connectToDatabase();
    const now = new Date();
    const [availableRecords, assignedRecords] = await Promise.all([
      Donation.find({ status: "available", pickupEndsAt: { $gte: now } }).sort({ pickupStartsAt: 1 }).limit(50).select("foodName description quantity unit imageUrl location.area location.city pickupStartsAt pickupEndsAt status statusHistory updatedAt").lean(),
      Donation.find({ volunteerId: user.id, status: { $in: ["claimed", "picked_up", "delivered"] } }).sort({ updatedAt: -1 }).limit(30)
        .populate("familyRequestId", "deliveryAddress contactPhone location.area location.city").lean(),
    ]);
    const toHistory = (history: { status: string; changedAt: Date }[] | undefined) => (history ?? []).map((event) => ({ status: event.status, changedAt: event.changedAt.toISOString() }));
    available = availableRecords.map((item) => ({
      id: String(item._id), foodName: item.foodName, description: item.description, quantity: item.quantity, unit: item.unit, imageUrl: item.imageUrl,
      area: item.location.area, city: item.location.city, pickupStartsAt: item.pickupStartsAt.toISOString(), pickupEndsAt: item.pickupEndsAt.toISOString(),
      status: item.status, statusHistory: toHistory(item.statusHistory), updatedAt: item.updatedAt.toISOString(),
    }));
    assigned = assignedRecords.map((item) => {
      const request = item.familyRequestId && typeof item.familyRequestId === "object"
        ? item.familyRequestId as unknown as { deliveryAddress?: string; contactPhone?: string; location?: { area?: string; city?: string } }
        : null;
      return {
      id: String(item._id), foodName: item.foodName, description: item.description, quantity: item.quantity, unit: item.unit, imageUrl: item.imageUrl,
      address: item.location.address, area: item.location.area, city: item.location.city,
      recipient: request ? { address: request.deliveryAddress ?? "", area: request.location?.area ?? "", city: request.location?.city ?? "", phone: request.contactPhone ?? "" } : null,
      pickupStartsAt: item.pickupStartsAt.toISOString(), pickupEndsAt: item.pickupEndsAt.toISOString(), status: item.status,
      statusHistory: toHistory(item.statusHistory), updatedAt: item.updatedAt.toISOString(),
      };
    });
  } catch {
    loadError = true;
  }

  return <DashboardShell name={user.name} roleLabel="Volunteer" title="Help move support forward." description="Browse food donations, claim a pickup, and record collection and delivery progress."><div className="mt-6 grid gap-4 md:grid-cols-2"><Card><span className="grid size-11 place-items-center rounded-xl bg-amber-50 text-lg" aria-hidden="true">↗</span><h2 className="mt-4 text-xl font-bold text-slate-950">Available pickups</h2><p className="mt-2 text-sm leading-6 text-slate-600">Browse donations by food, quantity, neighbourhood, and pickup window.</p></Card><Card><span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-lg" aria-hidden="true">✓</span><h2 className="mt-4 text-xl font-bold text-slate-950">Delivery activity</h2><p className="mt-2 text-sm leading-6 text-slate-600">Every claim, collection, release, and delivery is recorded with its time.</p></Card></div><VolunteerPickupBoard available={available} assigned={assigned} loadError={loadError} /></DashboardShell>;
}

export default function VolunteerDashboard() {
  return <Suspense fallback={<DashboardLoading />}><VolunteerDashboardContent /></Suspense>;
}
