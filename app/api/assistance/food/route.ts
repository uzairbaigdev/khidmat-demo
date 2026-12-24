import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { readJsonBody } from "@/lib/http/requestBody";
import { authorizeRoles } from "@/lib/auth/currentUser";
import FamilyFoodRequest, { FOOD_REQUEST_URGENCIES } from "@/models/FamilyFoodRequest";

const createRequestSchema = z.object({
  householdSize: z.coerce.number().int().min(1).max(30),
  mealsRequested: z.coerce.number().int().min(1).max(500),
  urgency: z.enum(FOOD_REQUEST_URGENCIES),
  location: z.object({ area: z.string().trim().min(2).max(100), city: z.string().trim().min(2).max(100) }).strict(),
  deliveryAddress: z.string().trim().min(5).max(200),
  contactPhone: z.string().trim().min(7).max(25).regex(/^[+\d][\d\s().-]{5,23}$/, "Enter a valid phone number."),
  dietaryNotes: z.string().trim().max(500).default(""),
  notes: z.string().trim().max(1000).default(""),
}).strict();

export async function GET() {
  const access = await authorizeRoles(["family"]);
  if (!access.authorized) return NextResponse.json({ error: "Sign in with a family account to view assistance requests." }, { status: access.status });
  try {
    await connectToDatabase();
    const records = await FamilyFoodRequest.find({ familyId: access.user.id }).sort({ createdAt: -1 }).limit(30).lean();
    const requests = records.map((item) => ({ id: String(item._id), householdSize: item.householdSize, mealsRequested: item.mealsRequested, urgency: item.urgency, location: item.location, deliveryAddress: item.deliveryAddress, dietaryNotes: item.dietaryNotes, notes: item.notes, status: item.status, createdAt: item.createdAt, updatedAt: item.updatedAt }));
    return NextResponse.json({ requests });
  } catch { return NextResponse.json({ error: "Your assistance requests are temporarily unavailable." }, { status: 503 }); }
}

export async function POST(request: Request) {
  const access = await authorizeRoles(["family"]);
  if (!access.authorized) return NextResponse.json({ error: "Only signed-in family accounts can request food assistance." }, { status: access.status });
  const body = await readJsonBody(request, 16 * 1024);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const parsed = createRequestSchema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: "Check the household, meal, location, and contact details and try again." }, { status: 400 });
  try {
    await connectToDatabase();
    const assistanceRequest = await FamilyFoodRequest.create({ ...parsed.data, familyId: access.user.id, status: "pending" });
    return NextResponse.json({ request: { id: String(assistanceRequest._id), status: assistanceRequest.status } }, { status: 201 });
  } catch { return NextResponse.json({ error: "We couldn’t save your request. Please try again shortly." }, { status: 503 }); }
}
