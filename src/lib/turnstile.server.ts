import { z } from "zod";
import { isPreviewHostname } from "./security-headers";

const siteverifyResult = z.object({
  success: z.boolean(),
  "error-codes": z.array(z.string()).optional(),
  hostname: z.string().optional(),
});

export type TurnstileVerification =
  | { success: true; hostname: string | null }
  | { success: false; errors: string[] };

/** Verify a short-lived, single-use token; never send IP or device fingerprints. */
export async function verifyTurnstileToken(
  token: string,
  secret: string,
  fetchImpl: typeof fetch = fetch,
): Promise<TurnstileVerification> {
  if (!token.trim() || token.length > 2048 || !secret) throw new Error("Invalid Turnstile verification input");

  const response = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, response: token }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Turnstile verification unavailable (${response.status})`);

  const result = siteverifyResult.safeParse(await response.json());
  if (!result.success) throw new Error("Turnstile returned an invalid verification response");
  if (result.data.success) return { success: true, hostname: result.data.hostname ?? null };
  return { success: false, errors: result.data["error-codes"] ?? [] };
}

const PRODUCTION_HOSTNAMES = ["embeddly.in", "www.embeddly.in", "embedly-portfolio-pay.lovable.app"];

/** Only the site's own addresses may mint tokens; a token solved elsewhere is refused. */
export function isAllowedTurnstileHostname(hostname: string) {
  const host = hostname.toLowerCase();
  return PRODUCTION_HOSTNAMES.includes(host) || isPreviewHostname(host);
}

export const HUMAN_VERIFICATION_FAILED = "Human verification failed. Please complete the check again.";

/** Fail closed: no secret, a rejected or expired token, or a foreign hostname all block the caller. */
export async function requireHumanVerification(
  token: string,
  secret: string | undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  if (!secret) throw new Error("Human verification is not configured.");
  const result = await verifyTurnstileToken(token, secret, fetchImpl);
  if (!result.success) throw new Error(HUMAN_VERIFICATION_FAILED);
  if (!result.hostname || !isAllowedTurnstileHostname(result.hostname)) throw new Error(HUMAN_VERIFICATION_FAILED);
}
