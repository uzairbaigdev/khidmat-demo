import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { readJsonBody } from "@/lib/http/requestBody";
import { setUserSession } from "@/lib/auth/cookies";
import User, { PUBLIC_USER_ROLES } from "@/models/User";

const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72).refine((value) => Buffer.byteLength(value, "utf8") <= 72),
  role: z.enum(PUBLIC_USER_ROLES),
}).strict();

export async function POST(request: Request) {
  const body = await readJsonBody(request, 8 * 1024);
  if (!body.ok) return NextResponse.json({ error: body.error }, { status: body.status });
  const parsed = registrationSchema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: "Enter a name, valid email, password of 8–72 UTF-8 bytes, and account role." }, { status: 400 });

  try {
    await connectToDatabase();
    const passwordHash = await hash(parsed.data.password, 12);
    const user = await User.create({ ...parsed.data, passwordHash });
    const sessionUser = { id: user.id, name: user.name, role: user.role as (typeof PUBLIC_USER_ROLES)[number] };
    await setUserSession(sessionUser);
    return NextResponse.json({ user: sessionUser }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    return NextResponse.json({ error: "We could not create your account right now. Please try again." }, { status: 500 });
  }
}
