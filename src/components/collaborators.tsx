import { ArrowUpRight } from "lucide-react";
import { COLLABORATORS } from "@/lib/collaborators";
import { Section } from "@/components/site";

export function Collaborators({ className = "" }: { className?: string }) {
  const single = COLLABORATORS.length === 1;
  return (
    <Section className={className}>
      <p className="text-sm font-semibold text-secondary">
        {single ? "Our industry collaborator" : "Our industry collaborators"}
      </p>
      <h2 className="mt-3 max-w-2xl text-3xl font-bold md:text-4xl">Learn from people who build for a living</h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        The Classic Plan includes a visit to a working robotics facility in Chennai. Tap the card to open their profile.
      </p>
      <div className={`mt-10 grid gap-6 ${single ? "mx-auto max-w-2xl" : "md:grid-cols-2"}`}>
        {COLLABORATORS.map((c) => (
          <div
            key={c.name}
            className="relative flex h-full flex-col rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary"
          >
            <div className="flex h-28 items-center justify-center rounded-md border border-border bg-background px-5">
              <img src={c.logo} alt={c.logoAlt} loading="lazy" className="h-full w-auto max-w-full object-contain" />
            </div>
            <h3 className="mt-5 text-lg font-semibold">{c.name}</h3>
            <p className="mt-1 text-sm text-primary">{c.role}</p>
            <p className="mt-3 text-sm text-muted-foreground">{c.line}</p>
            <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5">
              <a
                href={c.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary after:absolute after:inset-0 after:rounded-lg after:content-['']"
              >
                {c.linkedinLabel} <ArrowUpRight className="h-4 w-4" />
              </a>
              {c.website && (
                <a
                  href={c.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 text-sm text-muted-foreground hover:text-foreground hover:underline"
                >
                  {c.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
