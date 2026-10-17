import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { NAV, RAZORPAY_URL, LINKEDIN_URL, CONTACT_EMAIL, CONTACT_PHONES } from "@/lib/site";
import embeddlyLogo from "@/assets/embeddly-logo.png.asset.json";
import squarootsLogo from "@/assets/squaroots-logo.png.asset.json";

export function RegisterButton({ children = "Register & Pay", variant = "solid" }: { children?: ReactNode; variant?: "solid" | "ghost" }) {
  const base = "inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all";
  const cls = variant === "solid"
    ? `${base} bg-primary text-primary-foreground shadow-glow hover:brightness-110`
    : `${base} border border-border text-foreground hover:bg-accent`;
  return (
    <a href={RAZORPAY_URL} target="_blank" rel="noopener noreferrer" className={cls}>
      {children} <ArrowUpRight className="h-4 w-4" />
    </a>
  );
}

export function Logo() {
  return (
    <Link to="/" aria-label="Embeddly home" className="flex items-center">
      <span className="logo-chip rounded-lg px-2.5 py-1.5">
        <img src={embeddlyLogo.url} alt="Embeddly" className="block h-6 w-auto" />
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="text-sm text-muted-foreground hover:text-foreground" activeProps={{ className: "text-sm text-foreground" }} activeOptions={{ exact: true }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden lg:block"><RegisterButton>Apply Now</RegisterButton></div>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-4 border-t border-border px-5 py-5 lg:hidden">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="text-muted-foreground">{n.label}</Link>
          ))}
          <RegisterButton>Apply Now</RegisterButton>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-muted-foreground">Learn by Building. Build by Doing.</p>
          <div className="mt-3 flex items-center gap-3">
            <img src={squarootsLogo.url} alt="Squaroots" className="h-8 w-auto rounded-md" />
            <span className="text-sm text-muted-foreground">An initiative by Squaroots Technology LLP.</span>
          </div>
          <div className="mt-3 space-y-1 text-sm text-muted-foreground">
            <p><a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-foreground">{CONTACT_EMAIL}</a></p>
            <p>{CONTACT_PHONES.join(" / ")}</p>
          </div>
        </div>
        <div className="flex gap-6 text-sm text-muted-foreground">
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">LinkedIn</a>
          <a href={RAZORPAY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">Register</a>
          <span>© 2026 Squaroots Technology LLP</span>
        </div>
      </div>
    </footer>
  );
}

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="circuit-bg border-b border-border">
      <div className="mx-auto max-w-6xl animate-fade-up px-5 py-20 md:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold md:text-6xl">{title}</h1>
        {children && <div className="mt-6 max-w-2xl text-lg text-muted-foreground">{children}</div>}
      </div>
    </section>
  );
}

export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`mx-auto max-w-6xl px-5 py-16 md:py-24 ${className}`}>{children}</section>;
}

export function CTA() {
  return (
    <Section>
      <div className="circuit-bg rounded-2xl border border-primary/30 bg-card p-10 text-center md:p-16">
        <h2 className="text-3xl font-bold md:text-4xl">Ready to build real hardware?</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Only 18 seats in the first batch. Secure your place in the Hardware Internship Training Program.</p>
        <div className="mt-8 flex justify-center"><RegisterButton /></div>
      </div>
    </Section>
  );
}
