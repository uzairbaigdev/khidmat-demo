import type { ReactNode } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SignOutButton from "@/components/auth/SignOutButton";

type DashboardShellProps = {
  name: string;
  roleLabel: string;
  title: string;
  description: string;
  children: ReactNode;
};

export default function DashboardShell({ name, roleLabel, title, description, children }: DashboardShellProps) {
  return (
    <main className="min-h-full flex-1 bg-background pb-12">
      <header className="border-b border-slate-200 bg-white">
        <Container className="flex min-h-[4.5rem] items-center justify-between gap-4">
          <Link href="/" className="rounded-md text-lg font-extrabold tracking-[0.11em] text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">KHIDMAT<span className="text-brand-700">.</span></Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:inline">{name}</span>
            <SignOutButton />
          </div>
        </Container>
      </header>
      <Container>
        <section className="mx-auto max-w-6xl py-9 sm:py-12">
          <div className="rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-amber-50 p-5 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">{roleLabel} workspace</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-700">{description}</p>
          </div>
          {children}
        </section>
      </Container>
    </main>
  );
}
