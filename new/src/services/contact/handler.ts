import { type ContactData, contactRequestSchema } from "./schema";

const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type ContactEnv = {
  TURNSTILE_SECRET_KEY?: string;
  HEROTOFU_API_URL?: string;
};

export async function handleContactRequest(
  request: Request,
  env: ContactEnv,
): Promise<Response> {
  const body = await request.json().catch(() => null);
  const parsed = contactRequestSchema.safeParse(body);
  if (!parsed.success) return reply(400);

  const { turnstileToken, website, ...contact } = parsed.data;

  // Honeypot: report success so bots don't learn they were caught.
  if (website) return reply(200);

  const { TURNSTILE_SECRET_KEY, HEROTOFU_API_URL } = env;
  if (!TURNSTILE_SECRET_KEY || !HEROTOFU_API_URL) {
    console.error(
      "Contact form: TURNSTILE_SECRET_KEY or HEROTOFU_API_URL is not set",
    );
    return reply(500);
  }

  try {
    const isHuman = await verifyTurnstile(
      TURNSTILE_SECRET_KEY,
      turnstileToken,
      request.headers.get("CF-Connecting-IP"),
    );
    if (!isHuman) return reply(403);

    const delivery = await deliver(HEROTOFU_API_URL, contact);
    if (delivery.ok) return reply(200);

    console.error(`Contact form: HeroTofu responded ${delivery.status}`);
  } catch (error) {
    console.error("Contact form: upstream request failed", error);
  }
  return reply(502);
}

function reply(status: number) {
  return Response.json({ ok: status === 200 }, { status });
}

async function verifyTurnstile(
  secret: string,
  token: string,
  ip: string | null,
) {
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);

  const response = await fetch(SITEVERIFY_URL, { method: "POST", body });
  const outcome = (await response.json()) as { success: boolean };
  return outcome.success;
}

function deliver(
  url: string,
  { name, email, phone, message }: Omit<ContactData, "website">,
) {
  const body = new FormData();
  body.append("name", name);
  body.append("email", email);
  body.append("phone", phone);
  body.append("message", message);

  return fetch(url, { method: "POST", body });
}
