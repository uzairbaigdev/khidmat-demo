import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardLoading from "@/components/dashboard/DashboardLoading";
import DonationForm from "@/components/donations/DonationForm";
import DonationList, { type DonationListItem } from "@/components/donations/DonationList";
import { connectToDatabase } from "@/lib/mongodb";
import { requireUserRole } from "@/lib/auth/currentUser";
import Donation from "@/models/Donation";

export const metadata: Metadata = { title: "Donor workspace | KHIDMAT" };

async function DonorDashboardContent() {
  const user = await requireUserRole("donor");
  let donations: DonationListItem[] = [];
  let loadError = false;
  try {
    await connectToDatabase();
    const records = await Donation.find({ donorId: user.id }).sort({ createdAt: -1 }).limit(20).lean();
    donations = records.map((record) => ({
      id: String(record._id), foodName: record.foodName, description: record.description, quantity: record.quantity, unit: record.unit,
      imageUrl: record.imageUrl, area: record.location.area, city: record.location.city,
      pickupStartsAt: record.pickupStartsAt.toISOString(), pickupEndsAt: record.pickupEndsAt.toISOString(), status: record.status,
      statusHistory: (record.statusHistory ?? []).map((event: { status: string; changedAt: Date }) => ({ status: event.status, changedAt: event.changedAt.toISOString() })),
      updatedAt: record.updatedAt.toISOString(),
    }));
  } catch {
    loadError = true;
  }

  return <DashboardShell name={user.name} roleLabel="Donor" title="Make good food go further." description="Manage your food donations and follow each one from listing through volunteer collection to delivery."><div className="mt-6"><DonationForm /></div><DonationList donations={donations} loadError={loadError} /></DashboardShell>;
}

export default function DonorDashboard() {
  return <Suspense fallback={<DashboardLoading />}><DonorDashboardContent /></Suspense>;
}

