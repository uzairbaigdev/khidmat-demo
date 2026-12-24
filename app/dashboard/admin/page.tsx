import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardLoading from "@/components/dashboard/DashboardLoading";
import AdminControlPanel, { type AdminDonation, type AdminFoodRequest, type AdminMedicalRequest, type AdminUser } from "@/components/admin/AdminControlPanel";
import { requireUserRole } from "@/lib/auth/currentUser";
import { connectToDatabase } from "@/lib/mongodb";
import Donation from "@/models/Donation";
import FamilyFoodRequest from "@/models/FamilyFoodRequest";
import MedicalAssistanceRequest from "@/models/MedicalAssistanceRequest";
import User from "@/models/User";

export const metadata: Metadata = { title: "Administration | KHIDMAT" };

async function AdminDashboardContent() {
  const admin = await requireUserRole("admin");
  let users: AdminUser[] = [];
  let donations: AdminDonation[] = [];
  let foodRequests: AdminFoodRequest[] = [];
  let medicalRequests: AdminMedicalRequest[] = [];
  let loadError = false;

  try {
    await connectToDatabase();
    const [userRecords, donationRecords, foodRecords, medicalRecords] = await Promise.all([
      User.find().sort({ createdAt: -1 }).limit(200).select("name email role isActive createdAt").lean(),
      Donation.find().sort({ createdAt: -1 }).limit(100).lean(),
      FamilyFoodRequest.find().sort({ createdAt: -1 }).limit(100).lean(),
      MedicalAssistanceRequest.find().sort({ createdAt: -1 }).limit(100).lean(),
    ]);

    const userById = new Map(userRecords.map((user) => [String(user._id), user]));
    users = userRecords.map((user) => ({ id: String(user._id), name: user.name, email: user.email, role: user.role, isActive: user.isActive !== false, createdAt: user.createdAt.toISOString() }));
    donations = donationRecords.map((donation) => ({
      id: String(donation._id), foodName: donation.foodName, quantity: donation.quantity, unit: donation.unit, area: donation.location.area, city: donation.location.city,
      status: donation.status, pickupStartsAt: donation.pickupStartsAt.toISOString(), pickupEndsAt: donation.pickupEndsAt.toISOString(),
      donorName: userById.get(String(donation.donorId))?.name ?? "Account unavailable",
      volunteerName: donation.volunteerId ? userById.get(String(donation.volunteerId))?.name ?? "Account unavailable" : null,
      statusHistory: (donation.statusHistory ?? []).map((event: { status: string; changedAt: Date }) => ({ status: event.status, changedAt: event.changedAt.toISOString() })), updatedAt: donation.updatedAt.toISOString(),
    }));
    foodRequests = foodRecords.map((request) => {
      const family = userById.get(String(request.familyId));
      return { id: String(request._id), familyName: family?.name ?? "Account unavailable", familyEmail: family?.email ?? "", householdSize: request.householdSize, mealsRequested: request.mealsRequested, urgency: request.urgency, area: request.location.area, city: request.location.city, deliveryAddress: request.deliveryAddress ?? "Address not provided", contactPhone: request.contactPhone, status: request.status, createdAt: request.createdAt.toISOString() };
    });
    medicalRequests = medicalRecords.map((request) => {
      const family = userById.get(String(request.familyId));
      return { id: String(request._id), familyName: family?.name ?? "Account unavailable", familyEmail: family?.email ?? "", supportType: request.supportType, summary: request.summary, urgency: request.urgency, area: request.location.area, city: request.location.city, contactPhone: request.contactPhone, status: request.status, createdAt: request.createdAt.toISOString() };
    });
  } catch {
    loadError = true;
  }

  return <DashboardShell name={admin.name} roleLabel="Administrator" title="Platform overview." description="Manage accounts, review donations and family requests, and oversee collection and delivery progress."><AdminControlPanel users={users} donations={donations} foodRequests={foodRequests} medicalRequests={medicalRequests} loadError={loadError} /></DashboardShell>;
}

export default function AdminDashboard() {
  return <Suspense fallback={<DashboardLoading />}><AdminDashboardContent /></Suspense>;
}

