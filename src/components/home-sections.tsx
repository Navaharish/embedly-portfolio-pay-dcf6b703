import { Link } from "@tanstack/react-router";
import { ArrowDown, CalendarDays, MapPin } from "lucide-react";
import { PhotoGallery } from "@/components/cohort-journey";
import { useSiteContent } from "@/components/site-content-context";
import { Button } from "@/components/ui/button";
import { START_DATE, WORKSHOP_NAME } from "@/lib/plans";

/** Home introduction with the editable headline and carousel. */
export function HomeHero() {
  const { home, heroSlides, photoCarouselSeconds } = useSiteContent();
  return (
    <section data-navigation-intro className="engineering-grid relative overflow-hidden border-b border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-5 py-7 sm:gap-10 sm:py-12 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-16">
        <div className="min-w-0">
          <p className="eyebrow">{WORKSHOP_NAME} / Hands-on engineering</p>
          <h1 className="mt-4 text-3xl leading-tight tracking-tight sm:text-5xl lg:text-6xl">{home.headline}{home.highlight && <><br /><span className="text-primary">{home.highlight}</span></>}</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-lg">{home.intro}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => document.getElementById("home-registration")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" })}>
              Start registration <ArrowDown className="size-4" />
            </Button>
            <Button asChild variant="outline" size="lg" className="h-auto min-h-12 whitespace-normal"><Link to="/program">Explore the Program</Link></Button>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground sm:text-sm">
            <span className="flex items-center gap-2"><MapPin className="size-4 text-primary" />Salem, Tamil Nadu</span>
            <span className="flex items-center gap-2"><CalendarDays className="size-4 text-primary" />{START_DATE}</span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">An initiative by Squaroots LLP.</p>
        </div>
        <div className="min-w-0 relative border border-border bg-card p-3">
          <div className="flex justify-between gap-4 px-2 py-3 text-xs uppercase tracking-widest text-muted-foreground"><span>Cohort 1 / Highlights</span><span className="text-primary">Real hardware</span></div>
          <PhotoGallery photos={heroSlides} label="Cohort 1 workshop highlights" priority autoPlay secondsPerPicture={photoCarouselSeconds} slideClassName="basis-full" imageClassName="h-48 sm:h-72 lg:h-80" />
        </div>
      </div>
    </section>
  );
}

/** Home photo gallery with the editable title and images. */
export function HomeGallery() {
  const { home, gallery, photoCarouselSeconds } = useSiteContent();
  return (
    <section aria-labelledby="cohort-gallery-title" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Inside the workshop</p>
            <h2 id="cohort-gallery-title" className="mt-5 text-3xl md:text-5xl">{home.galleryTitle}</h2>
            {home.galleryIntro && <p className="mt-5 max-w-xl text-muted-foreground">{home.galleryIntro}</p>}
          </div>
          <Button asChild variant="outline"><Link to="/experience">Explore the full journey ↗</Link></Button>
        </div>
        <PhotoGallery photos={gallery} label="Cohort 1 photo gallery" autoPlay secondsPerPicture={photoCarouselSeconds} />
      </div>
    </section>
  );
}
