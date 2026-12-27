import { Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { PageHero, Section } from "@/components/site";
import { CompanyDetails } from "@/components/company-details";
import { Button } from "@/components/ui/button";
import { getLegalPageAccess } from "@/lib/legal.functions";
import { LEGAL_PAGES, REVIEW_STATUS_LABELS, type LegalPageId } from "@/lib/legal";
import { OG_IMAGE_URL } from "@/lib/site";

export async function loadLegalPage(page: LegalPageId) {
  const access = await getLegalPageAccess({ data: { page } });
  if (!access.visible) throw notFound();
  return access;
}

export function legalHead(page: LegalPageId, description: string) {
  const title = `${LEGAL_PAGES[page].title} — Embeddly`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:image", content: OG_IMAGE_URL },
      { name: "twitter:card", content: "summary_large_image" },
      ...(LEGAL_PAGES[page].status === "approved" ? [] : [{ name: "robots", content: "noindex, nofollow" }]),
    ],
  };
}

/** Marks wording that management or a lawyer has not yet approved. */
export function Pending({ by = "management approval", children }: { by?: string; children: ReactNode }) {
  return <mark className="rounded bg-accent px-1 font-medium text-foreground">[Pending {by}: {children}]</mark>;
}

function ReviewNote({ page }: { page: LegalPageId }) {
  const { status, pending } = LEGAL_PAGES[page];
  return (
    <aside aria-label="Internal review note" className="mb-10 rounded-lg border border-dashed border-primary bg-accent p-5 text-sm">
      <p className="font-semibold text-primary">Internal review note — visible in the preview only, never to students</p>
      <p className="mt-2"><span className="font-medium">Review status:</span> {REVIEW_STATUS_LABELS[status]}</p>
      {status !== "approved" && <p className="mt-1 text-muted-foreground">This page is not available on the live site until it is approved for publication.</p>}
      {pending.length > 0 && (
        <>
          <p className="mt-4 font-medium">Needs confirmation</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            {pending.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </>
      )}
    </aside>
  );
}

export function LegalPage({ page, internal, intro, children }: { page: LegalPageId; internal: boolean; intro: ReactNode; children: ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Embeddly" title={LEGAL_PAGES[page].title}>{intro}</PageHero>
      <Section>
        <div className="max-w-3xl">
          {internal && <ReviewNote page={page} />}
          <div className="space-y-10">
            {children}
            <LegalSection title="Company information">
              <CompanyDetails />
            </LegalSection>
          </div>
        </div>
      </Section>
    </>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-bold text-primary">{title}</h2>
      <div className="mt-4 space-y-3 text-muted-foreground [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_a]:text-primary [&_a]:underline">
        {children}
      </div>
    </section>
  );
}

export function LegalNotFound() {
  return (
    <Section>
      <h1 className="text-3xl font-bold text-primary">Page not found</h1>
      <p className="mt-3 text-muted-foreground">The page you're looking for doesn't exist or has been moved.</p>
      <Button asChild className="mt-6"><Link to="/">Go home</Link></Button>
    </Section>
  );
}

export function LegalError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Section>
      <h1 className="text-3xl font-bold text-primary">This page didn't load</h1>
      <p className="mt-3 text-muted-foreground">Please try again.</p>
      <Button className="mt-6" onClick={() => { router.invalidate(); reset(); }}>Try again</Button>
    </Section>
  );
}
