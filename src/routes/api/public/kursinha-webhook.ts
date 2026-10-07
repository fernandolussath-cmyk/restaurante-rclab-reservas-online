import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

// Receives Kursinha payment notifications. Rejects everything until
// KURSINHA_WEBHOOK_SECRET is configured and the signature matches.
export const Route = createFileRoute("/api/public/kursinha-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["KURSINHA_WEBHOOK_SECRET"];
        if (!secret) return new Response("Not configured", { status: 503 });
        const body = await request.text();
        const signature =
          request.headers.get("x-kursinha-signature") ?? request.headers.get("x-signature") ?? "";
        const expected = createHmac("sha256", secret).update(body).digest("hex");
        const a = Buffer.from(signature.replace(/^sha256=/, ""));
        const b = Buffer.from(expected);
        if (a.length !== b.length || !timingSafeEqual(a, b)) {
          return new Response("Invalid signature", { status: 401 });
        }
        // TODO: mark the matching order as paid once the Kursinha payload format is confirmed.
        console.log("[kursinha] verified event received");
        return new Response("ok");
      },
    },
  },
});
