import { z } from "zod";
import { cohortAllPhotos, cohortHeroPhotos, cohortVideos, type CohortPhoto } from "@/lib/cohort";

/** The single content record edited in the admin page and read by public pages. */
export const SITE_CONTENT_KEY = "site";
export const CONTENT_ADMIN_EMAIL = "admin@squaroots.com";
export const MEDIA_BUCKET = "site-media";
export const MEDIA_ROUTE_PREFIX = "/api/public/media/";
export const MEDIA_PATH_PATTERN = /^(images|videos)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|mp4)$/;

export const UPLOAD_TYPES = {
  "image/jpeg": { extension: "jpg", folder: "images", maxBytes: 10 * 1024 * 1024 },
  "image/png": { extension: "png", folder: "images", maxBytes: 10 * 1024 * 1024 },
  "image/webp": { extension: "webp", folder: "images", maxBytes: 10 * 1024 * 1024 },
  "video/mp4": { extension: "mp4", folder: "videos", maxBytes: 100 * 1024 * 1024 },
} as const;
export type UploadMime = keyof typeof UPLOAD_TYPES;

export function isUploadMime(value: string): value is UploadMime {
  return Object.hasOwn(UPLOAD_TYPES, value);
}

/** A fresh, unguessable storage name for one upload; the database accepts only this shape. */
export function newMediaPath(mime: UploadMime): string {
  const type = UPLOAD_TYPES[mime];
  return `${type.folder}/${crypto.randomUUID()}.${type.extension}`;
}

/** The storage name behind a website media address, or null for any other address. */
export function mediaPathOf(url: string): string | null {
  if (!url.startsWith(MEDIA_ROUTE_PREFIX)) return null;
  const path = url.slice(MEDIA_ROUTE_PREFIX.length);
  return MEDIA_PATH_PATTERN.test(path) ? path : null;
}

/** Visitors may open an uploaded file only while published content uses it as a whole address. */
export function isPublishedMedia(published: unknown, path: string): boolean {
  if (!MEDIA_PATH_PATTERN.test(path) || published === null || published === undefined) return false;
  const wanted = `${MEDIA_ROUTE_PREFIX}${path}`;
  const visit = (value: unknown): boolean => {
    if (typeof value === "string") return value === wanted;
    if (Array.isArray(value)) return value.some(visit);
    if (typeof value === "object" && value !== null) return Object.values(value).some(visit);
    return false;
  };
  return visit(published);
}

/** Only secure absolute addresses or same-site paths may be published. */
export function isSafeMediaUrl(value: string): boolean {
  if (value.startsWith("https://")) {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }
  return value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
}

const mediaUrl = z.string().min(1).max(600).refine(isSafeMediaUrl, "Media must use a secure address");
const id = z.string().min(1).max(80);

export const sitePhotoSchema = z.object({
  id,
  url: mediaUrl,
  alt: z.string().trim().min(1, "Every image needs a description").max(300),
  caption: z.string().trim().max(200),
  width: z.number().int().min(1).max(20000),
  height: z.number().int().min(1).max(20000),
  fit: z.enum(["contain", "cover"]).default("contain"),
  x: z.number().min(0).max(100).default(50),
  y: z.number().min(0).max(100).default(50),
  padding: z.number().min(0).max(40).default(0),
});

export const siteVideoSchema = z.object({
  id,
  url: mediaUrl,
  poster: z.union([z.literal(""), mediaUrl]),
  title: z.string().trim().min(1, "Every video needs a title").max(120),
});

export const siteContentSchema = z.object({
  version: z.literal(1),
  photoCarouselSeconds: z.number().min(2).max(30).multipleOf(0.5).default(3),
  home: z.object({
    headline: z.string().trim().min(1, "The Home headline cannot be empty").max(80),
    highlight: z.string().trim().max(40),
    intro: z.string().trim().min(1, "The Home introduction cannot be empty").max(400),
    galleryTitle: z.string().trim().min(1, "The gallery title cannot be empty").max(80),
    galleryIntro: z.string().trim().max(300),
  }),
  heroSlides: z.array(sitePhotoSchema).min(1, "Keep at least one Home carousel slide").max(40),
  gallery: z.array(sitePhotoSchema).min(1, "Keep at least one gallery image").max(60),
  videos: z.array(siteVideoSchema).max(12),
});

export type SitePhoto = z.infer<typeof sitePhotoSchema>;
export type SiteVideo = z.infer<typeof siteVideoSchema>;
export type SiteContent = z.infer<typeof siteContentSchema>;

function toSitePhoto(photo: CohortPhoto, idValue: string): SitePhoto {
  return { ...photo, id: idValue, fit: "contain", x: 50, y: 50, padding: 0 };
}

/** The content written in the website's code; shown until the administrator publishes. */
export const defaultSiteContent: SiteContent = {
  version: 1,
  photoCarouselSeconds: 3,
  home: {
    headline: "Don't Just Learn Electronics.",
    highlight: "Build It.",
    intro: "Learn electronics, embedded systems, PCB design and hardware prototyping by building real projects.",
    galleryTitle: "Cohort 1 in pictures",
    galleryIntro: "The experiments, the prototypes and the people, without the long scroll.",
  },
  heroSlides: cohortHeroPhotos.map((photo, index) => toSitePhoto(photo, `hero-${index + 1}`)),
  gallery: cohortAllPhotos.map((photo, index) => toSitePhoto(photo, `gallery-${index + 1}`)),
  videos: cohortVideos.map((video) => ({
    id: video.id,
    url: video.url,
    poster: video.poster,
    title: video.title,
  })),
};

/** Stored content that no longer matches the expected shape falls back to the code content. */
export function parseSiteContent(value: unknown): SiteContent | null {
  const parsed = siteContentSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function firstContentError(value: unknown): string | null {
  const parsed = siteContentSchema.safeParse(value);
  return parsed.success ? null : (parsed.error.issues[0]?.message ?? "Some content is not valid");
}

export function moveItem<T>(items: readonly T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  const next = [...items];
  const item = next[index];
  const other = next[target];
  if (item === undefined || other === undefined) return next;
  next[index] = other;
  next[target] = item;
  return next;
}

/** Both the designated email and the database admin role are required. */
export function isContentAdmin(email: string | null | undefined, hasAdminRole: boolean): boolean {
  return hasAdminRole && typeof email === "string" && email.trim().toLowerCase() === CONTENT_ADMIN_EMAIL;
}

/** Every uploaded file the content refers to, without repeats. */
export function contentMediaPaths(content: SiteContent): string[] {
  const urls = [
    ...content.heroSlides.map((photo) => photo.url),
    ...content.gallery.map((photo) => photo.url),
    ...content.videos.flatMap((video) => [video.url, video.poster]),
  ];
  return [...new Set(urls.map(mediaPathOf).filter((path): path is string => path !== null))];
}

/** A display-only copy whose media addresses pass through `source`; never save the result. */
export function withMediaSources(content: SiteContent, source: (url: string) => string): SiteContent {
  const photo = (item: SitePhoto): SitePhoto => ({ ...item, url: source(item.url) });
  return {
    ...content,
    heroSlides: content.heroSlides.map(photo),
    gallery: content.gallery.map(photo),
    videos: content.videos.map((video) => ({ ...video, url: source(video.url), poster: video.poster ? source(video.poster) : "" })),
  };
}
