import { useEffect, type ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MediaCarousel } from "@/components/media-carousel";
import { SiteContentProvider } from "@/components/site-content-context";
import { defaultSiteContent } from "@/lib/site-content";

const api = vi.hoisted(() => ({
  scrollNext: vi.fn(), selectedScrollSnap: () => 0, on: vi.fn(), off: vi.fn(),
}));
vi.mock("@/components/ui/carousel", () => ({
  Carousel: ({ setApi, children }: { setApi: (value: typeof api) => void; children: ReactNode }) => {
    useEffect(() => { setApi(api); }, [setApi]);
    return <div>{children}</div>;
  },
  CarouselContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  CarouselItem: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  CarouselPrevious: () => <button>Previous slide</button>,
  CarouselNext: () => <button>Next slide</button>,
}));

afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); });

describe("photo rotation timing", () => {
  it("starts every carousel at three seconds by default and honors the admin speed", () => {
    vi.useFakeTimers();
    const view = render(<MediaCarousel label="Photos" slides={["A", "B"]} />);
    act(() => { vi.advanceTimersByTime(2999); });
    expect(api.scrollNext).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(api.scrollNext).toHaveBeenCalledTimes(1);
    view.rerender(<SiteContentProvider content={{ ...defaultSiteContent, photoCarouselSeconds: 4 }}><MediaCarousel label="Photos" slides={["A", "B"]} /></SiteContentProvider>);
    act(() => { vi.advanceTimersByTime(3999); });
    expect(api.scrollNext).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(1); });
    expect(api.scrollNext).toHaveBeenCalledTimes(2);
  });
  it("uses the chosen seconds and restarts cleanly when the speed changes", () => {
    vi.useFakeTimers();
    const props = { label: "Photos", slides: ["A", "B"], autoPlay: true };
    const view = render(<MediaCarousel {...props} secondsPerPicture={2} />);
    act(() => { vi.advanceTimersByTime(1999); });
    expect(api.scrollNext).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(api.scrollNext).toHaveBeenCalledTimes(1);
    view.rerender(<MediaCarousel {...props} secondsPerPicture={3} />);
    act(() => { vi.advanceTimersByTime(2999); });
    expect(api.scrollNext).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(1); });
    expect(api.scrollNext).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    view.rerender(<MediaCarousel {...props} secondsPerPicture={2} />);
    act(() => { vi.advanceTimersByTime(6000); });
    expect(api.scrollNext).toHaveBeenCalledTimes(2);
  });

  it("starts without a play button and stops when video playback begins", () => {
    vi.useFakeTimers();
    render(<MediaCarousel label="Videos" slides={[<video key="video" aria-label="Feedback" />, "B"]} secondsPerPicture={2} />);
    act(() => { vi.advanceTimersByTime(2000); });
    expect(api.scrollNext).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Play rotation" })).toBeNull();
    fireEvent.play(screen.getByLabelText("Feedback"));
    act(() => { vi.advanceTimersByTime(6000); });
    expect(api.scrollNext).toHaveBeenCalledTimes(1);
  });

  it("holds while the mouse is over it and carries on afterwards", () => {
    vi.useFakeTimers();
    const { container } = render(<MediaCarousel label="Photos" slides={["A", "B"]} secondsPerPicture={2} />);
    const carousel = container.querySelector(".media-carousel")!;
    fireEvent.mouseEnter(carousel);
    act(() => { vi.advanceTimersByTime(6000); });
    expect(api.scrollNext).not.toHaveBeenCalled();
    fireEvent.mouseLeave(carousel);
    act(() => { vi.advanceTimersByTime(2000); });
    expect(api.scrollNext).toHaveBeenCalledTimes(1);
  });

  it("does not start automatically when reduced motion is requested", () => {
    vi.useFakeTimers();
    const original = window.matchMedia;
    window.matchMedia = vi.fn((query: string) => ({ ...original(query), matches: true }));
    try {
      render(<MediaCarousel label="Photos" slides={["A", "B"]} autoPlay secondsPerPicture={2} />);
      act(() => { vi.advanceTimersByTime(6000); });
      expect(api.scrollNext).not.toHaveBeenCalled();
    } finally {
      window.matchMedia = original;
    }
  });
});