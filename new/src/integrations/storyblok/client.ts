import "@tanstack/react-start/server-only";
import { Storyblok } from "storyblok-js-client";

const REGIONS = ["eu", "us", "ap", "ca", "cn"] as const;
type Region = (typeof REGIONS)[number];

const VERSIONS = ["draft", "published"] as const;
type Version = (typeof VERSIONS)[number];

function isRegion(value: string): value is Region {
  return (REGIONS as readonly string[]).includes(value);
}

function isVersion(value: string): value is Version {
  return (VERSIONS as readonly string[]).includes(value);
}

let client: Storyblok | undefined;

export function getStoryblokClient(): Storyblok {
  const accessToken = process.env.STORYBLOK_TOKEN;
  const region = process.env.STORYBLOK_REGION;
  // The API defaults to "published" regardless of token, so drafts must be opted into explicitly.
  // "draft" requires a preview token.
  const version = process.env.STORYBLOK_VERSION ?? "published";

  if (!accessToken || !region) {
    throw new Error(
      "STORYBLOK_TOKEN and STORYBLOK_REGION must be set. Add them to new/.env for local builds, or set them in the Cloudflare Pages build environment for production.",
    );
  }

  if (!isRegion(region)) {
    throw new Error(
      `STORYBLOK_REGION must be one of ${REGIONS.join(", ")}. Got "${region}".`,
    );
  }

  if (!isVersion(version)) {
    throw new Error(
      `STORYBLOK_VERSION must be one of ${VERSIONS.join(", ")}. Got "${version}".`,
    );
  }

  client ??= new Storyblok({
    accessToken,
    region,
    version,
  });
  return client;
}
