import { useEffect, type RefObject } from "react";

/** Share of a video that must be on screen before it may start by itself. */
export const AUTOPLAY_VISIBLE_SHARE = 0.5;

/**
 * Plays only the first video that is on screen, muted, and pauses every video
 * that leaves the screen. Once the visitor presses play or pause, they stay in
 * charge until the whole section has left the screen.
 */
export function useFirstVisibleVideoAutoplay(container: RefObject<HTMLElement | null>, contentKey: string) {
  useEffect(() => {
    const root = container.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const videos = Array.from(root.querySelectorAll("video"));
    if (videos.length === 0) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const visible = new Set<HTMLVideoElement>();
    const startedByUs = new WeakSet<HTMLVideoElement>();
    const pausedByUs = new WeakSet<HTMLVideoElement>();
    const unmutedByVisitor = new WeakSet<HTMLVideoElement>();
    let auto: HTMLVideoElement | null = null;
    let visitorInCharge = false;

    const pause = (video: HTMLVideoElement) => {
      if (video.paused) return;
      pausedByUs.add(video);
      video.pause();
    };
    const start = (video: HTMLVideoElement) => {
      if (!unmutedByVisitor.has(video)) video.muted = true;
      startedByUs.add(video);
      void Promise.resolve(video.play()).catch(() => {
        // The browser refused sound without a tap: fall back to silent playback.
        startedByUs.delete(video);
        if (video.muted) return;
        video.muted = true;
        startedByUs.add(video);
        void Promise.resolve(video.play()).catch(() => startedByUs.delete(video));
      });
    };
    const sync = () => {
      // Nothing keeps playing in the background, however it was started.
      for (const video of videos) if (!visible.has(video)) pause(video);
      if (visible.size === 0) { auto = null; visitorInCharge = false; return; }
      if (visitorInCharge || reducedMotion) return;
      const first = videos.find(video => visible.has(video)) ?? null;
      if (first === auto) return;
      if (auto) pause(auto);
      auto = first;
      if (first) start(first);
    };

    const onPlay = (event: Event) => {
      const video = event.target as HTMLVideoElement;
      if (startedByUs.has(video)) startedByUs.delete(video);
      else visitorInCharge = true;
    };
    const onPause = (event: Event) => {
      const video = event.target as HTMLVideoElement;
      if (pausedByUs.has(video)) pausedByUs.delete(video);
      else if (!video.ended) visitorInCharge = true;
    };
    const onVolume = (event: Event) => {
      const video = event.target as HTMLVideoElement;
      if (!video.muted) unmutedByVisitor.add(video);
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && entry.intersectionRatio >= AUTOPLAY_VISIBLE_SHARE) visible.add(video);
        else visible.delete(video);
      }
      sync();
    }, { threshold: [0, AUTOPLAY_VISIBLE_SHARE] });
    for (const video of videos) {
      video.addEventListener("play", onPlay);
      video.addEventListener("pause", onPause);
      video.addEventListener("volumechange", onVolume);
      observer.observe(video);
    }
    return () => {
      observer.disconnect();
      for (const video of videos) {
        video.removeEventListener("play", onPlay);
        video.removeEventListener("pause", onPause);
        video.removeEventListener("volumechange", onVolume);
      }
    };
  }, [container, contentKey]);
}
