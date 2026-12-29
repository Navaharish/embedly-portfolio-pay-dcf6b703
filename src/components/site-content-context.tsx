import { createContext, useContext, type ReactNode } from "react";
import { defaultSiteContent, type SiteContent } from "@/lib/site-content";

const SiteContentContext = createContext<SiteContent>(defaultSiteContent);

/** Supplies published (or, in the admin preview, draft) content to shared sections. */
export function SiteContentProvider({ content, children }: { content: SiteContent | null; children: ReactNode }) {
  return <SiteContentContext.Provider value={content ?? defaultSiteContent}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContent {
  return useContext(SiteContentContext);
}
