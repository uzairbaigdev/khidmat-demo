import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { authorizeRoles } from "@/lib/auth/currentUser";
import { getGeminiDonationAdvice } from "@/lib/ai/geminiDonationMatcher";
import { readJsonBody } from "@/lib/http/requestBody";
import { connectToDatabase } from "@/lib/mongodb";
import { matchFoodDonations } from "@/lib/matching/foodDonations";
import Donation from "@/models/Donation";
import FamilyFoodRequest from "@/models/FamilyFoodRequest";
import User from "@/models/User";

export const maxDuration = 30;
const requestSchema = z.object({ requestId: z.string().refine((value) => Types.ObjectId.isValid(value)), consent: z.literal(true) }).strict();

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(request: Request) {
  const access = await authorizeRoles(["family"]);
  if (!access.authorized) return NextResponse.json({ error: "Sign in with your family account to request match assistance." }, { status: access.status });
  const body = await readJsonBody(request, 4 * 1024);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const parsed = requestSchema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: "Review and confirm the data-sharing consent before requesting Gemini assistance." }, { status: 400 });

  try {
    await connectToDatabase();
    const familyRequest = await FamilyFoodRequest.findOne({ _id: parsed.data.requestId, familyId: access.user.id, status: { $in: ["pending", "reviewing"] } }).lean();
    if (!familyRequest) return NextResponse.json({ error: "That active food request could not be found for your account." }, { status: 404 });

    const now = new Date();
    const donations = await Donation.find({ status: "available", pickupEndsAt: { $gte: now }, "location.city": { $regex: `^${escapeRegex(familyRequest.location.city)}$`, $options: "i" } })
      .sort({ pickupStartsAt: 1 }).limit(50)
      .select("foodName description quantity unit imageUrl location.area location.city pickupStartsAt pickupEndsAt").lean();
    const matches = matchFoodDonations(
      [{ id: String(familyRequest._id), mealsRequested: familyRequest.mealsRequested, urgency: familyRequest.urgency, area: familyRequest.location.area, city: familyRequest.location.city }],
      donations.map((donation) => ({
        id: String(donation._id), foodName: donation.foodName, description: donation.description, quantity: donation.quantity, unit: donation.unit,
        imageUrl: donation.imageUrl, area: donation.location.area, city: donation.location.city,
        pickupStartsAt: donation.pickupStartsAt.toISOString(), pickupEndsAt: donation.pickupEndsAt.toISOString(),
      })),
      now,
    );
    if (!matches.length) return NextResponse.json({ advice: { summary: "There are no currently available donations to assess for this request.", recommendations: [] } });
    if (!process.env.GEMINI_API_KEY) return NextResponse.json({ error: "AI match assistance is not configured yet. Add GEMINI_API_KEY to the server environment." }, { status: 503 });

    const cooldown = new Date(now.getTime() - 30_000);
    const quota = await User.findOneAndUpdate(
      { _id: access.user.id, role: "family", isActive: { $ne: false }, $or: [{ lastGeminiMatchAt: null }, { lastGeminiMatchAt: { $lte: cooldown } }] },
      { $set: { lastGeminiMatchAt: now } },
      { new: true },
    ).select("_id").lean();
    if (!quota) return NextResponse.json({ error: "Please wait 30 seconds before requesting more AI match advice." }, { status: 429 });

    const advice = await getGeminiDonationAdvice({ city: familyRequest.location.city, area: familyRequest.location.area, mealsRequested: familyRequest.mealsRequested, urgency: familyRequest.urgency }, matches);
    return NextResponse.json({ advice });
  } catch {
    return NextResponse.json({ error: "Gemini match assistance is temporarily unavailable. Your standard matches are still shown." }, { status: 502 });
  }
}

