import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { complaintSchema, refundRequestSchema } from "./requests";
import { createRequestStore, notifyOwnerOfRequest, submitComplaint, submitRefundRequest } from "./requests.server";
import { requireHumanVerification } from "./turnstile.server";

const token = { turnstileToken: z.string().trim().min(1).max(2048) };

export const createComplaint = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => complaintSchema.extend(token).parse(input))
  .handler(async ({ data }) => {
    const { turnstileToken, ...complaint } = data;
    await requireHumanVerification(turnstileToken, process.env["TURNSTILE_SECRET_KEY"]);
    return submitComplaint(complaint, { store: await createRequestStore(), notify: notifyOwnerOfRequest });
  });

export const createRefundRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => refundRequestSchema.extend(token).parse(input))
  .handler(async ({ data }) => {
    const { turnstileToken, ...request } = data;
    await requireHumanVerification(turnstileToken, process.env["TURNSTILE_SECRET_KEY"]);
    return submitRefundRequest(request, { store: await createRequestStore(), notify: notifyOwnerOfRequest });
  });
