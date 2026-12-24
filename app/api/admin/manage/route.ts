import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { authorizeRoles } from "@/lib/auth/currentUser";
import { readJsonBody } from "@/lib/http/requestBody";
import { connectToDatabase } from "@/lib/mongodb";
import Donation from "@/models/Donation";
import FamilyFoodRequest, { FOOD_REQUEST_STATUSES } from "@/models/FamilyFoodRequest";
import MedicalAssistanceRequest, { MEDICAL_REQUEST_STATUSES } from "@/models/MedicalAssistanceRequest";
import User, { PUBLIC_USER_ROLES } from "@/models/User";

const objectId = z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid record ID.");
// Zod 4 requires each discriminator value to appear only once. Several
// administrator actions share an entity, so validate these strict variants
// with a regular union and narrow them by `entity` / `action` below.
const updateSchema = z.union([
  z.object({ entity: z.literal("user"), id: objectId, action: z.literal("set_role"), role: z.enum(PUBLIC_USER_ROLES) }).strict(),
  z.object({ entity: z.literal("user"), id: objectId, action: z.literal("set_active"), isActive: z.boolean() }).strict(),
  z.object({ entity: z.literal("donation"), id: objectId, action: z.enum(["cancel", "reopen", "mark_delivered"]) }).strict(),
  z.object({ entity: z.literal("food_request"), id: objectId, status: z.enum(FOOD_REQUEST_STATUSES) }).strict(),
  z.object({ entity: z.literal("medical_request"), id: objectId, status: z.enum(MEDICAL_REQUEST_STATUSES) }).strict(),
]);

export async function PATCH(request: Request) {
  const access = await authorizeRoles(["admin"]);
  if (!access.authorized) return NextResponse.json({ error: "Administrator access is required." }, { status: access.status });
  const body = await readJsonBody(request, 8 * 1024);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const parsed = updateSchema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: "Check the record and requested update." }, { status: 400 });

  try {
    await connectToDatabase();
    const action = parsed.data;
    if (action.entity === "user") {
      if (action.id === access.user.id) return NextResponse.json({ error: "You can’t change your own administrator account here." }, { status: 400 });
      const update = action.action === "set_role" ? { role: action.role } : { isActive: action.isActive };
      const user = await User.findOneAndUpdate({ _id: action.id, role: { $ne: "admin" } }, { $set: update }, { new: true }).select("name email role isActive");
      if (!user) return NextResponse.json({ error: "User not found or administrator accounts can’t be changed here." }, { status: 404 });
      return NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role, isActive: user.isActive } });
    }

    if (action.entity === "donation") {
      const now = new Date();
      const update = action.action === "cancel"
        ? { filter: { status: { $in: ["available", "claimed"] } }, set: { status: "cancelled", volunteerId: null }, event: "cancelled" }
        : action.action === "reopen"
          ? { filter: { status: "claimed", pickupEndsAt: { $gte: now } }, set: { status: "available", volunteerId: null, claimedAt: null }, event: "available" }
          : { filter: { status: "picked_up", volunteerId: { $ne: null } }, set: { status: "delivered", deliveredAt: now }, event: "delivered" };
      const donation = await Donation.findOneAndUpdate(
        { _id: action.id, ...update.filter },
        { $set: update.set, $push: { statusHistory: { status: update.event, changedBy: access.user.id, changedAt: now } } },
        { new: true },
      );
      if (!donation) return NextResponse.json({ error: "The donation status changed or this action isn’t available for its current status." }, { status: 409 });
      return NextResponse.json({ donation: { id: String(donation._id), status: donation.status } });
    }

    const transitions: Record<string, string[]> = {
      pending: ["reviewing", "approved", "declined", "cancelled"],
      reviewing: ["approved", "declined", "cancelled"],
      approved: ["fulfilled", "declined", "cancelled"],
      fulfilled: [], declined: [], cancelled: [],
    };
    const currentRequest = action.entity === "food_request"
      ? await FamilyFoodRequest.findById(action.id).select("status").lean()
      : await MedicalAssistanceRequest.findById(action.id).select("status").lean();
    if (!currentRequest) return NextResponse.json({ error: "This assistance request was not found." }, { status: 404 });
    if (!transitions[currentRequest.status]?.includes(action.status)) {
      return NextResponse.json({ error: `A request can’t move from ${currentRequest.status} to ${action.status}.` }, { status: 409 });
    }
    const statusFilter = { _id: action.id, status: currentRequest.status };
    const updatedRequest = action.entity === "food_request"
      ? await FamilyFoodRequest.findOneAndUpdate(statusFilter, { $set: { status: action.status } }, { new: true }).select("_id").lean()
      : await MedicalAssistanceRequest.findOneAndUpdate(statusFilter, { $set: { status: action.status } }, { new: true }).select("_id").lean();
    if (!updatedRequest) return NextResponse.json({ error: "This request changed while you were updating it. Refresh and try again." }, { status: 409 });
    return NextResponse.json({ request: { id: action.id, status: action.status } });
  } catch {
    return NextResponse.json({ error: "We couldn’t save this management update. Please refresh and try again." }, { status: 503 });
  }
}


