import { createFileRoute } from "@tanstack/react-router";
import { createWebhookStore, handleRazorpayWebhook, sendPaymentConfirmation } from "@/lib/razorpay-webhook.server";

export const Route = createFileRoute("/api/public/razorpay-webhook")({
  staticData: { sitemap: false },
  server: { handlers: {
    POST: async ({ request }) => handleRazorpayWebhook(request, {
      secret: process.env["RAZORPAY_WEBHOOK_SECRET"],
      // The client performs no I/O until a verified event reaches the store.
      store: await createWebhookStore(),
      sendConfirmation: sendPaymentConfirmation,
    }),
  } },
});
