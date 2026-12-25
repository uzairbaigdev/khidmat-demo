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
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl">
        <Container className="flex min-h-[4.5rem] items-center justify-between gap-4">
          <Link href="/" className="rounded-md text-lg font-extrabold tracking-[0.11em] text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">KHIDMAT<span className="text-brand-700">.</span></Link>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 sm:inline">{name} <span className="mx-1 text-slate-300">Â·</span> {roleLabel}</span>
            <SignOutButton />
          </div>
        </Container>
      </header>
      <Container>
        <section className="mx-auto max-w-6xl py-9 sm:py-12">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-brand-100 bg-white p-5 shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-24 size-64 rounded-full bg-brand-50 blur-2xl" aria-hidden="true" />
            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.13em] text-brand-800"><span className="size-1.5 rounded-full bg-brand-600" aria-hidden="true" />{roleLabel} workspace</p>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
              <p className="mt-3 max-w-2xl leading-7 text-slate-600">{description}</p>
            </div>
          </div>
          {children}
        </section>
      </Container>
    </main>
  );
}
