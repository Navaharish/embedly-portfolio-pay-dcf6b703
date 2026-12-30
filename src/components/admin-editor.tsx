import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Trash2, Upload, Video } from "lucide-react";
import { toast } from "sonner";
import { CohortVoices, photoFrameStyle } from "@/components/cohort-journey";
import { HomeGallery, HomeHero } from "@/components/home-sections";
import { SiteContentProvider } from "@/components/site-content-context";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  contentMediaPaths, firstContentError, isPublishedMedia, mediaPathOf, moveItem, withMediaSources,
  type SiteContent, type SitePhoto, type SiteVideo,
} from "@/lib/site-content";

export type UploadedMedia = { url: string; width: number; height: number };
type UploadFn = (file: File, kind: "image" | "video") => Promise<UploadedMedia>;
type MediaSource = (url: string) => string;

type AdminEditorProps = {
  initial: SiteContent;
  published: SiteContent;
  publishedAt: string | null;
  hasDraft: boolean;
  /** Photos already on the website that the administrator may pick instead of uploading. */
  library: SitePhoto[];
  upload: UploadFn;
  /** Private addresses for uploads that visitors cannot open because they are not published. */
  previewMedia?: (paths: string[]) => Promise<Record<string, string>>;
  onSaveDraft: (content: SiteContent) => Promise<void>;
  onPublish: (content: SiteContent) => Promise<string>;
  onDiscardDraft: () => Promise<void>;
};

const IMAGE_TYPES = "image/jpeg,image/png,image/webp";

function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function message(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

/** Hidden file input opened only when the administrator presses its button. */
function FileButton({ label, accept, disabled, onFile, icon }: { label: string; accept: string; disabled: boolean; onFile: (file: File) => void; icon?: "upload" | "video" }) {
  const input = useRef<HTMLInputElement>(null);
  function change(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onFile(file);
  }
  return (
    <>
      <input ref={input} type="file" accept={accept} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={change} />
      <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => input.current?.click()}>
        {icon === "video" ? <Video /> : <Upload />}{label}
      </Button>
    </>
  );
}

function OrderButtons({ name, index, length, onMove, onRemove }: { name: string; index: number; length: number; onMove: (direction: -1 | 1) => void; onRemove: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" size="sm" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${name} earlier`}><ArrowUp />Earlier</Button>
      <Button type="button" variant="outline" size="sm" disabled={index === length - 1} onClick={() => onMove(1)} aria-label={`Move ${name} later`}><ArrowDown />Later</Button>
      <Button type="button" variant="outline" size="sm" onClick={onRemove} aria-label={`Remove ${name}`}><Trash2 />Remove</Button>
    </div>
  );
}

function PhotoListEditor({ title, description, photos, library, upload, mediaSrc, onChange }: { title: string; description: string; photos: SitePhoto[]; library: SitePhoto[]; upload: UploadFn; mediaSrc: MediaSource; onChange: (photos: SitePhoto[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const usedUrls = new Set(photos.map((photo) => photo.url));
  const choices = library.filter((photo, index, all) => !usedUrls.has(photo.url) && all.findIndex((other) => other.url === photo.url) === index);

  function update(index: number, change: Partial<SitePhoto>) {
    onChange(photos.map((photo, position) => (position === index ? { ...photo, ...change } : photo)));
  }

  async function uploadImage(file: File, apply: (media: UploadedMedia) => void) {
    setBusy(true);
    try {
      apply(await upload(file, "image"));
      toast.success("Image uploaded. Save or publish to keep it.");
    } catch (error) {
      toast.error(message(error, "The image could not be uploaded."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={title}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <Button type="button" onClick={() => setAdding(true)}><ImagePlus />Add image</Button>
      </div>

      <ol className="mt-6 space-y-4">
        {photos.map((photo, index) => {
          const name = `image ${index + 1}`;
          return (
            <li key={photo.id} className="grid grid-cols-1 gap-5 rounded-lg border border-border bg-card p-4 md:grid-cols-[14rem_minmax(0,1fr)]">
              <div>
                <div className="aspect-[4/3] overflow-hidden rounded-md border border-border bg-muted">
                  <img src={mediaSrc(photo.url)} alt={photo.alt} className="size-full" style={photoFrameStyle(photo)} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Position {index + 1} of {photos.length}</p>
              </div>
              <div className="min-w-0 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor={`${photo.id}-caption`}>Caption</Label>
                    <Input id={`${photo.id}-caption`} value={photo.caption} maxLength={200} onChange={(event) => update(index, { caption: event.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`${photo.id}-alt`}>Description for screen readers</Label>
                    <Input id={`${photo.id}-alt`} value={photo.alt} maxLength={300} onChange={(event) => update(index, { alt: event.target.value })} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor={`${photo.id}-fit`}>Cropping</Label>
                    <Select value={photo.fit} onValueChange={(value) => update(index, { fit: value === "cover" ? "cover" : "contain" })}>
                      <SelectTrigger id={`${photo.id}-fit`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="contain">Show the whole image</SelectItem>
                        <SelectItem value="cover">Fill the frame (crop edges)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Padding: {photo.padding}px</Label>
                    <Slider aria-label={`Padding for ${name}`} min={0} max={40} step={2} value={[photo.padding]} onValueChange={([value]) => update(index, { padding: value ?? 0 })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Horizontal position: {photo.x}%</Label>
                    <Slider aria-label={`Horizontal position for ${name}`} min={0} max={100} step={5} value={[photo.x]} onValueChange={([value]) => update(index, { x: value ?? 50 })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Vertical position: {photo.y}%</Label>
                    <Slider aria-label={`Vertical position for ${name}`} min={0} max={100} step={5} value={[photo.y]} onValueChange={([value]) => update(index, { y: value ?? 50 })} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <FileButton label="Replace image" accept={IMAGE_TYPES} disabled={busy} onFile={(file) => void uploadImage(file, (media) => update(index, media))} />
                  <OrderButtons name={name} index={index} length={photos.length} onMove={(direction) => onChange(moveItem(photos, index, direction))} onRemove={() => onChange(photos.filter((_, position) => position !== index))} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Which image do you want to add?</DialogTitle>
            <DialogDescription>Upload a new image from this device, or pick one that is already on the website. Nothing is added until you choose.</DialogDescription>
          </DialogHeader>
          <div>
            <FileButton
              label={busy ? "Uploading…" : "Upload a new image"}
              accept={IMAGE_TYPES}
              disabled={busy}
              onFile={(file) => void uploadImage(file, (media) => {
                onChange([...photos, { id: newId("photo"), ...media, alt: "", caption: "", fit: "contain", x: 50, y: 50, padding: 0 }]);
                setAdding(false);
              })}
            />
            <p className="mt-2 text-xs text-muted-foreground">JPG, PNG or WebP, up to 10 MB. Add its description after uploading.</p>
          </div>
          {choices.length > 0 && (
            <div>
              <p className="text-sm font-medium">Already on the website</p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {choices.map((photo) => (
                  <button
                    key={photo.url}
                    type="button"
                    className="rounded-md border border-border bg-card p-2 text-left hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                    onClick={() => { onChange([...photos, { ...photo, id: newId("photo") }]); setAdding(false); }}
                  >
                    <img src={mediaSrc(photo.url)} alt={photo.alt} loading="lazy" className="aspect-[4/3] w-full object-contain" />
                    <span className="mt-2 block text-xs text-muted-foreground">{photo.caption}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function VideoListEditor({ videos, upload, mediaSrc, onChange }: { videos: SiteVideo[]; upload: UploadFn; mediaSrc: MediaSource; onChange: (videos: SiteVideo[]) => void }) {
  const [busy, setBusy] = useState(false);

  function update(index: number, change: Partial<SiteVideo>) {
    onChange(videos.map((video, position) => (position === index ? { ...video, ...change } : video)));
  }

  async function run(file: File, kind: "image" | "video", apply: (media: UploadedMedia) => void) {
    setBusy(true);
    try {
      apply(await upload(file, kind));
      toast.success("Upload finished. Save or publish to keep it.");
    } catch (error) {
      toast.error(message(error, "The file could not be uploaded."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Student videos">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl">Student feedback videos</h2>
          <p className="mt-1 text-sm text-muted-foreground">Shown on Home, Enrol and the Cohort 1 journey, in this order. MP4, up to 100 MB.</p>
        </div>
        <FileButton label={busy ? "Uploading…" : "Add video"} icon="video" accept="video/mp4" disabled={busy || videos.length >= 12} onFile={(file) => void run(file, "video", (media) => onChange([...videos, { id: newId("video"), url: media.url, poster: "", title: "" }]))} />
      </div>
      {videos.length === 0 && <p className="mt-6 rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">No videos. The student feedback section is hidden on the website.</p>}
      <ol className="mt-6 grid gap-4 md:grid-cols-2">
        {videos.map((video, index) => {
          const name = `video ${index + 1}`;
          return (
            <li key={video.id} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 rounded-lg border border-border bg-card p-4">
              <video controls playsInline preload="none" {...(video.poster ? { poster: mediaSrc(video.poster) } : {})} aria-label={video.title || name} className="aspect-[9/16] w-full rounded-md bg-muted object-contain">
                <source src={mediaSrc(video.url)} type="video/mp4" />
              </video>
              <div className="min-w-0 space-y-3">
                <div className="space-y-2">
                  <Label htmlFor={`${video.id}-title`}>Title</Label>
                  <Input id={`${video.id}-title`} value={video.title} maxLength={120} onChange={(event) => update(index, { title: event.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`${video.id}-url`}>Video address</Label>
                  <Input id={`${video.id}-url`} type="url" value={video.url} maxLength={600} onChange={(event) => update(index, { url: event.target.value })} />
                  <p className="text-xs text-muted-foreground">For Cloudinary, paste the secure MP4 delivery address, not the console or sharing-page link. Preview playback before publishing.</p>
                </div>
                <p className="text-xs text-muted-foreground">{video.poster ? "Has a cover image." : "No cover image yet."}</p>
                <div className="flex flex-wrap gap-2">
                  <FileButton label="Replace video" icon="video" accept="video/mp4" disabled={busy} onFile={(file) => void run(file, "video", (media) => update(index, { url: media.url }))} />
                  <FileButton label="Cover image" accept={IMAGE_TYPES} disabled={busy} onFile={(file) => void run(file, "image", (media) => update(index, { poster: media.url }))} />
                </div>
                <OrderButtons name={name} index={index} length={videos.length} onMove={(direction) => onChange(moveItem(videos, index, direction))} onRemove={() => onChange(videos.filter((_, position) => position !== index))} />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

/** Edits a private draft, previews it with the real website sections and publishes it. */
export function AdminEditor({ initial, published, publishedAt, hasDraft, library, upload, previewMedia, onSaveDraft, onPublish, onDiscardDraft }: AdminEditorProps) {
  const [content, setContent] = useState(initial);
  const [live, setLive] = useState(published);
  const [liveAt, setLiveAt] = useState(publishedAt);
  const [draftSaved, setDraftSaved] = useState(hasDraft);
  const [dirty, setDirty] = useState(false);
  const [working, setWorking] = useState(false);

  // Unpublished uploads are private, so the editor shows them through short-lived private addresses.
  const [privateUrls, setPrivateUrls] = useState<Record<string, string>>({});
  const previewRef = useRef(previewMedia);
  previewRef.current = previewMedia;
  const unpublished = useMemo(() => contentMediaPaths(content).filter((path) => !isPublishedMedia(live, path)), [content, live]);
  const missing = unpublished.filter((path) => !(path in privateUrls)).join("|");
  useEffect(() => {
    const load = previewRef.current;
    if (!missing || !load) return;
    let cancelled = false;
    load(missing.split("|")).then((found) => { if (!cancelled) setPrivateUrls((known) => ({ ...known, ...found })); }).catch(() => {});
    return () => { cancelled = true; };
  }, [missing]);
  const mediaSrc = useCallback((url: string) => {
    const path = mediaPathOf(url);
    return (path && privateUrls[path]) || url;
  }, [privateUrls]);

  function change(next: SiteContent) {
    setContent(next);
    setDirty(true);
  }

  async function act(task: () => Promise<void>, failure: string) {
    const problem = firstContentError(content);
    if (problem) {
      toast.error(problem);
      return;
    }
    setWorking(true);
    try {
      await task();
    } catch (error) {
      toast.error(message(error, failure));
    } finally {
      setWorking(false);
    }
  }

  const saveDraft = () => act(async () => {
    await onSaveDraft(content);
    setDraftSaved(true);
    setDirty(false);
    toast.success("Draft saved. Visitors still see the published version.");
  }, "The draft could not be saved.");

  const publish = () => act(async () => {
    const at = await onPublish(content);
    setLive(content);
    setLiveAt(at);
    setDraftSaved(true);
    setDirty(false);
    toast.success("Published. Visitors now see these changes.");
  }, "The content could not be published.");

  async function discard() {
    setWorking(true);
    try {
      await onDiscardDraft();
      setContent(live);
      setDraftSaved(false);
      setDirty(false);
      toast.success("Draft discarded. The editor shows the published version.");
    } catch (error) {
      toast.error(message(error, "The draft could not be discarded."));
    } finally {
      setWorking(false);
    }
  }

  const status = dirty ? "Unsaved changes" : draftSaved ? "Draft saved" : "No draft changes";

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-4">
        <div className="min-w-0 text-sm">
          <p role="status" className="font-medium">{status}</p>
          <p className="text-muted-foreground">{liveAt ? `Last published ${formatDate(liveAt)}` : "Nothing published yet. Visitors see the original website content."}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={working || !dirty} onClick={saveDraft}>Save draft</Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button type="button" variant="outline" disabled={working || (!dirty && !draftSaved)}>Discard draft</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Discard your draft?</AlertDialogTitle>
                <AlertDialogDescription>Your unpublished changes are removed and the editor returns to what visitors see now. Uploaded files are kept.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep editing</AlertDialogCancel>
                <AlertDialogAction onClick={() => void discard()}>Discard draft</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button type="button" disabled={working}>Publish</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Publish these changes?</AlertDialogTitle>
                <AlertDialogDescription>Visitors will see this text, these images and these videos straight away. Check the Preview tab first if you have not.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Not yet</AlertDialogCancel>
                <AlertDialogAction onClick={() => void publish()}>Publish now</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Tabs defaultValue="text" className="mt-6">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="text">Home text</TabsTrigger>
          <TabsTrigger value="carousel">Home carousel</TabsTrigger>
          <TabsTrigger value="gallery">Photo gallery</TabsTrigger>
          <TabsTrigger value="videos">Student videos</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="text" className="mt-6">
          <section aria-label="Home text" className="max-w-2xl space-y-5">
            <h2 className="text-xl">Home page text</h2>
            <div className="space-y-2">
              <Label htmlFor="home-headline">Headline</Label>
              <Input id="home-headline" value={content.home.headline} maxLength={80} onChange={(event) => change({ ...content, home: { ...content.home, headline: event.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="home-highlight">Highlighted second line</Label>
              <Input id="home-highlight" value={content.home.highlight} maxLength={40} onChange={(event) => change({ ...content, home: { ...content.home, highlight: event.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="home-intro">Introduction</Label>
              <Textarea id="home-intro" rows={3} value={content.home.intro} maxLength={400} onChange={(event) => change({ ...content, home: { ...content.home, intro: event.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="home-gallery-title">Gallery title</Label>
              <Input id="home-gallery-title" value={content.home.galleryTitle} maxLength={80} onChange={(event) => change({ ...content, home: { ...content.home, galleryTitle: event.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="home-gallery-intro">Gallery introduction</Label>
              <Textarea id="home-gallery-intro" rows={2} value={content.home.galleryIntro} maxLength={300} onChange={(event) => change({ ...content, home: { ...content.home, galleryIntro: event.target.value } })} />
            </div>
          </section>
        </TabsContent>

        <TabsContent value="carousel" className="mt-6">
          <div className="mb-6 max-w-sm space-y-2 rounded-lg border border-border bg-card p-4">
            <Label htmlFor="photo-carousel-seconds">Seconds per slide</Label>
            <Input id="photo-carousel-seconds" type="number" min={2} max={30} step={0.5} value={Number.isNaN(content.photoCarouselSeconds) ? "" : content.photoCarouselSeconds} aria-describedby="photo-carousel-help" onChange={(event) => change({ ...content, photoCarouselSeconds: event.target.valueAsNumber })} />
            <p id="photo-carousel-help" className="text-sm text-muted-foreground">Controls every photo and feedback-video carousel. Default: 3 seconds. Higher numbers rotate more slowly. Choose 2–30 seconds in half-second steps. Save a draft and check Preview before publishing.</p>
          </div>
          <PhotoListEditor title="Home carousel slides" description="The rotating pictures beside the Home headline, in this order." photos={content.heroSlides} library={library} upload={upload} mediaSrc={mediaSrc} onChange={(heroSlides) => change({ ...content, heroSlides })} />
        </TabsContent>

        <TabsContent value="gallery" className="mt-6">
          <PhotoListEditor title="Photo gallery" description="The gallery on the Cohort 1 journey page, in this order." photos={content.gallery} library={library} upload={upload} mediaSrc={mediaSrc} onChange={(gallery) => change({ ...content, gallery })} />
        </TabsContent>

        <TabsContent value="videos" className="mt-6">
          <VideoListEditor videos={content.videos} upload={upload} mediaSrc={mediaSrc} onChange={(videos) => change({ ...content, videos })} />
        </TabsContent>

        <TabsContent value="preview" className="mt-6">
          <p className="mb-4 text-sm text-muted-foreground">This is how your current edits will look on Home. Only you can see it until you publish.</p>
          <div className="overflow-hidden rounded-lg border border-border">
            <SiteContentProvider content={withMediaSources(content, mediaSrc)}>
              <HomeHero />
              <HomeGallery />
              <CohortVoices />
            </SiteContentProvider>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
