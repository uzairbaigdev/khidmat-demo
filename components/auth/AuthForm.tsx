"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";

type AuthMode = "login" | "register";
type AccountRole = "donor" | "volunteer" | "family";
type AuthenticatedRole = AccountRole | "admin";

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const registering = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AccountRole>("family");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const response = await fetch(`/api/auth/${registering ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registering ? { name, email, password, role } : { email, password }),
      });
      const result: { error?: string; user?: { role: AuthenticatedRole } } = await response.json();

      if (!response.ok || !result.user) {
        setError(result.error ?? "We couldn’t complete that request. Please try again.");
        return;
      }

      router.replace(`/dashboard/${result.user.role}`);
      router.refresh();
    } catch {
      setError("We couldn’t reach KHIDMAT right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="w-full p-5 shadow-lg shadow-slate-900/5 sm:p-8">
      <div className="mb-7">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-700">KHIDMAT account</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{registering ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{registering ? "Join the community connecting food with people who need support." : "Sign in to continue with your KHIDMAT account."}</p>
      </div>

      <form onSubmit={submit} className="grid gap-5">
        {registering && <>
          <TextField id="name" label="Full name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required />
          <div className="grid gap-1.5">
            <label htmlFor="role" className="text-sm font-medium text-slate-800">How would you like to participate?</label>
            <select id="role" name="role" value={role} onChange={(event) => setRole(event.target.value as AccountRole)} className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-950 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20">
              <option value="family">Request family support</option>
              <option value="donor">Donate food</option>
              <option value="volunteer">Volunteer for pickups</option>
            </select>
            <p className="text-sm text-slate-600">Administrator accounts are created by developers through the backend.</p>
          </div>
        </>}

        <TextField id="email" label="Email address" name="email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required />
        <TextField id="password" label="Password" name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} minLength={registering ? 8 : 1} maxLength={72} hint={registering ? "Use at least 8 characters." : undefined} required />

        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-800">{error}</p>}

        <Button type="submit" size="lg" disabled={pending} aria-busy={pending} className="w-full">
          {pending ? "Please wait…" : registering ? "Create account" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        {registering ? "Already have an account? " : "New to KHIDMAT? "}
        <Link href={registering ? "/login" : "/register"} className="font-bold text-brand-700 underline decoration-brand-200 underline-offset-4 hover:text-brand-800">{registering ? "Sign in" : "Create an account"}</Link>
      </p>
    </Card>
  );
}
