import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readSession, SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/mongodb";
import User, { type UserRole } from "@/models/User";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await readSession(token);
  if (!session) return null;

  try {
    await connectToDatabase();
    const account = await User.findById(session.id).select("name role isActive").lean();
    if (!account || account.isActive === false) return null;
    return { id: String(account._id), name: account.name, role: account.role } as const;
  } catch {
    return null;
  }
}

export async function authorizeRoles(allowedRoles: readonly UserRole[]) {
  const user = await getCurrentUser();
  if (!user) return { authorized: false as const, status: 401 as const, user: null };
  if (!allowedRoles.includes(user.role)) return { authorized: false as const, status: 403 as const, user: null };
  return { authorized: true as const, status: 200 as const, user };
}

export async function requireUserRole(role: UserRole) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect(`/dashboard/${user.role}`);
  return user;
}
