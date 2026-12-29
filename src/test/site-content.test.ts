import { describe, expect, it } from "vitest";
import {
  defaultSiteContent, firstContentError, isContentAdmin, isSafeMediaUrl, MEDIA_PATH_PATTERN, moveItem, parseSiteContent, siteContentSchema,
} from "@/lib/site-content";

describe("editable website content", () => {
  it("keeps older drafts and publications at 5.5 seconds when speed is absent", () => {
    const { photoCarouselSeconds: _speed, ...olderContent } = defaultSiteContent;
    expect(parseSiteContent(olderContent)?.photoCarouselSeconds).toBe(5.5);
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
});
