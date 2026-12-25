import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { authorizeRoles } from "@/lib/auth/currentUser";
import { readJsonBody } from "@/lib/http/requestBody";
import { connectToDatabase } from "@/lib/mongodb";
import Donation from "@/models/Donation";
import FamilyFoodRequest from "@/models/FamilyFoodRequest";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const updateSchema = z.object({
  donationId: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid donation ID."),
  action: z.enum(["claim", "release", "picked_up", "delivered"]),
});

export async function GET() {
  const access = await authorizeRoles(["volunteer"]);
  if (!access.authorized) return NextResponse.json({ error: "Sign in with a volunteer account to browse pickups." }, { status: access.status });
  try {
    await connectToDatabase();
    const now = new Date();
    const [available, assigned] = await Promise.all([
      Donation.find({ status: "available", pickupEndsAt: { $gte: now } }).sort({ pickupStartsAt: 1 }).limit(50)
        .select("foodName description quantity unit imageUrl location.area location.city pickupStartsAt pickupEndsAt status statusHistory createdAt").lean(),
      Donation.find({ volunteerId: access.user.id, status: { $in: ["claimed", "picked_up", "delivered"] } }).sort({ updatedAt: -1 }).limit(30)
        .populate("familyRequestId", "deliveryAddress contactPhone location.area location.city").lean(),
    ]);
    const historyForClient = (history: { status: string; changedAt: Date }[] | undefined) => (history ?? []).map((event) => ({ status: event.status, changedAt: event.changedAt.toISOString() }));
    return NextResponse.json({
      available: available.map((item) => ({
        id: String(item._id), foodName: item.foodName, description: item.description, quantity: item.quantity, unit: item.unit,
        imageUrl: item.imageUrl, area: item.location.area, city: item.location.city,
        pickupStartsAt: item.pickupStartsAt.toISOString(), pickupEndsAt: item.pickupEndsAt.toISOString(), status: item.status,
        statusHistory: historyForClient(item.statusHistory),
      })),
      assigned: assigned.map((item) => {
        const request = item.familyRequestId && typeof item.familyRequestId === "object"
          ? item.familyRequestId as unknown as { deliveryAddress?: string; contactPhone?: string; location?: { area?: string; city?: string } }
          : null;
        return {
        id: String(item._id), foodName: item.foodName, description: item.description, quantity: item.quantity, unit: item.unit,
        imageUrl: item.imageUrl, address: item.location.address, area: item.location.area, city: item.location.city,
        recipient: request ? { address: request.deliveryAddress ?? "", area: request.location?.area ?? "", city: request.location?.city ?? "", phone: request.contactPhone ?? "" } : null,
        pickupStartsAt: item.pickupStartsAt.toISOString(), pickupEndsAt: item.pickupEndsAt.toISOString(), status: item.status,
        statusHistory: historyForClient(item.statusHistory),
        };
      }),
    });
  } catch {
    return NextResponse.json({ error: "Pickup listings are temporarily unavailable." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const access = await authorizeRoles(["volunteer"]);
  if (!access.authorized) return NextResponse.json({ error: "Only signed-in volunteers can manage pickups." }, { status: access.status });
  const body = await readJsonBody(request, 8 * 1024);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const parsed = updateSchema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: "Check the donation and pickup action." }, { status: 400 });

  try {
    await connectToDatabase();
    const { donationId, action } = parsed.data;
    const volunteerId = new Types.ObjectId(access.user.id);
    const now = new Date();

    if (action === "claim") {
      const candidateDonation = await Donation.findOne({ _id: donationId, status: "available", pickupEndsAt: { $gte: now } }).select("location.area location.city").lean();
      if (!candidateDonation) return NextResponse.json({ error: "This donation is no longer available. Refresh the listings and choose another pickup." }, { status: 409 });

      const cityPattern = new RegExp(`^${escapeRegex(candidateDonation.location.city.trim())}$`, "i");
      const areaKey = candidateDonation.location.area.trim().toLocaleLowerCase();
      // Match pending requests as well so nearby families are not left out of
      // pickup assignment. The atomic reservation prevents duplicate matches.
      const matchableStatuses = ["pending", "reviewing", "approved"];
      const requests = await FamilyFoodRequest.find({ status: { $in: matchableStatuses }, deliveryDonationId: null, deliveryAddress: { $type: "string", $ne: "" }, "location.city": cityPattern })
        .select("location.area location.city deliveryAddress contactPhone urgency createdAt").limit(100).lean();
      requests.sort((a, b) => {
        const areaDistance = Number(a.location.area.trim().toLocaleLowerCase() !== areaKey) - Number(b.location.area.trim().toLocaleLowerCase() !== areaKey);
        if (areaDistance !== 0) return areaDistance;
        if (a.urgency !== b.urgency) return a.urgency === "urgent" ? -1 : 1;
        return a.createdAt.getTime() - b.createdAt.getTime();
      });

      let reservedRequest: (typeof requests)[number] | null = null;
      for (const request of requests) {
        const reservation = await FamilyFoodRequest.findOneAndUpdate(
          { _id: request._id, status: { $in: matchableStatuses }, deliveryDonationId: null, deliveryAddress: { $type: "string", $ne: "" } },
          { $set: { deliveryDonationId: new Types.ObjectId(donationId), status: "approved" } },
          { new: true },
        ).lean();
        if (reservation) { reservedRequest = reservation; break; }
      }
      if (!reservedRequest) return NextResponse.json({ error: "There is no unassigned family delivery request with an address in this city yet. Check that the family request includes a delivery address." }, { status: 409 });

      let donation;
      try {
        donation = await Donation.findOneAndUpdate(
          { _id: donationId, status: "available", pickupEndsAt: { $gte: now } },
          { $set: { status: "claimed", volunteerId, claimedAt: now, familyRequestId: reservedRequest._id }, $push: { statusHistory: { status: "claimed", changedBy: volunteerId, changedAt: now } } },
          { new: true },
        ).lean();
      } catch (error) {
        await FamilyFoodRequest.updateOne({ _id: reservedRequest._id, deliveryDonationId: donationId }, { $set: { deliveryDonationId: null } }).catch(() => undefined);
        throw error;
      }
      if (!donation) {
        await FamilyFoodRequest.updateOne({ _id: reservedRequest._id, deliveryDonationId: donationId }, { $set: { deliveryDonationId: null } });
        return NextResponse.json({ error: "This donation is no longer available. Refresh the listings and choose another pickup." }, { status: 409 });
      }
      return NextResponse.json({ donation: { id: String(donation._id), status: donation.status, recipient: { address: reservedRequest.deliveryAddress, area: reservedRequest.location.area, city: reservedRequest.location.city, phone: reservedRequest.contactPhone } } });
    }

    if (action === "release") {
      const donation = await Donation.findOneAndUpdate(
        { _id: donationId, volunteerId, status: "claimed", pickupEndsAt: { $gte: now } },
        { $set: { status: "available", volunteerId: null, claimedAt: null, familyRequestId: null }, $push: { statusHistory: { status: "available", changedBy: volunteerId, changedAt: now } } },
        { new: false },
      ).lean();
      if (!donation) return NextResponse.json({ error: "This pickup can’t be released now. The pickup window may have ended or its status changed." }, { status: 409 });
      if (donation.familyRequestId) await FamilyFoodRequest.updateOne({ _id: donation.familyRequestId, deliveryDonationId: donation._id }, { $set: { deliveryDonationId: null } });
      return NextResponse.json({ donation: { id: String(donation._id), status: "available" } });
    }

    const nextStatus = action === "picked_up" ? "picked_up" : "delivered";
    const expectedStatus = action === "picked_up" ? "claimed" : "picked_up";
    const timestampField = action === "picked_up" ? "pickedUpAt" : "deliveredAt";
    const donation = await Donation.findOneAndUpdate(
      { _id: donationId, volunteerId, status: expectedStatus },
      { $set: { status: nextStatus, [timestampField]: now }, $push: { statusHistory: { status: nextStatus, changedBy: volunteerId, changedAt: now } } },
      { new: true },
    ).lean();
    if (!donation) return NextResponse.json({ error: "This pickup status has changed or the donation is assigned to another volunteer." }, { status: 409 });
    if (action === "delivered" && donation.familyRequestId) {
      await FamilyFoodRequest.updateOne({ _id: donation.familyRequestId, status: "approved" }, { $set: { status: "fulfilled" } });
    }
    return NextResponse.json({ donation: { id: String(donation._id), status: donation.status } });
  } catch {
    return NextResponse.json({ error: "We couldn’t update this pickup. Please refresh and try again." }, { status: 503 });
  }
}

