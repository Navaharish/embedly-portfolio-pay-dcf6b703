import { useEffect, useRef, useState } from "react";
import { TURNSTILE_SCRIPT_URL, TURNSTILE_SITE_KEY } from "@/lib/turnstile";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window { turnstile?: TurnstileApi }
}

let scriptPromise: Promise<void> | undefined;

function loadScript() {
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => { scriptPromise = undefined; reject(new Error("Turnstile failed to load")); };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/** Reports a token while the check is valid and null when it is missing, expired or failed. */
export function TurnstileWidget({ onToken }: { onToken: (token: string | null) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let widgetId: string | undefined;
    let cancelled = false;
    loadScript().then(() => {
      if (cancelled || !container.current || !window.turnstile) return;
      widgetId = window.turnstile.render(container.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: "light",
        callback: (token: string) => { setFailed(false); onToken(token); },
        "expired-callback": () => onToken(null),
        "timeout-callback": () => onToken(null),
        "error-callback": () => { setFailed(true); onToken(null); },
      });
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [onToken]);

  if (!TURNSTILE_SITE_KEY) {
    return <p role="status" className="text-sm text-muted-foreground sm:text-right">The security check is not set up yet, so registration is unavailable.</p>;
  }
  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <div ref={container} data-testid="turnstile-widget" aria-label="Security check" />
      {failed && <p role="alert" className="text-sm text-destructive sm:text-right">The security check could not load. Please refresh the page and try again.</p>}
    </div>
  );
}
