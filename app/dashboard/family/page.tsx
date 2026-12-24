import type { Metadata } from "next";
import { Suspense } from "react";
import Card from "@/components/ui/Card";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardLoading from "@/components/dashboard/DashboardLoading";
import FoodAssistanceForm from "@/components/assistance/FoodAssistanceForm";
import FoodAssistanceList, { type FoodRequestItem } from "@/components/assistance/FoodAssistanceList";
import FoodDonationMatches from "@/components/assistance/FoodDonationMatches";
import MedicalAssistanceForm from "@/components/assistance/MedicalAssistanceForm";
import MedicalAssistanceList, { type MedicalRequestItem } from "@/components/assistance/MedicalAssistanceList";
import { requireUserRole } from "@/lib/auth/currentUser";
import { connectToDatabase } from "@/lib/mongodb";
import { matchFoodDonations, type FoodDonationMatch, type FoodRequestForMatching } from "@/lib/matching/foodDonations";
import Donation from "@/models/Donation";
import FamilyFoodRequest from "@/models/FamilyFoodRequest";
import MedicalAssistanceRequest from "@/models/MedicalAssistanceRequest";

export const metadata: Metadata = { title: "Family support | KHIDMAT" };

async function FamilyDashboardContent() {
  const user = await requireUserRole("family");
  let foodRequests: FoodRequestItem[] = [];
  let medicalRequests: MedicalRequestItem[] = [];
  let foodMatches: FoodDonationMatch[] = [];
  let foodLoadError = false;
  let matchLoadError = false;
  let medicalLoadError = false;

  try {
    await connectToDatabase();
    const records = await FamilyFoodRequest.find({ familyId: user.id }).sort({ createdAt: -1 }).limit(30).lean();
    foodRequests = records.map((request) => ({ id: String(request._id), householdSize: request.householdSize, mealsRequested: request.mealsRequested, urgency: request.urgency, area: request.location.area, city: request.location.city, deliveryAddress: request.deliveryAddress ?? "", status: request.status, createdAt: request.createdAt.toISOString() }));
    const matchableRequests: FoodRequestForMatching[] = records
      .filter((request) => request.status === "pending" || request.status === "reviewing")
      .map((request) => ({ id: String(request._id), mealsRequested: request.mealsRequested, urgency: request.urgency, area: request.location.area, city: request.location.city }));
    if (matchableRequests.length) {
      const donations = await Donation.find({ status: "available", pickupEndsAt: { $gte: new Date() } }).sort({ pickupStartsAt: 1 }).limit(100)
        .select("foodName description quantity unit imageUrl location.area location.city pickupStartsAt pickupEndsAt").lean();
      foodMatches = matchFoodDonations(matchableRequests, donations.map((donation) => ({
        id: String(donation._id), foodName: donation.foodName, description: donation.description, quantity: donation.quantity, unit: donation.unit,
        imageUrl: donation.imageUrl, area: donation.location.area, city: donation.location.city,
        pickupStartsAt: donation.pickupStartsAt.toISOString(), pickupEndsAt: donation.pickupEndsAt.toISOString(),
      })));
    }
  } catch {
    foodLoadError = true;
    matchLoadError = true;
  }

  try {
    await connectToDatabase();
    const records = await MedicalAssistanceRequest.find({ familyId: user.id }).sort({ createdAt: -1 }).limit(30).lean();
    medicalRequests = records.map((request) => ({ id: String(request._id), supportType: request.supportType, summary: request.summary, urgency: request.urgency, area: request.location.area, city: request.location.city, status: request.status, createdAt: request.createdAt.toISOString() }));
  } catch {
    medicalLoadError = true;
  }

  return (
    <DashboardShell name={user.name} roleLabel="Family support" title="Support, handled with care." description="Request food or medical assistance, find potential food donation matches, and follow your requests in one private workspace.">
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card><span className="grid size-11 place-items-center rounded-xl bg-rose-50 text-lg" aria-hidden="true">♡</span><h2 className="mt-4 text-xl font-bold text-slate-950">Food assistance</h2><p className="mt-2 text-sm leading-6 text-slate-600">Tell the KHIDMAT team about your household’s meal needs and where support is needed.</p></Card>
        <Card><span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-lg" aria-hidden="true">＋</span><h2 className="mt-4 text-xl font-bold text-slate-950">Medical assistance</h2><p className="mt-2 text-sm leading-6 text-slate-600">Request help with a consultation, medicines, tests, mobility equipment, or other practical support.</p></Card>
      </div>
      <div className="mt-6"><FoodAssistanceForm /></div>
      <FoodAssistanceList requests={foodRequests} loadError={foodLoadError} />
      <FoodDonationMatches matches={foodMatches} loadError={matchLoadError} />
      <div className="mt-8"><MedicalAssistanceForm /></div>
      <MedicalAssistanceList requests={medicalRequests} loadError={medicalLoadError} />
      <p className="mt-5 text-sm leading-6 text-slate-600">Your requests are visible to your account and used for KHIDMAT support coordination. Do not include passwords, financial records, medical records, identity numbers, or detailed diagnoses. If someone needs emergency medical care, contact local emergency services.</p>
    </DashboardShell>
  );
}

export default function FamilyDashboard() {
  return <Suspense fallback={<DashboardLoading />}><FamilyDashboardContent /></Suspense>;
}
