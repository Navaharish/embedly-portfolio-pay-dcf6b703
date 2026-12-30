import { useEffect, useRef } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export const THEME_STORAGE_KEY = "embeddly-theme";

/** Runs before first paint; dark is the default unless light was explicitly chosen. */
export const THEME_BOOT_SCRIPT = `try{document.documentElement.classList.toggle("dark",localStorage.getItem("${THEME_STORAGE_KEY}")!=="light")}catch(e){document.documentElement.classList.add("dark")}`;

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      // Private browsing: the choice still applies for this visit.
    }
  };
  return (
    <Button type="button" variant="outline" size="icon" onClick={toggle} aria-label="Switch between light and dark theme" className="shrink-0">
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
    </Button>
  );
}

const PULSES = [
  { axis: "x", line: 2, delay: 0, duration: 9 },
  { axis: "x", line: 6, delay: 3.5, duration: 12 },
  { axis: "x", line: 10, delay: 6, duration: 10 },
  { axis: "y", line: 4, delay: 1.5, duration: 11 },
  { axis: "y", line: 11, delay: 5, duration: 13 },
  { axis: "y", line: 17, delay: 8, duration: 10 },
] as const;

/** Animated circuit backdrop, pointer glow and scroll reveal for every page. */
export function SiteMotion() {
  const backdrop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = backdrop.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--px", `${e.clientX}px`);
        el.style.setProperty("--py", `${e.clientY}px`);
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  useEffect(() => {
    const main = document.querySelector("main");
    if (!main || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Web Animations keep React-rendered markup untouched, so hydration never sees a difference.
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          entry.target.animate(
            [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }],
            { duration: 700, easing: "cubic-bezier(.2,.7,.2,1)" },
          );
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    let frame = 0;
    const scan = () => {
      main.querySelectorAll("section").forEach((section) => {
        if (seen.has(section)) return;
        seen.add(section);
        if (section.getBoundingClientRect().top > window.innerHeight * 0.9) io.observe(section);
      });
    };
    scan();
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    mo.observe(main, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={backdrop} className="site-backdrop" aria-hidden="true">
      <div className="site-backdrop-grid" />
      <div className="site-backdrop-orb site-backdrop-orb-a" />
      <div className="site-backdrop-orb site-backdrop-orb-b" />
      <div className="site-backdrop-glow" />
      {PULSES.map((p) => (
        <span
          key={`${p.axis}${p.line}`}
          className={`site-backdrop-pulse site-backdrop-pulse-${p.axis}`}
          style={{ ["--line" as string]: p.line, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }}
        />
      ))}
    </div>
  );
}
