import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { START_DATE, WORKSHOP_NAME } from "@/lib/plans";
import { NAV, LINKEDIN_URL } from "@/lib/site";
import { approvedLegalPages } from "@/lib/legal";
import { CompanyDetails } from "@/components/company-details";
import { PrivacyPolicyDialog } from "@/components/privacy-policy";
import embeddlyLogo from "@/assets/embeddly-logo.png.asset.json";
import embeddlyLogoDark from "@/assets/embeddly-final-logo.png.asset.json";
import { ThemeToggle } from "@/components/site-motion";
import squarootsLogo from "@/assets/squaroots-logo.png.asset.json";
import { Button } from "@/components/ui/button";

export function RegisterButton({ children = "Enrol Now", variant = "solid" }: { children?: ReactNode; variant?: "solid" | "ghost" }) {
  return (
    <Button asChild variant={variant === "solid" ? "default" : "outline"} size="lg" className="h-auto min-h-12 whitespace-normal text-center font-semibold">
    <Link to="/enrol" hash="enrol-registration">
      {children} <ArrowUpRight className="h-4 w-4" />
    </Link>
    </Button>
  );
}

export function Logo() {
  return (
    <Link to="/" aria-label="Embeddly home" className="flex items-center">
      <img src={embeddlyLogo.url} alt="Embeddly" className="block h-8 w-auto mix-blend-multiply dark:hidden" width={550} height={136} />
      <img src={embeddlyLogoDark.url} alt="Embeddly" className="hidden h-8 w-auto dark:block" width={550} height={136} />
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let previous = window.scrollY;
    const onScroll = () => {
      const next = window.scrollY;
      setHidden(next > 100 && next > previous);
      previous = next;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header data-testid="site-header" data-hidden={hidden && !open} onFocusCapture={() => setHidden(false)} className={`sticky top-0 z-40 border-b border-border bg-background transition-transform motion-reduce:transition-none focus-within:translate-y-0 ${hidden && !open ? "-translate-y-full" : "translate-y-0"}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <nav className="hidden items-center gap-4 lg:flex xl:gap-6">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="whitespace-nowrap text-sm text-muted-foreground hover:text-primary" activeProps={{ className: "whitespace-nowrap text-sm font-semibold text-primary" }} activeOptions={{ exact: true }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <RegisterButton>Enrol Now</RegisterButton>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} aria-controls="mobile-navigation">
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav id="mobile-navigation" className="flex flex-col gap-4 border-t border-border px-5 py-5 lg:hidden">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="text-muted-foreground">{n.label}</Link>
          ))}
          <RegisterButton>Enrol Now</RegisterButton>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-muted-foreground">Learn by Building. Build by Doing.</p>
          <div className="mt-3 flex items-center gap-3">
            <img src={squarootsLogo.url} alt="Squaroots" className="h-8 w-auto rounded-md" />
            <span className="text-sm text-muted-foreground">An initiative by Squaroots LLP.</span>
          </div>
          <CompanyDetails className="mt-4 max-w-xl" />
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">LinkedIn</a>
          <Link to="/enrol" className="hover:text-foreground">Enrol</Link>
          <Link to="/kits" className="hover:text-foreground">Embedded Kits</Link>
          {approvedLegalPages().map((page) => (
            page.path === "/privacy"
              ? <PrivacyPolicyDialog key={page.path} className="hover:text-foreground" />
              : <Link key={page.path} to={page.path} className="hover:text-foreground">{page.title}</Link>
          ))}
          <span>© 2026 Squaroots LLP</span>
        </div>
      </div>
    </footer>
  );
}

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="engineering-grid border-b border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-6 max-w-4xl text-4xl font-bold tracking-tight text-foreground md:text-6xl">{title}</h1>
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
    <section className="border-t border-border bg-accent">
      <div className="mx-auto max-w-6xl px-5 py-14 text-center md:py-20">
        <h2 className="text-3xl font-bold text-primary md:text-4xl">Ready to build real hardware?</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{WORKSHOP_NAME} in Salem · {START_DATE}.</p>
        <div className="mt-8 flex justify-center"><RegisterButton /></div>
      </div>
    </section>
  );
}
