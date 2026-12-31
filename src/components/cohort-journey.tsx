import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Plus, Minus, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cohortStages, cohortGroup, readingProgress, galleryIndex, type CohortPhoto } from '@/lib/cohort';
import { useSiteContent } from '@/components/site-content-context';

/** A photo with the optional framing the administrator can set. */
export type GalleryPhoto = CohortPhoto & { fit?: 'contain' | 'cover' | undefined; x?: number | undefined; y?: number | undefined; padding?: number | undefined };

export function photoFrameStyle(photo: GalleryPhoto): CSSProperties {
  return { objectFit: photo.fit ?? 'contain', objectPosition: `${photo.x ?? 50}% ${photo.y ?? 50}%`, padding: `${photo.padding ?? 0}px` };
}
import { MediaCarousel } from '@/components/media-carousel';
import { useFirstVisibleVideoAutoplay } from '@/components/video-autoplay';

export function PhotoGallery({ photos, label, priority = false, autoPlay = true, secondsPerPicture, slideClassName = "sm:basis-1/2 lg:basis-1/3", imageClassName = "aspect-[4/3]" }: { photos: GalleryPhoto[]; label: string; priority?: boolean; autoPlay?: boolean; secondsPerPicture?: number; slideClassName?: string; imageClassName?: string }) {
  const { photoCarouselSeconds } = useSiteContent();
  const [selected, setSelected] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const restore = useRef(0);
  const photo = selected === null ? undefined : photos[selected];
  function move(direction: number) { setSelected(index => index === null ? null : galleryIndex(index, direction, photos.length)); }
  const slides = photos.map((image, index) => <figure key={`${image.url}-${index}`} className="min-w-0">
    <button ref={element => { triggers.current[index] = element; }} className="photo-button focus-visible:ring-2 focus-visible:ring-primary" aria-label={`Open photo: ${image.caption}`} onClick={() => { restore.current = index; setSelected(index); }}>
      <img
        src={image.url}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={index === 0 && priority ? "eager" : "lazy"}
        fetchPriority={index === 0 && priority ? "high" : index === 0 ? "auto" : "low"}
        className={`${imageClassName} w-full`}
        style={photoFrameStyle(image)}
      />
    </button>
    <figcaption className="mt-3 flex justify-between gap-3 text-xs text-muted-foreground"><span>{image.caption}</span><span aria-hidden="true">↗</span></figcaption>
  </figure>);
  const single = slides[0];
  return <>
    {photos.length > 1 ? <MediaCarousel label={label} slides={slides} autoPlay={autoPlay} secondsPerPicture={secondsPerPicture ?? photoCarouselSeconds} slideClassName={slideClassName} /> : single ? <div>{single}</div> : null}
    <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}>
      <DialogContent className="lightbox-content" onCloseAutoFocus={event => { event.preventDefault(); triggers.current[restore.current]?.focus(); }} onKeyDown={event => { if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); } if (event.key === 'ArrowRight') { event.preventDefault(); move(1); } }}>
        <DialogTitle>{label}</DialogTitle>
        <DialogDescription>{photo?.caption} · {(selected ?? 0) + 1} / {photos.length}</DialogDescription>
        {photo && <img src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} className="min-h-0 flex-1 object-contain" />}
        <div className="flex items-center justify-center gap-5">
          <Button variant="outline" onClick={() => move(-1)} disabled={photos.length < 2} aria-label="Previous photo"><ChevronLeft />Previous</Button>
          <Button variant="outline" onClick={() => move(1)} disabled={photos.length < 2} aria-label="Next photo">Next<ChevronRight /></Button>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}

export function CohortVoices() {
  const { videos } = useSiteContent();
  const carousel = useRef<HTMLDivElement>(null);
  useFirstVisibleVideoAutoplay(carousel, videos.map(video => video.url).join('|'));
  if (videos.length === 0) return null;
  const slides = videos.map(video => <figure key={video.id} className="overflow-hidden rounded-xl border border-border bg-card">
    <video controls playsInline preload="none" {...(video.poster ? { poster: video.poster } : {})} aria-label={video.title} className="aspect-[9/16] w-full bg-muted object-contain">
      <source src={video.url} type="video/mp4" />Your browser does not support this video.
    </video>
    <figcaption className="flex items-center gap-2 border-t border-border px-4 py-4 text-sm"><Play className="size-3 text-primary" />{video.title}</figcaption>
  </figure>);
  return <section aria-labelledby="cohort-voices-title" className="mx-auto max-w-6xl px-5 py-16">
    <p className="eyebrow">Student feedback</p>
    <h2 id="cohort-voices-title" className="mt-5 text-3xl md:text-5xl">Voices of Cohort 1</h2>
    <p className="mt-5 max-w-xl text-muted-foreground">Hear the experience directly from the students who took part.</p>
    <div className="mt-10" ref={carousel}><MediaCarousel label="Student feedback videos" slides={slides} slideClassName="sm:basis-1/2" /></div>
    <div className="mt-8"><Button asChild><Link to="/enrol" hash="enrol-registration">Enrol Now <ArrowUpRight /></Link></Button></div>
  </section>;
}

export function CohortTimelinePreview() {
  const [active, setActive] = useState(cohortStages[0]?.id ?? '');
  const stageRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      const id = visible[0]?.target.getAttribute('data-stage');
      if (id) setActive(id);
    }, { rootMargin: '-20% 0px -55% 0px', threshold: 0 });
    stageRefs.current.forEach(element => { if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, []);
  const activeIndex = Math.max(0, cohortStages.findIndex(stage => stage.id === active));
  const activeStage = cohortStages[activeIndex];
  if (!activeStage) return null;
  return <div className="mt-10">
    <div
      className="home-timeline"
      role="group"
      aria-label="Cohort 1 four-stage timeline"
      style={{ '--timeline-progress': String(activeIndex / Math.max(1, cohortStages.length - 1)) } as CSSProperties}
    >
      {cohortStages.map((stage, index) => <button
        key={stage.id}
        ref={element => { stageRefs.current[index] = element; }}
        type="button"
        data-stage={stage.id}
        data-active={active === stage.id}
        className="home-timeline-stage"
        aria-pressed={active === stage.id}
        onClick={() => setActive(stage.id)}
      >
        <span className="home-timeline-number">{stage.number}</span>
        <span className="min-w-0 text-left">
          <span className="block text-lg font-semibold">{stage.title}</span>
          <span className="mt-1 block text-sm text-muted-foreground">{stage.tagline}</span>
        </span>
      </button>)}
    </div>
    <div className="mt-6 rounded-lg border border-border bg-card p-5">
      <p className="text-xs font-semibold uppercase tracking-[.15em] text-primary">Stage {activeStage.number}</p>
      <p className="mt-3 leading-relaxed text-muted-foreground">{activeStage.description}</p>
      <Button asChild variant="outline" className="mt-5"><Link to="/experience">Explore the full journey</Link></Button>
    </div>
  </div>;
}

export function CohortJourney() {
  const { gallery, home } = useSiteContent();
  const [active, setActive] = useState('foundations');
  const [expanded, setExpanded] = useState<string[]>(['foundations']);
  const [progress, setProgress] = useState(0);
  const timeline = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      const id = visible[0]?.target.id;
      if (id) setActive(id);
    }, { rootMargin: '-15% 0px -55% 0px', threshold: 0 });
    stageRefs.current.forEach(element => { if (element) observer.observe(element); });
    let frame = 0;
    function measure() { frame = 0; const rect = timeline.current?.getBoundingClientRect(); if (rect) setProgress(readingProgress(rect.top, rect.height, window.innerHeight)); }
    function schedule() { if (!frame) frame = requestAnimationFrame(measure); }
    const resize = new ResizeObserver(schedule);
    if (timeline.current) resize.observe(timeline.current);
    window.addEventListener('scroll', schedule, { passive: true }); window.addEventListener('resize', schedule); schedule();
    return () => { observer.disconnect(); resize.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame); };
  }, []);
  function select(id: string) {
    setActive(id); setExpanded(previous => previous.includes(id) ? previous : [...previous, id]);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }));
  }
  function toggle(id: string) { setExpanded(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]); }
  return <>
    <section className="engineering-grid border-b border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-24">
        <div><p className="eyebrow">Embeddly / Cohort 01</p><h1 className="editorial-title mt-8">FROM LEARNING<br />TO <span className="text-primary">BUILDING.</span></h1><p className="mt-7 max-w-lg text-lg leading-relaxed text-muted-foreground">A hands-on journey where students explore electronics, develop ideas, build prototypes and fabricate their own PCBs.</p><Button className="mt-9" size="lg" onClick={() => select('foundations')}>EXPLORE THE JOURNEY <ArrowDown className="size-4" /></Button><p className="mt-8 text-xs text-muted-foreground">A real cohort. Real experiments. Real hardware.</p></div>
        <div><PhotoGallery photos={[cohortGroup]} label="Cohort 1" priority /></div>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-5 py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6"><div><p className="eyebrow">The engineering journey</p><h2 className="mt-4 text-3xl tracking-tight md:text-5xl">Four stages. A new way to think.</h2></div><p className="max-w-sm text-sm leading-relaxed text-muted-foreground">From understanding a component to creating a board. Follow the process, one stage at a time.</p></div>
      <nav aria-label="Journey stages" className="sticky top-0 z-30 border border-border bg-background/95 p-3 backdrop-blur-md">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{cohortStages.map(stage => <Button key={stage.id} variant="ghost" className={`h-auto justify-start whitespace-normal py-3 text-left ${active === stage.id ? 'bg-accent text-primary' : 'text-muted-foreground'}`} aria-current={active === stage.id ? 'step' : undefined} onClick={() => select(stage.id)}><span className="mr-2 text-xs">{stage.number}</span>{stage.short}</Button>)}</div>
        <div className="mt-2 h-0.5 bg-border" role="progressbar" aria-label="Journey reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><div className="h-full bg-primary" style={{ width: `${progress}%` }} /></div>
      </nav>
      <div ref={timeline} className="mt-6">{cohortStages.map((stage, index) => {
        const open = expanded.includes(stage.id);
        return <article key={stage.id} id={stage.id} ref={element => { stageRefs.current[index] = element; }} className="journey-stage" data-active={active === stage.id}>
          <button className="stage-number" aria-label={`Go to stage ${stage.number}: ${stage.title}`} onClick={() => select(stage.id)}>{stage.number}</button>
          <div className="flex items-start justify-between gap-3"><div><p className="mb-3 text-xs uppercase tracking-[.15em] text-primary">Stage {stage.number}</p><h3 className="text-2xl tracking-tight md:text-4xl">{stage.title}</h3><p className="mt-3 text-muted-foreground">{stage.tagline}</p></div><Button variant="outline" size="icon" className="shrink-0" aria-label={`${open ? 'Collapse' : 'Expand'} ${stage.title}`} aria-expanded={open} aria-controls={`details-${stage.id}`} onClick={() => toggle(stage.id)}>{open ? <Minus /> : <Plus />}</Button></div>
          <div id={`details-${stage.id}`} className="stage-details" data-open={open} inert={!open} aria-hidden={!open}><div><p className="mt-7 max-w-2xl leading-relaxed text-muted-foreground">{stage.description}</p><div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr]"><div><h4 className="mb-4 text-xs uppercase tracking-[.14em] text-foreground">At the workbench</h4><ul className="space-y-3">{stage.activities.map(activity => <li key={activity} className="flex gap-3 text-sm leading-relaxed text-muted-foreground"><span className="text-primary" aria-hidden="true">↗</span>{activity}</li>)}</ul><div className="mt-7 border-l-2 border-primary bg-card p-5"><p className="text-xs uppercase tracking-[.14em] text-primary">The outcome</p><p className="mt-3 text-sm leading-relaxed">{stage.outcome}</p></div></div><div>{stage.photos.length > 0 ? <PhotoGallery photos={stage.photos} label={stage.title} /> : <div className="engineering-grid flex min-h-56 flex-col justify-center border border-border p-8"><p className="text-xs uppercase tracking-widest text-muted-foreground">The thinking process</p><p className="mt-6 text-2xl leading-relaxed">Observe a problem.<br />Explore possibilities.<br /><span className="text-primary">Plan a solution.</span></p></div>}</div></div></div></div>
        </article>;
      })}</div>
    </section>
    <section aria-labelledby="journey-gallery-title" className="border-y border-border bg-card"><div className="mx-auto max-w-6xl px-5 py-12"><p className="eyebrow">Inside the workshop</p><h2 id="journey-gallery-title" className="mt-4 text-3xl md:text-5xl">{home.galleryTitle}</h2><div className="mt-8"><PhotoGallery photos={gallery} label="Cohort 1 photo gallery" /></div></div></section>
    <CohortVoices />
    <section className="engineering-grid border-t border-border"><div className="mx-auto max-w-6xl px-5 py-20"><p className="eyebrow">Make something real</p><h2 className="mt-6 max-w-4xl text-4xl leading-tight tracking-tight md:text-6xl">DON'T JUST LEARN ELECTRONICS.<br /><span className="text-primary">BUILD SOMETHING REAL.</span></h2><p className="mt-6 max-w-2xl leading-relaxed text-muted-foreground">From understanding your first electronic component to designing and fabricating your own PCB, experience the complete journey of building an electronic product.</p><Button asChild size="lg" className="mt-8"><Link to="/program">EXPLORE EMBEDDLY<ArrowUpRight className="size-4" /></Link></Button></div></section>
  </>;
}
