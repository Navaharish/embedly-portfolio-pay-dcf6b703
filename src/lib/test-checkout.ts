import { isInternalHost } from "./legal";

/**
 * Razorpay Test Mode payment page (no real money). Empty until the owner
 * supplies the Test Mode page link; never the live payment page.
 */
export const TEST_PAYMENT_PAGE_URL: string = "";

const RAZORPAY_PAGE_HOSTS = ["rzp.io", "pages.razorpay.com"];

/**
 * Test checkout exists only on recognised preview hosts, and only when both
 * the test page link and the separate test webhook secret are configured.
 * The public site always gets null and keeps its own payment hold.
 */
export function testCheckoutUrl(
  hostname: string,
  testWebhookSecret: string | undefined,
  pageUrl: string = TEST_PAYMENT_PAGE_URL,
): string | null {
  if (!isInternalHost(hostname) || !testWebhookSecret || !pageUrl) return null;
  let url: URL;
  try { url = new URL(pageUrl); } catch { return null; }
  if (url.protocol !== "https:" || !RAZORPAY_PAGE_HOSTS.includes(url.hostname)) return null;
  return url.toString();
}
