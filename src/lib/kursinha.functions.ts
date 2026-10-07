import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const input = z.object({
  reference: z.string().min(1).max(40),
  description: z.string().min(1).max(200),
  amount: z.number().nonnegative().optional(),
  customerName: z.string().max(80).optional(),
  customerPhone: z.string().max(20).optional(),
});

export type KursinhaResult =
  | { configured: false }
  | { configured: true; checkoutUrl: string };

// Creates an online payment with Kursinha. Until KURSINHA_API_KEY is saved,
// returns { configured: false } so the UI falls back to manual payment.
export const createKursinhaCheckout = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }): Promise<KursinhaResult> => {
    const apiKey = process.env["KURSINHA_API_KEY"];
    const checkoutBase = process.env["KURSINHA_CHECKOUT_URL"];
    if (!apiKey && !checkoutBase) return { configured: false };

    // TODO: replace with the official Kursinha "create charge" endpoint once API access is granted.
    if (checkoutBase) {
      const url = new URL(checkoutBase);
      url.searchParams.set("ref", data.reference);
      if (data.amount) url.searchParams.set("amount", String(data.amount));
      return { configured: true, checkoutUrl: url.toString() };
    }
    return { configured: false };
  });
