import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requirePaymentsAdmin } from "@/lib/admin-payments.server";

function client(email: string | null, role: boolean, verified = true) {
  const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: role ? { role: "admin" } : null, error: null }) };
  return { auth: { getUser: vi.fn().mockResolvedValue({ data: { user: email ? { id: "caller-id", email, email_confirmed_at: verified ? "2026-12-31" : null } : null }, error: null }) }, from: vi.fn().mockReturnValue(query) } as unknown as SupabaseClient<Database>;
}

describe("private payments access", () => {
  it("allows the verified designated administrator with an admin role", async () => {
    await expect(requirePaymentsAdmin(client("admin@squaroots.com", true))).resolves.toBeUndefined();
  });
  it("denies a different email even with an admin role", async () => {
    await expect(requirePaymentsAdmin(client("other@example.com", true))).rejects.toThrow("Administrator access required");
  });
  it("denies the designated email without an admin role", async () => {
    await expect(requirePaymentsAdmin(client("admin@squaroots.com", false))).rejects.toThrow("Administrator access required");
  });
  it("denies an unverified email", async () => {
    await expect(requirePaymentsAdmin(client("admin@squaroots.com", true, false))).rejects.toThrow("Administrator access required");
  });
  it("denies an unsigned caller", async () => {
    await expect(requirePaymentsAdmin(client(null, false))).rejects.toThrow("Administrator access required");
  });
});