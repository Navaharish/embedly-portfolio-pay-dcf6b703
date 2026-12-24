import { createFileRoute, redirect } from "@tanstack/react-router";

// The event was cancelled; old shared links return to the main website.
export const Route = createFileRoute("/pcbworkshop")({
  staticData: { sitemap: false },
  beforeLoad: () => { throw redirect({ to: "/", statusCode: 301 }); },
});
