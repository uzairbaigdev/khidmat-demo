"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Container from "@/components/ui/Container";

const links = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Who we serve", href: "#who-we-serve" },
  { label: "Get involved", href: "#get-involved" },
];

function BrandMark() {
  return (
    <span className="grid size-10 place-items-center rounded-xl bg-brand-700 text-white shadow-sm" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" className="size-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h16l-1.3 6.1a2 2 0 0 1-2 1.6H7.3a2 2 0 0 1-2-1.6L4 12Z" />
        <path d="M7 9.5c.7-1.7 2.1-2.6 4-2.6 1.3 0 2.3.6 3 1.7.7-1.1 1.7-1.7 3-1.7" />
        <path d="M10 4.8c.7-.9 1.5-1.3 2.7-1.3" />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className="relative z-30 border-b border-slate-200/80 bg-background/90 backdrop-blur-lg">
      <Container className="flex h-[4.5rem] items-center justify-between gap-4">
        <Link href="#top" onClick={closeMenu} className="inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-4" aria-label="KHIDMAT home">
          <BrandMark />
          <span className="text-lg font-extrabold tracking-[0.11em] text-slate-950">KHIDMAT<span className="text-brand-700">.</span></span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {links.map(({ label, href }) => <a key={href} href={href} className="rounded-md py-2 text-sm font-medium text-slate-700 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">{label}</a>)}
          <Link href="/login" className="rounded-md px-1 py-2 text-sm font-semibold text-slate-700 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">Sign in</Link>
          <a href="#get-involved" className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">Donate food</a>
        </nav>

        <button type="button" className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 shadow-sm transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 md:hidden" aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen((value) => !value)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <><path d="m6 6 12 12" /><path d="M18 6 6 18" /></> : <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>}
          </svg>
        </button>
      </Container>

      <AnimatePresence initial={false}>
        {open && <motion.nav id="mobile-navigation" aria-label="Mobile navigation" initial={reduceMotion ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }} transition={{ duration: reduceMotion ? 0 : 0.18 }} className="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-lg md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map(({ label, href }) => <a key={href} href={href} onClick={closeMenu} className="flex min-h-12 items-center rounded-xl px-3 text-sm font-semibold text-slate-800 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">{label}</a>)}
            <Link href="/login" onClick={closeMenu} className="flex min-h-12 items-center rounded-xl px-3 text-sm font-semibold text-slate-800 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">Sign in</Link>
            <a href="#get-involved" onClick={closeMenu} className="mt-1 flex min-h-12 items-center justify-center rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">Donate food</a>
          </Container>
        </motion.nav>}
      </AnimatePresence>
    </header>
  );
}
