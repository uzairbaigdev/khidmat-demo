import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { readJsonBody } from "@/lib/http/requestBody";
import { authorizeRoles } from "@/lib/auth/currentUser";
import MedicalAssistanceRequest, { MEDICAL_REQUEST_URGENCIES, MEDICAL_SUPPORT_TYPES } from "@/models/MedicalAssistanceRequest";

const createRequestSchema = z.object({
  supportType: z.enum(MEDICAL_SUPPORT_TYPES),
  summary: z.string().trim().min(10).max(800),
  urgency: z.enum(MEDICAL_REQUEST_URGENCIES),
  location: z.object({ area: z.string().trim().min(2).max(100), city: z.string().trim().min(2).max(100) }).strict(),
  contactPhone: z.string().trim().min(7).max(25).regex(/^[+\d][\d\s().-]{5,23}$/, "Enter a valid phone number."),
  coordinationNotes: z.string().trim().max(500).default(""),
}).strict();

export async function GET() {
  const access = await authorizeRoles(["family"]);
  if (!access.authorized) return NextResponse.json({ error: "Sign in with a family account to view medical assistance requests." }, { status: access.status });
  try {
    await connectToDatabase();
    const records = await MedicalAssistanceRequest.find({ familyId: access.user.id }).sort({ createdAt: -1 }).limit(30).lean();
    const requests = records.map((item) => ({ id: String(item._id), supportType: item.supportType, summary: item.summary, urgency: item.urgency, location: item.location, status: item.status, createdAt: item.createdAt, updatedAt: item.updatedAt }));
    return NextResponse.json({ requests });
  } catch { return NextResponse.json({ error: "Your medical assistance requests are temporarily unavailable." }, { status: 503 }); }
}

export async function POST(request: Request) {
  const access = await authorizeRoles(["family"]);
  if (!access.authorized) return NextResponse.json({ error: "Only signed-in family accounts can request medical assistance." }, { status: access.status });
  const body = await readJsonBody(request, 16 * 1024);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const parsed = createRequestSchema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: "Check the support type, request details, location, and contact information." }, { status: 400 });
  try {
    await connectToDatabase();
    const assistanceRequest = await MedicalAssistanceRequest.create({ ...parsed.data, familyId: access.user.id, status: "pending" });
    return NextResponse.json({ request: { id: String(assistanceRequest._id), status: assistanceRequest.status } }, { status: 201 });
  } catch { return NextResponse.json({ error: "We couldn’t save your request. Please try again shortly." }, { status: 503 }); }
}
