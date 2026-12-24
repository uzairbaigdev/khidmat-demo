import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { readJsonBody } from "@/lib/http/requestBody";
import { setUserSession } from "@/lib/auth/cookies";
import User, { USER_ROLES } from "@/models/User";

const loginSchema = z.object({ email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()), password: z.string().min(1).max(72) }).strict();

export async function POST(request: Request) {
  const body = await readJsonBody(request, 8 * 1024);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const parsed = loginSchema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });

  try {
    await connectToDatabase();
    const user = await User.findOne({ email: parsed.data.email }).select("+passwordHash");
    const passwordMatches = user ? await compare(parsed.data.password, user.passwordHash) : false;
    if (!user || !passwordMatches) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    if (user.isActive === false) return NextResponse.json({ error: "This account is disabled. Please contact KHIDMAT support." }, { status: 403 });
    const sessionUser = { id: user.id, name: user.name, role: user.role as (typeof USER_ROLES)[number] };
    await setUserSession(sessionUser);
    return NextResponse.json({ user: sessionUser });
  } catch {
    return NextResponse.json({ error: "We could not sign you in right now. Please try again." }, { status: 500 });
  }
}
