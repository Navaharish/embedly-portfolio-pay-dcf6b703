import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { testCheckoutUrl } from "./test-checkout";

/** Tells the form whether this host offers Razorpay Test Mode checkout. */
export const getCheckoutMode = createServerFn({ method: "GET" }).handler(() => {
  // Classified from the request URL, never from a caller-supplied header.
  const hostname = new URL(getRequest().url).hostname;
  return { test: testCheckoutUrl(hostname, process.env["RAZORPAY_TEST_WEBHOOK_SECRET"]) !== null };
});
