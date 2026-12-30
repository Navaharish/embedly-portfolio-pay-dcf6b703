import { describe, expect, it } from "vitest";
import {
  contentMediaPaths, defaultSiteContent, firstContentError, isPublishedMedia, mediaPathOf, newMediaPath, withMediaSources, isContentAdmin, isSafeMediaUrl, MEDIA_PATH_PATTERN, moveItem, parseSiteContent, siteContentSchema,
} from "@/lib/site-content";

describe("editable website content", () => {
  it("defaults to three seconds when speed is absent", () => {
    const { photoCarouselSeconds: _speed, ...olderContent } = defaultSiteContent;
    expect(parseSiteContent(olderContent)?.photoCarouselSeconds).toBe(3);
  });

  it.each([2, 5.5, 10, 30])("accepts shared photo speed %s", (seconds) => {
    expect(parseSiteContent({ ...defaultSiteContent, photoCarouselSeconds: seconds })?.photoCarouselSeconds).toBe(seconds);
  });

  it.each([0, 1.5, 30.5, 5.25, NaN, Infinity, "5.5"])("rejects invalid photo speed %s", (seconds) => {
    expect(parseSiteContent({ ...defaultSiteContent, photoCarouselSeconds: seconds })).toBeNull();
  });
  it("starts from the existing website content", () => {
    expect(siteContentSchema.safeParse(defaultSiteContent).success).toBe(true);
    expect(defaultSiteContent.heroSlides).toHaveLength(12);
    expect(defaultSiteContent.gallery).toHaveLength(12);
    expect(defaultSiteContent.videos.map((video) => video.title)).toEqual(["Student feedback — FB1", "Student feedback — FB2", "Student feedback — FB3"]);
  });

  it("accepts only secure or same-site media addresses", () => {
    expect(isSafeMediaUrl("https://res.cloudinary.com/demo/video.mp4")).toBe(true);
    expect(isSafeMediaUrl("/api/public/media/images/a.jpg")).toBe(true);
    expect(isSafeMediaUrl("http://example.com/a.jpg")).toBe(false);
    expect(isSafeMediaUrl("//example.com/a.jpg")).toBe(false);
    expect(isSafeMediaUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeMediaUrl("data:image/png;base64,AAAA")).toBe(false);
  });

  it("falls back to the code content when stored content is malformed", () => {
    expect(parseSiteContent({ version: 1 })).toBeNull();
    expect(parseSiteContent({ ...defaultSiteContent, heroSlides: [] })).toBeNull();
    const first = defaultSiteContent.gallery[0]!;
    expect(parseSiteContent({ ...defaultSiteContent, gallery: [{ ...first, url: "http://insecure.example/a.jpg" }] })).toBeNull();
    expect(parseSiteContent(defaultSiteContent)).toEqual(defaultSiteContent);
  });

  it("explains what blocks saving", () => {
    const first = defaultSiteContent.gallery[0]!;
    expect(firstContentError(defaultSiteContent)).toBeNull();
    expect(firstContentError({ ...defaultSiteContent, gallery: [{ ...first, alt: " " }] })).toBe("Every image needs a description");
  });

  it("reorders items without losing any", () => {
    expect(moveItem(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
    expect(moveItem(["a", "b", "c"], 2, -1)).toEqual(["a", "c", "b"]);
    expect(moveItem(["a", "b", "c"], 0, -1)).toEqual(["a", "b", "c"]);
    expect(moveItem(["a", "b", "c"], 2, 1)).toEqual(["a", "b", "c"]);
  });

  it("requires both the designated email and the admin role", () => {
    expect(isContentAdmin("Admin@Squaroots.com", true)).toBe(true);
    expect(isContentAdmin("admin@squaroots.com", false)).toBe(false);
    expect(isContentAdmin("someone@example.com", true)).toBe(false);
    expect(isContentAdmin(null, true)).toBe(false);
  });

  it("serves only generated media names", () => {
    expect(MEDIA_PATH_PATTERN.test("images/123e4567-e89b-42d3-a456-426614174000.jpg")).toBe(true);
    expect(MEDIA_PATH_PATTERN.test("videos/123e4567-e89b-42d3-a456-426614174000.mp4")).toBe(true);
    expect(MEDIA_PATH_PATTERN.test("../registrations.csv")).toBe(false);
    expect(MEDIA_PATH_PATTERN.test("images/../../secret.jpg")).toBe(false);
  });

  it("lets visitors open an uploaded file only while published content uses it", () => {
    const used = "images/123e4567-e89b-42d3-a456-426614174000.jpg";
    const draftOnly = "images/aaaaaaaa-e89b-42d3-a456-426614174000.jpg";
    const published = { videos: [{ poster: `/api/public/media/${used}` }], note: `see /api/public/media/${draftOnly} later` };
    expect(isPublishedMedia(published, used)).toBe(true);
    expect(isPublishedMedia(published, draftOnly)).toBe(false);
    expect(isPublishedMedia(null, used)).toBe(false);
    expect(isPublishedMedia(published, "../registrations.csv")).toBe(false);
  });

  it("creates upload names the storage rule accepts and reads them back from addresses", () => {
    const path = newMediaPath("video/mp4");
    expect(MEDIA_PATH_PATTERN.test(path)).toBe(true);
    expect(path.startsWith("videos/")).toBe(true);
    expect(mediaPathOf(`/api/public/media/${path}`)).toBe(path);
    expect(mediaPathOf("https://res.cloudinary.com/demo/video.mp4")).toBeNull();
  });

  it("swaps addresses for display without changing the content that is saved", () => {
    const path = "images/123e4567-e89b-42d3-a456-426614174000.jpg";
    const first = defaultSiteContent.heroSlides[0]!;
    const content = { ...defaultSiteContent, heroSlides: [{ ...first, url: `/api/public/media/${path}` }] };
    expect(contentMediaPaths(content)).toEqual([path]);
    const shown = withMediaSources(content, (url) => (mediaPathOf(url) ? "https://private.example/signed" : url));
    expect(shown.heroSlides[0]?.url).toBe("https://private.example/signed");
    expect(content.heroSlides[0]?.url).toBe(`/api/public/media/${path}`);
  });
});
