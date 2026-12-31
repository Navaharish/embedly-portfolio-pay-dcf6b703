import { useState } from "react";
import { createFileRoute, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { AdminEditor, type UploadedMedia } from "@/components/admin-editor";
import { AdminPayments } from "@/components/admin-payments";
import { ThemeToggle } from "@/components/site-motion";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import {
  defaultSiteContent,
  isContentAdmin,
  isUploadMime,
  MEDIA_BUCKET,
  MEDIA_ROUTE_PREFIX,
  newMediaPath,
  parseSiteContent,
  SITE_CONTENT_KEY,
  UPLOAD_TYPES,
  type SiteContent,
} from "@/lib/site-content";

async function loadAdminState(userId: string, email: string) {
  const role = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (role.error) throw new Error("Your access could not be checked.");
  if (!isContentAdmin(email, role.data !== null)) return { authorised: false as const };
  const [draft, published] = await Promise.all([
    supabase.from("content_drafts").select("content, updated_at").eq("page_key", SITE_CONTENT_KEY).maybeSingle(),
    supabase.from("content_publications").select("content, published_at").eq("page_key", SITE_CONTENT_KEY).maybeSingle(),
  ]);
  if (draft.error || published.error) throw new Error("The saved content could not be loaded.");
  return {
    authorised: true as const,
    draft: draft.data ? parseSiteContent(draft.data.content) : null,
    published: published.data ? parseSiteContent(published.data.content) : null,
    publishedAt: published.data?.published_at ?? null,
  };
}

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Content admin — Embeddly" },
      { name: "description", content: "Private content management for the Embeddly website." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: ({ context }) => loadAdminState(context.userId, context.userEmail),
  errorComponent: AdminError,
  notFoundComponent: () => <p className="p-8 text-center text-muted-foreground">This admin page does not exist.</p>,
  component: AdminPage,
});

function AdminError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <h1 className="text-2xl">The admin page did not load</h1>
      <p className="mt-3 text-sm text-muted-foreground">{error instanceof Error ? error.message : "Something went wrong."}</p>
      <Button className="mt-6" onClick={() => { void router.invalidate(); reset(); }}>Try again</Button>
    </div>
  );
}

function readImageSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const address = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(address); resolve({ width: image.naturalWidth, height: image.naturalHeight }); };
    image.onerror = () => { URL.revokeObjectURL(address); reject(new Error("This image could not be read.")); };
    image.src = address;
  });
}

function AdminPage() {
  const state = Route.useLoaderData();
  const { userEmail } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [signingOut, setSigningOut] = useState(false);
  const [view, setView] = useState<"content" | "payments">("content");

  async function signOut() {
    setSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  async function upload(file: File, kind: "image" | "video"): Promise<UploadedMedia> {
    if (!isUploadMime(file.type) || UPLOAD_TYPES[file.type].folder !== `${kind}s`) {
      throw new Error(kind === "image" ? "Choose a JPG, PNG or WebP image." : "Choose an MP4 video.");
    }
    const type = UPLOAD_TYPES[file.type];
    if (file.size > type.maxBytes) throw new Error(`This file is larger than ${Math.round(type.maxBytes / 1024 / 1024)} MB.`);
    const size = kind === "image" ? await readImageSize(file) : { width: 0, height: 0 };
    // Uploaded as the signed-in administrator: the database checks the role on every upload.
    const path = newMediaPath(file.type);
    const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new Error("The upload did not finish. Please try again.");
    return { url: `${MEDIA_ROUTE_PREFIX}${path}`, ...size };
  }

  /** Short-lived private addresses so the administrator can see uploads that are not published yet. */
  async function previewMedia(paths: string[]): Promise<Record<string, string>> {
    const { data, error } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrls(paths, 3600);
    if (error || !data) return {};
    return Object.fromEntries(data.flatMap((item) => (item.path && item.signedUrl && !item.error ? [[item.path, item.signedUrl]] : [])));
  }

  async function saveDraft(content: SiteContent) {
    const { error } = await supabase.from("content_drafts").upsert({ page_key: SITE_CONTENT_KEY, content: content as unknown as NonNullable<Json>, updated_at: new Date().toISOString() });
    if (error) throw new Error("The draft could not be saved.");
  }

  async function publish(content: SiteContent) {
    const publishedAt = new Date().toISOString();
    const { error } = await supabase.from("content_publications").upsert({ page_key: SITE_CONTENT_KEY, content: content as unknown as NonNullable<Json>, published_at: publishedAt });
    if (error) throw new Error("The content could not be published.");
    await saveDraft(content);
    return publishedAt;
  }

  async function discardDraft() {
    const { error } = await supabase.from("content_drafts").delete().eq("page_key", SITE_CONTENT_KEY);
    if (error) throw new Error("The draft could not be discarded.");
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-4">
          <div className="min-w-0">
            <p className="truncate font-semibold">Embeddly content admin</p>
            <p className="truncate text-xs text-muted-foreground">Signed in as {userEmail}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" onClick={signOut} disabled={signingOut}>Sign out</Button>
          </div>
        </div>
      </header>
      {state.authorised ? (
        <>
        <nav aria-label="Admin sections" className="mx-auto flex max-w-6xl gap-3 px-5 pt-6">
          <Button variant={view === "content" ? "default" : "outline"} aria-pressed={view === "content"} onClick={() => setView("content")}>Website content</Button>
          <Button variant={view === "payments" ? "default" : "outline"} aria-pressed={view === "payments"} onClick={() => setView("payments")}>Payments</Button>
        </nav>
        <div hidden={view !== "content"}>
        <AdminEditor
          previewMedia={previewMedia}
          initial={state.draft ?? state.published ?? defaultSiteContent}
          published={state.published ?? defaultSiteContent}
          publishedAt={state.publishedAt}
          hasDraft={state.draft !== null}
          library={[...defaultSiteContent.heroSlides, ...defaultSiteContent.gallery]}
          upload={upload}
          onSaveDraft={saveDraft}
          onPublish={publish}
          onDiscardDraft={discardDraft}
        />
        </div>
        {view === "payments" && <AdminPayments />}
        </>
      ) : (
        <div className="mx-auto max-w-md px-5 py-24 text-center">
          <h1 className="text-2xl">This account cannot manage content</h1>
          <p className="mt-3 text-sm text-muted-foreground">Only the designated Embeddly administrator account can edit the website. Sign out and use that account.</p>
        </div>
      )}
    </div>
  );
}
