import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Create account | KHIDMAT",
  description: "Create a donor, volunteer, or family account with KHIDMAT.",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-full flex-1 flex-col bg-gradient-to-b from-brand-50/70 via-background to-background">
      <header className="mx-auto flex w-full max-w-7xl items-center px-4 py-5 sm:px-6 lg:px-8">
        <Link href="/" className="rounded-md text-lg font-extrabold tracking-[0.11em] text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">KHIDMAT<span className="text-brand-700">.</span></Link>
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-md"><AuthForm mode="register" /></div>
      </div>
    </main>
  );
}
