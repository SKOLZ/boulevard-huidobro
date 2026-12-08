import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleContactRequest } from "./handler";

const ENV = {
  TURNSTILE_SECRET_KEY: "secret",
  HEROTOFU_API_URL: "https://herotofu.test/form",
};

const VALID_BODY = {
  name: "Ana Pérez",
  email: "ana@example.com",
  phone: "541112345678",
  message: "Quiero más información",
  website: "",
  turnstileToken: "token",
};

const fetchMock = vi.fn<typeof fetch>();

function contactRequest(body: unknown, headers?: HeadersInit) {
  return new Request("https://site.test/api/contact", {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function mockUpstream({ captcha = true, delivery = 200 } = {}) {
  fetchMock.mockImplementation(async (url) =>
    url === ENV.HEROTOFU_API_URL
      ? new Response(null, { status: delivery })
      : Response.json({ success: captcha }),
  );
}

function sentTo(url: string) {
  return fetchMock.mock.calls
    .filter(([target]) => target === url)
    .map(([, init]) => Object.fromEntries(init?.body as FormData));
}

const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  mockUpstream();
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("handleContactRequest", () => {
  it("verifies the captcha and delivers the contact fields only", async () => {
    const response = await handleContactRequest(
      contactRequest(VALID_BODY, { "CF-Connecting-IP": "203.0.113.7" }),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(sentTo(SITEVERIFY_URL)).toEqual([
      { secret: "secret", response: "token", remoteip: "203.0.113.7" },
    ]);
    expect(sentTo(ENV.HEROTOFU_API_URL)).toEqual([
      {
        name: "Ana Pérez",
        email: "ana@example.com",
        phone: "541112345678",
        message: "Quiero más información",
      },
    ]);
  });

  it("omits the visitor IP when Cloudflare doesn't provide it", async () => {
    await handleContactRequest(contactRequest(VALID_BODY), ENV);

    expect(sentTo(SITEVERIFY_URL)).toEqual([
      { secret: "secret", response: "token" },
    ]);
  });

  it.each(["54", ""])("delivers an empty phone for %j", async (phone) => {
    const response = await handleContactRequest(
      contactRequest({ ...VALID_BODY, phone }),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(sentTo(ENV.HEROTOFU_API_URL)[0]?.phone).toBe("");
  });

  it("accepts a blank message", async () => {
    const response = await handleContactRequest(
      contactRequest({ ...VALID_BODY, message: "  " }),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(sentTo(ENV.HEROTOFU_API_URL)[0]?.message).toBe("");
  });

  it.each([
    ["malformed JSON", "{"],
    ["a non-object body", "null"],
    ["a short name", { ...VALID_BODY, name: "  A  " }],
    ["a long name", { ...VALID_BODY, name: "a".repeat(61) }],
    ["an invalid email", { ...VALID_BODY, email: "ana@" }],
    ["an incomplete phone", { ...VALID_BODY, phone: "5411" }],
    ["a long message", { ...VALID_BODY, message: "a".repeat(2001) }],
    ["a missing token", { ...VALID_BODY, turnstileToken: "" }],
  ])("rejects %s without calling any service", async (_label, body) => {
    const response = await handleContactRequest(contactRequest(body), ENV);

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("pretends to succeed when the honeypot is filled", async () => {
    const response = await handleContactRequest(
      contactRequest({ ...VALID_BODY, website: "https://spam.test" }),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("doesn't deliver when the captcha is rejected", async () => {
    mockUpstream({ captcha: false });

    const response = await handleContactRequest(
      contactRequest(VALID_BODY),
      ENV,
    );

    expect(response.status).toBe(403);
    expect(sentTo(ENV.HEROTOFU_API_URL)).toEqual([]);
  });

  it("reports a rejected delivery", async () => {
    mockUpstream({ delivery: 422 });

    const response = await handleContactRequest(
      contactRequest(VALID_BODY),
      ENV,
    );

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false });
  });

  it("reports an unreachable service", async () => {
    fetchMock.mockRejectedValue(new Error("network"));

    const response = await handleContactRequest(
      contactRequest(VALID_BODY),
      ENV,
    );

    expect(response.status).toBe(502);
  });

  it("fails without calling any service when a secret is missing", async () => {
    const response = await handleContactRequest(contactRequest(VALID_BODY), {
      ...ENV,
      TURNSTILE_SECRET_KEY: undefined,
    });

    expect(response.status).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
