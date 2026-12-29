import { useEffect } from "react";

/** One capturing listener covers all current and future video sections. */
export function SingleVideoPlayback() {
  useEffect(() => {
    const onPlay = (event: Event) => {
      if (!(event.target instanceof HTMLVideoElement)) return;
      document.querySelectorAll("video").forEach(video => {
        if (video !== event.target && !video.paused) video.pause();
      });
    };
    document.addEventListener("play", onPlay, true);
    return () => document.removeEventListener("play", onPlay, true);
  }, []);
  return null;
}