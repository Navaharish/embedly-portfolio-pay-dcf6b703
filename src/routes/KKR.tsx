import { createFileRoute, redirect } from "@tanstack/react-router";

// The standalone robotics page was removed at the owner's request; old shared links return home.
export const Route = createFileRoute("/KKR")({
  staticData: { sitemap: false },
  beforeLoad: () => { throw redirect({ to: "/", statusCode: 301 }); },
});
