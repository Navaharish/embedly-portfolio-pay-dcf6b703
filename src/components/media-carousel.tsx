import { useEffect, useState, type ReactNode } from "react";
import { useSiteContent } from "@/components/site-content-context";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

type MediaCarouselProps = {
  label: string;
  slides: ReactNode[];
  slideClassName?: string;
  autoPlay?: boolean;
  secondsPerPicture?: number;
};

/** Touch-friendly carousel with keyboard controls and an explicit motion stop. */
export function MediaCarousel({ label, slides, slideClassName = "", autoPlay = true, secondsPerPicture }: MediaCarouselProps) {
  const { photoCarouselSeconds } = useSiteContent();
  const rotationSeconds = secondsPerPicture ?? photoCarouselSeconds;
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!api) return;
    const update = () => setCurrent(api.selectedScrollSnap());
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  useEffect(() => {
    if (!autoPlay || slides.length < 2) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, [autoPlay, slides.length]);

  useEffect(() => {
    if (!playing || held || !api) return;
    // A hidden tab keeps its place; rotation carries on when the visitor returns.
    const timer = window.setInterval(() => { if (!document.hidden) api.scrollNext(); }, rotationSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [api, playing, held, rotationSeconds]);

  if (slides.length === 0) return null;

  return (
    <div
      className="media-carousel"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onPlayCapture={() => setPlaying(false)}
      onPointerDown={(event) => {
        if (event.target instanceof Element && event.target.closest("button")) return;
        setPlaying(false);
      }}
      onKeyDownCapture={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") setPlaying(false);
      }}
    >
      <Carousel setApi={setApi} opts={{ align: "start", loop: autoPlay && slides.length > 1 }} aria-label={label}>
        <CarouselContent>
          {slides.map((slide, index) => (
            <CarouselItem key={index} className={slideClassName}>
              {slide}
            </CarouselItem>
          ))}
        </CarouselContent>
        {slides.length > 1 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground" aria-live={playing ? "off" : "polite"}>
              {current + 1} / {slides.length}
            </span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2" onClickCapture={() => setPlaying(false)}>
                <CarouselPrevious className="static size-10 translate-y-0" />
                <CarouselNext className="static size-10 translate-y-0" />
              </div>
            </div>
          </div>
        )}
      </Carousel>
    </div>
  );
}
