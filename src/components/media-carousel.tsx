import { useEffect, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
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
export function MediaCarousel({ label, slides, slideClassName = "", autoPlay = false, secondsPerPicture = 5.5 }: MediaCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);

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
    if (!playing || !api) return;
    const timer = window.setInterval(() => api.scrollNext(), secondsPerPicture * 1000);
    return () => window.clearInterval(timer);
  }, [api, playing, secondsPerPicture]);

  if (slides.length === 0) return null;

  return (
    <div
      className="media-carousel"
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
              {autoPlay && (
                <Button type="button" variant="outline" size="sm" onClick={() => setPlaying((value) => !value)}>
                  {playing ? <Pause /> : <Play />}
                  {playing ? "Pause rotation" : "Play rotation"}
                </Button>
              )}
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
