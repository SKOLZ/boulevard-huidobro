import "@tanstack/react-start/server-only";
import { Storyblok } from "storyblok-js-client";

let client: Storyblok | undefined;

export function getStoryblokClient(): Storyblok {
  const accessToken = process.env.STORYBLOK_TOKEN;
  const region = process.env.STORYBLOK_REGION;

  if (!accessToken || !region) {
    throw new Error(
      "STORYBLOK_TOKEN and STORYBLOK_REGION must be set. Add them to new/.env for local builds, or set them in the Cloudflare Pages build environment for production.",
    );
  }

  client ??= new Storyblok({
    accessToken,
    region,
  });
  return client;
}
