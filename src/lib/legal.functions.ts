import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { LEGAL_PAGE_IDS, LEGAL_PAGES, isInternalHost, isLegalPageVisible } from "./legal";

export const getLegalPageAccess = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ page: z.enum(LEGAL_PAGE_IDS) }).parse(input))
  .handler(({ data }) => {
    // Classified from the request URL, never from a caller-supplied header.
    const hostname = new URL(getRequest().url).hostname;
    return {
      visible: isLegalPageVisible(LEGAL_PAGES[data.page].status, hostname),
      internal: isInternalHost(hostname),
    };
  });
