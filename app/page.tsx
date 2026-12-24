import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Container from "@/components/ui/Container";
import Card from "@/components/ui/Card";
import Reveal from "@/components/motion/Reveal";

const roles = [
  {
    number: "01",
    title: "Food donors",
    description: "Share safe, surplus food from your restaurant, organization, or home.",
    icon: <><path d="M4 12h16l-1.3 6.1a2 2 0 0 1-2 1.6H7.3a2 2 0 0 1-2-1.6L4 12Z" /><path d="M7 9.5c.7-1.7 2.1-2.6 4-2.6 1.3 0 2.3.6 3 1.7.7-1.1 1.7-1.7 3-1.7" /></>,
  },
  {
    number: "02",
    title: "Volunteers",
    description: "Help collect donations and deliver them to families who need support.",
    icon: <><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /><path d="m9 12 2 2 4-4" /></>,
  },
  {
    number: "03",
    title: "Families",
    description: "Privately request food or medical assistance through one clear channel.",
    icon: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1" /><path d="M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6V20" /></>,
  },
];

const steps = [
  { number: "01", title: "A donor shares food", text: "Food details, quantity, pickup place, and time are posted." },
  { number: "02", title: "A volunteer claims it", text: "A volunteer chooses an available pickup and coordinates collection." },
  { number: "03", title: "Food is delivered", text: "The volunteer takes the donation to a family in need." },
  { number: "04", title: "Status is updated", text: "The delivery is marked complete so everyone can follow its progress." },
];

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10h12M10 4l6 6-6 6" /></svg>;
}

function HeroIllustration() {
  return (
    <div className="relative mx-auto min-h-[390px] w-full max-w-[510px] overflow-hidden rounded-[2rem] border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-amber-50 sm:min-h-[460px]">
      <div className="absolute inset-0 opacity-40" aria-hidden="true" style={{ backgroundImage: "radial-gradient(#8fc9a4 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
      <div className="absolute left-1/2 top-1/2 grid size-52 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-brand-200 bg-white/80 shadow-[0_24px_70px_rgba(20,107,61,0.14)] sm:size-60">
        <div className="grid size-40 place-items-center rounded-full border-[10px] border-brand-50 bg-gradient-to-br from-amber-50 to-white shadow-inner sm:size-48">
          <svg viewBox="0 0 96 96" className="size-20 text-brand-700 sm:size-24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 49h60l-6 24H24l-6-24Z" fill="#d8f2e1" />
            <path d="M27 45c2-10 10-15 21-15s19 5 21 15" />
            <path d="M48 29c0-8 5-13 12-16M46 31c-6-5-12-5-17-2" />
            <path d="M33 56h30M38 64h20" />
          </svg>
        </div>
      </div>

      <div className="absolute left-3 top-5 flex items-center gap-2.5 rounded-2xl border border-white bg-white/95 p-3 shadow-lg sm:left-6 sm:top-7 sm:p-3.5">
        <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16l-1.3 6H5.3L4 12Z" /><path d="M7 9c1-2 3-3 5-2s3 1 5 0" /></svg></span>
        <span><span className="block text-xs font-bold text-slate-900 sm:text-sm">Donor</span><span className="block text-[10px] text-slate-600 sm:text-xs">Shares surplus food</span></span>
      </div>

      <div className="absolute right-3 top-[42%] flex items-center gap-2.5 rounded-2xl border border-white bg-white/95 p-3 shadow-lg sm:right-6 sm:p-3.5">
        <span className="grid size-9 place-items-center rounded-xl bg-amber-50 text-amber-700"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" /><path d="m9 12 2 2 4-4" /></svg></span>
        <span><span className="block text-xs font-bold text-slate-900 sm:text-sm">Volunteer</span><span className="block text-[10px] text-slate-600 sm:text-xs">Collects and delivers</span></span>
      </div>

      <div className="absolute bottom-5 left-5 flex items-center gap-2.5 rounded-2xl border border-white bg-white/95 p-3 shadow-lg sm:bottom-7 sm:left-8 sm:p-3.5">
        <span className="grid size-9 place-items-center rounded-xl bg-rose-50 text-rose-700"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M17 11a3 3 0 1 0 0-6M18 14a5 5 0 0 1 3 4.6V20" /></svg></span>
        <span><span className="block text-xs font-bold text-slate-900 sm:text-sm">Family</span><span className="block text-[10px] text-slate-600 sm:text-xs">Receives support</span></span>
      </div>

      <div className="absolute left-1/2 top-6 -translate-x-1/2 rounded-full border border-brand-100 bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-800 shadow-sm sm:top-8 sm:text-[11px]">A community connection</div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-brand-800 focus:shadow-lg">Skip to content</a>
      <div id="top"><Navbar /></div>

      <main id="main-content">
        <section className="relative overflow-hidden border-b border-brand-100/70">
          <div className="pointer-events-none absolute -right-40 -top-48 size-[34rem] rounded-full bg-brand-100/60 blur-3xl" aria-hidden="true" />
          <Container className="relative grid items-center gap-10 py-14 sm:py-20 lg:min-h-[650px] lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-20">
            <div className="relative z-10">
              <Reveal>
                <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/85 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-800 shadow-sm sm:text-sm">
                  <span className="size-2 rounded-full bg-brand-600" aria-hidden="true" /> Food and care, connected
                </p>
              </Reveal>
              <Reveal delay={0.08}>
                <h1 className="max-w-2xl text-[clamp(2.8rem,9vw,5.4rem)] font-extrabold leading-[0.98] tracking-[-0.065em] text-slate-950">Turning surplus food into <span className="text-brand-700">community care.</span></h1>
              </Reveal>
              <Reveal delay={0.16}>
                <p className="mt-6 max-w-xl text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">KHIDMAT brings food donors, volunteers, and families in need together—so good food can reach the people who need it.</p>
              </Reveal>
              <Reveal delay={0.22}>
                <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
                  <a href="#get-involved" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-bold text-white shadow-md shadow-brand-700/15 transition hover:-translate-y-0.5 hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">Be part of the change <ArrowIcon /></a>
                  <a href="#how-it-works" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800 transition hover:border-brand-600 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">See how it works <ArrowIcon /></a>
                </div>
              </Reveal>
              <p className="mt-7 text-sm font-medium text-slate-600">Designed to start in Karachi and grow with the community.</p>
            </div>
            <Reveal delay={0.12} className="w-full">
              <HeroIllustration />
            </Reveal>
          </Container>
        </section>

        <section id="who-we-serve" className="scroll-mt-20 py-16 sm:py-20 lg:py-24">
          <Container>
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-700">One platform, shared purpose</p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">A simple way to show up for each other.</h2>
                <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">Khidmat helps coordinate practical support between people with resources and people who need them.</p>
              </div>
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {roles.map((role, index) => <Reveal key={role.title} delay={index * 0.08}>
                <Card interactive className="h-full">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{role.icon}</svg></span>
                    <span className="font-mono text-xs font-semibold tracking-widest text-slate-400">{role.number}</span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-slate-950">{role.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{role.description}</p>
                </Card>
              </Reveal>)}
            </div>
          </Container>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-y border-slate-200 bg-white/75 py-16 sm:py-20 lg:py-24">
          <Container>
            <Reveal>
              <div className="max-w-2xl">
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-700">From extra food to useful help</p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">A clear path from donation to delivery.</h2>
                <p className="mt-4 text-base leading-7 text-slate-600">Each step keeps donors, volunteers, and coordinators informed about what happens next.</p>
              </div>
            </Reveal>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => <li key={step.number} className="h-full">
                <Reveal delay={index * 0.06} className="h-full">
                  <div className="relative h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="font-mono text-sm font-bold text-brand-700">{step.number}</p>
                    <h3 className="mt-4 text-lg font-bold text-slate-950">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{step.text}</p>
                  </div>
                </Reveal>
              </li>)}
            </ol>
          </Container>
        </section>

        <section id="get-involved" className="scroll-mt-20 py-16 sm:py-20 lg:py-24">
          <Container>
            <Reveal>
              <div className="relative overflow-hidden rounded-[2rem] bg-brand-800 px-6 py-10 text-white shadow-xl shadow-brand-800/10 sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-14">
                <div className="pointer-events-none absolute -right-12 -top-28 size-72 rounded-full border border-white/10" aria-hidden="true" />
                <div className="relative max-w-2xl">
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-100">Get involved</p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Small acts can make a real difference.</h2>
                  <p className="mt-4 max-w-xl leading-7 text-brand-50">Whether you can share food, help with a delivery, or need support, there is a place for you in this community.</p>
                </div>
                <div className="relative mt-7 flex flex-col gap-3 min-[440px]:flex-row lg:mt-0 lg:shrink-0">
                  <Link href="#who-we-serve" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-5 text-sm font-bold text-brand-800 transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-800">Explore ways to help</Link>
                  <Link href="#top" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/35 px-5 text-sm font-bold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Back to top</Link>
                </div>
              </div>
            </Reveal>
          </Container>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white/70 py-7">
        <Container className="flex flex-col gap-2 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-bold tracking-[0.12em] text-slate-900">KHIDMAT<span className="text-brand-700">.</span></p>
          <p>Connecting donors, volunteers, and families in need.</p>
        </Container>
      </footer>
    </>
  );
}
