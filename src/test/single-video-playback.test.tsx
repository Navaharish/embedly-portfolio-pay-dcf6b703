import { fireEvent, render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SingleVideoPlayback } from "@/components/single-video-playback";

afterEach(cleanup);

describe("single video playback", () => {
  it("pauses a playing video when another video starts, without pausing the new video", () => {
    const { container } = render(<><SingleVideoPlayback /><video /><video /></>);
    const videos = container.querySelectorAll("video");
    const a = videos[0]!;
    const b = videos[1]!;
    Object.defineProperty(a, "paused", { value: false, configurable: true });
    const pauseA = vi.spyOn(a, "pause").mockImplementation(() => {});
    const pauseB = vi.spyOn(b, "pause").mockImplementation(() => {});
    fireEvent.play(b);
    expect(pauseA).toHaveBeenCalledOnce();
    expect(pauseB).not.toHaveBeenCalled();
  });
});