import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { readJsonBody } from "@/lib/http/requestBody";
import { authorizeRoles } from "@/lib/auth/currentUser";
import Donation, { DONATION_UNITS } from "@/models/Donation";

const createDonationSchema = z.object({
  foodName: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(1000),
  quantity: z.coerce.number().int().min(1).max(100_000),
  unit: z.enum(DONATION_UNITS),
  imageUrl: z.string().max(2048).refine((value) => {
    if (/^\/api\/donations\/image\/[a-f0-9]{24}$/i.test(value)) return true;
    try { const parsed = new URL(value); return parsed.protocol === "https:" && parsed.hostname === "res.cloudinary.com"; }
    catch { return false; }
  }),
  imagePublicId: z.string().regex(/^khidmat\/donations\/[A-Za-z0-9_-]+$/).max(255),
  location: z.object({ address: z.string().trim().min(3).max(200), area: z.string().trim().min(2).max(100), city: z.string().trim().min(2).max(100) }).strict(),
  pickupStartsAt: z.iso.datetime(),
  pickupEndsAt: z.iso.datetime(),
}).strict()
  .refine((value) => new Date(value.pickupStartsAt) > new Date(), { path: ["pickupStartsAt"], message: "Pickup time must be in the future." })
  .refine((value) => new Date(value.pickupEndsAt) > new Date(value.pickupStartsAt), { path: ["pickupEndsAt"], message: "Pickup end must be after pickup start." });

export async function GET() {
  const access = await authorizeRoles(["donor", "admin"]);
  if (!access.authorized) return NextResponse.json({ error: "Sign in with a donor or admin account." }, { status: access.status });
  try {
    await connectToDatabase();
    const filter = access.user.role === "admin" ? {} : { donorId: access.user.id };
    const records = await Donation.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    const donations = records.map((record) => ({
      id: String(record._id), foodName: record.foodName, description: record.description, quantity: record.quantity, unit: record.unit,
      imageUrl: record.imageUrl, location: record.location, pickupStartsAt: record.pickupStartsAt, pickupEndsAt: record.pickupEndsAt,
      status: record.status, createdAt: record.createdAt, updatedAt: record.updatedAt,
      statusHistory: (record.statusHistory ?? []).map((event: { status: string; changedAt: Date }) => ({ status: event.status, changedAt: event.changedAt })),
    }));
    return NextResponse.json({ donations });
  } catch { return NextResponse.json({ error: "Donations are temporarily unavailable." }, { status: 503 }); }
}

export async function POST(request: Request) {
  const access = await authorizeRoles(["donor", "admin"]);
  if (!access.authorized) return NextResponse.json({ error: "Only donors and admins can create donations." }, { status: access.status });
  const body = await readJsonBody(request, 16 * 1024);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const parsed = createDonationSchema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: "Check the food details, quantity, location, image, and pickup times." }, { status: 400 });
  try {
    await connectToDatabase();
    const donorId = access.user.id;
    const now = new Date();
    const donation = await Donation.create({ ...parsed.data, donorId, status: "available", statusHistory: [{ status: "available", changedBy: donorId, changedAt: now }] });
    return NextResponse.json({ donation: { id: String(donation._id), status: donation.status } }, { status: 201 });
  } catch { return NextResponse.json({ error: "We couldn’t save this donation. Please try again." }, { status: 503 }); }
}
