import { useRef } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFirstVisibleVideoAutoplay } from "@/components/video-autoplay";

let report: (changes: { target: Element; ratio: number }[]) => void;
const originalObserver = globalThis.IntersectionObserver;

beforeEach(() => {
  globalThis.IntersectionObserver = class {
    constructor(callback: IntersectionObserverCallback) {
      report = changes => callback(changes.map(({ target, ratio }) => ({ target, isIntersecting: ratio > 0, intersectionRatio: ratio }) as IntersectionObserverEntry), this as unknown as IntersectionObserver);
    }
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
});
afterEach(() => { cleanup(); globalThis.IntersectionObserver = originalObserver; });

function Videos() {
  const ref = useRef<HTMLDivElement>(null);
  useFirstVisibleVideoAutoplay(ref, "a|b");
  return <div ref={ref}><video /><video /></div>;
}

function setup() {
  const { container } = render(<Videos />);
  return Array.from(container.querySelectorAll("video")).map(video => {
    let paused = true;
    Object.defineProperty(video, "paused", { get: () => paused, configurable: true });
    const play = vi.spyOn(video, "play").mockImplementation(async () => { paused = false; });
    const pause = vi.spyOn(video, "pause").mockImplementation(() => { paused = true; fireEvent.pause(video); });
    return { video, play, pause };
  });
}

describe("feedback video autoplay", () => {
  it("plays only the first visible video, muted, and pauses it when it leaves the screen", () => {
    const [a, b] = setup();
    if (!a || !b) throw new Error("videos missing");
    act(() => report([{ target: a.video, ratio: 0.8 }, { target: b.video, ratio: 0.8 }]));
    expect(a.play).toHaveBeenCalledOnce();
    expect(a.video.muted).toBe(true);
    expect(b.play).not.toHaveBeenCalled();
    act(() => report([{ target: a.video, ratio: 0 }, { target: b.video, ratio: 0 }]));
    expect(a.pause).toHaveBeenCalledOnce();
    act(() => report([{ target: a.video, ratio: 0.8 }]));
    expect(a.play).toHaveBeenCalledTimes(2);
  });

  it("does not start a video that is barely on screen", () => {
    const [a] = setup();
    if (!a) throw new Error("video missing");
    act(() => report([{ target: a.video, ratio: 0.2 }]));
    expect(a.play).not.toHaveBeenCalled();
  });

  it("leaves the visitor in charge after they pause, until the section leaves the screen", () => {
    const [a, b] = setup();
    if (!a || !b) throw new Error("videos missing");
    act(() => report([{ target: a.video, ratio: 0.8 }]));
    fireEvent.play(a.video); // the browser confirms the automatic start
    act(() => { a.video.pause(); }); // the visitor presses pause
    act(() => report([{ target: b.video, ratio: 0.8 }]));
    expect(b.play).not.toHaveBeenCalled();
    expect(a.play).toHaveBeenCalledOnce();
  });

  it("never autoplays for visitors who prefer reduced motion", () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn((query: string) => ({ ...original(query), matches: true }));
    try {
      const [a] = setup();
      if (!a) throw new Error("video missing");
      act(() => report([{ target: a.video, ratio: 0.9 }]));
      expect(a.play).not.toHaveBeenCalled();
    } finally { window.matchMedia = original; }
  });
});
