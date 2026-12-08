import { createFileRoute } from "@tanstack/react-router";
import { handleContactRequest } from "#/services/contact/handler";

// Only for `pnpm dev`: the deployed site is static, so functions/api/contact.ts answers there.
export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: ({ request }) =>
        handleContactRequest(request, {
          TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
          HEROTOFU_API_URL: process.env.HEROTOFU_API_URL,
        }),
    },
  },
});
