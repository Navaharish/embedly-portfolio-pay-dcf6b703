import { describe, it, expect } from "vitest";
import { KKR_FEE, KKR_PROGRAM_ID, KKR_ROBOTICS_PAYMENT_URL } from "@/lib/kkr";
import { kkrSchema } from "@/lib/kkr-registration.functions";

const ok = { fullName: "Asha R", phone: "9876543210", whatsapp: "9876543210", email: "a@b.in", college: "SRM", department: "ECE", year: "3rd", city: "Chennai", preferredLocation: "Pammal", state: "Tamil Nadu", interest: "I love robots", experience: "", c1: true, c2: true, c3: true, c4: true };

describe("KKR Chennai program", () => {
  it("is a fixed ₹8,500 package", () => expect(KKR_FEE).toBe(8500));
  it("uses its own program id", () => expect(KKR_PROGRAM_ID).toBe("KKR_CHENNAI_8500"));
  it("pays on the ₹8,500 Razorpay page", () => expect(KKR_ROBOTICS_PAYMENT_URL).toBe("https://rzp.io/rzp/2DlV17E"));
  it("accepts a complete form", () => expect(kkrSchema.safeParse(ok).success).toBe(true));
  it("rejects when the mandatory kit box is not ticked", () => expect(kkrSchema.safeParse({ ...ok, c2: false }).success).toBe(false));
});
