import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { readSession, SESSION_COOKIE_NAME } from "@/lib/auth/session";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ user: null });
  const session = await readSession(token);
  if (!session) {
    cookieStore.delete(SESSION_COOKIE_NAME);
    return NextResponse.json({ user: null });
  }

  try {
    await connectToDatabase();
    const account = await User.findById(session.id).select("name role isActive").lean();
    if (!account || account.isActive === false) {
      cookieStore.delete(SESSION_COOKIE_NAME);
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({ user: { id: String(account._id), name: account.name, role: account.role } });
  } catch {
    return NextResponse.json({ error: "Your session is temporarily unavailable." }, { status: 503 });
  }
}
