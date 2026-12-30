import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminEditor } from "@/components/admin-editor";
import { defaultSiteContent, type SiteContent } from "@/lib/site-content";

// jsdom has no ResizeObserver; the sliders only need it to exist.
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

function setup(overrides: Partial<Parameters<typeof AdminEditor>[0]> = {}) {
  const onSaveDraft = vi.fn(async (_content: SiteContent) => {});
  const onPublish = vi.fn(async (_content: SiteContent) => "2026-12-29T06:00:00.000Z");
  const onDiscardDraft = vi.fn(async () => {});
  const upload = vi.fn(async () => ({ url: "/api/public/media/images/123e4567-e89b-42d3-a456-426614174000.jpg", width: 800, height: 600 }));
  render(
    <AdminEditor
      initial={defaultSiteContent}
      published={defaultSiteContent}
      publishedAt={null}
      hasDraft={false}
      library={defaultSiteContent.gallery}
      upload={upload}
      onSaveDraft={onSaveDraft}
      onPublish={onPublish}
      onDiscardDraft={onDiscardDraft}
      {...overrides}
    />,
  );
  return { onSaveDraft, onPublish, onDiscardDraft, upload };
}

describe("admin content editor", () => {
  it("saves edited Home text as a draft without publishing", async () => {
    const { onSaveDraft, onPublish } = setup();
    expect(screen.getByRole("button", { name: "Save draft" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Headline"), { target: { value: "Build real hardware." } });
    expect(screen.getByRole("status")).toHaveTextContent("Unsaved changes");
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(onSaveDraft).toHaveBeenCalledTimes(1));
    expect(onSaveDraft.mock.calls[0]?.[0].home.headline).toBe("Build real hardware.");
    expect(onPublish).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Draft saved"));
  });

  it("publishes only after the administrator confirms", async () => {
    const { onPublish } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(onPublish).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Publish now" }));
    await waitFor(() => expect(onPublish).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/Last published/)).toBeInTheDocument();
  });

  it("refuses to save content that is not valid", async () => {
    const { onSaveDraft } = setup();
    fireEvent.change(screen.getByLabelText("Headline"), { target: { value: " " } });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Save draft" })).toBeEnabled());
    expect(onSaveDraft).not.toHaveBeenCalled();
  });
});

describe("admin image lists", () => {
  it("reorders and removes carousel slides in the saved draft", async () => {
    const { onSaveDraft } = setup();
    const tab = screen.getByRole("tab", { name: "Home carousel" });
    fireEvent.mouseDown(tab);
    fireEvent.click(tab);
    const list = await screen.findByRole("region", { name: "Home carousel slides" });
    fireEvent.click(within(list).getByRole("button", { name: "Move image 1 later" }));
    fireEvent.click(within(list).getByRole("button", { name: "Remove image 3" }));
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(onSaveDraft).toHaveBeenCalledTimes(1));
    const saved = onSaveDraft.mock.calls[0]?.[0].heroSlides.map((photo) => photo.id);
    const original = defaultSiteContent.heroSlides.map((photo) => photo.id);
    expect(saved).toEqual([original[1], original[0], ...original.slice(3)]);
  });

  it("shows an unpublished upload through a private address but saves the website address", async () => {
    const address = "/api/public/media/images/123e4567-e89b-42d3-a456-426614174000.jpg";
    const first = defaultSiteContent.heroSlides[0]!;
    const draft = { ...defaultSiteContent, heroSlides: [{ ...first, url: address, alt: "Draft only picture" }] };
    const previewMedia = vi.fn(async (paths: string[]) => Object.fromEntries(paths.map((path) => [path, "https://private.example/signed.jpg"])));
    const { onSaveDraft } = setup({ initial: draft, previewMedia });
    await waitFor(() => expect(previewMedia).toHaveBeenCalledWith(["images/123e4567-e89b-42d3-a456-426614174000.jpg"]));
    fireEvent.change(screen.getByLabelText("Headline"), { target: { value: "Build real hardware." } });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(onSaveDraft).toHaveBeenCalledTimes(1));
    expect(onSaveDraft.mock.calls[0]?.[0].heroSlides[0]?.url).toBe(address);
    expect(JSON.stringify(onSaveDraft.mock.calls[0]?.[0])).not.toContain("private.example");
  });
});
