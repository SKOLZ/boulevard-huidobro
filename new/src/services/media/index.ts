import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import type { ISbStoryData } from "storyblok-js-client";
import { getStoryblokClient } from "#/integrations/storyblok/client";
import { SITE_NAME } from "#/site";
import { resolveMedia } from "#/utils/media";
import type { MediaPage } from "#storyblok/components";
import { MEDIA_FOLDER, MEDIA_PER_PAGE, MEDIA_TYPE } from "./constants";
import type { MediaBlock, MediaItem } from "./types";

function toMediaItems(block: MediaBlock): MediaItem[] {
  const media = resolveMedia(block, SITE_NAME);
  return media ? [{ ...media, id: block._uid }] : [];
}

export const fetchMedia = createServerFn({ method: "GET" })
  .validator((data: { page: number }) => {
    if (!Number.isInteger(data.page) || data.page < 1) {
      throw new Error(`Invalid media page: ${data.page}`);
    }
    return data;
  })
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data }) => {
    const { data: payload } = await getStoryblokClient().getStories({
      content_type: MEDIA_TYPE,
      starts_with: `${MEDIA_FOLDER}/`,
      version: "published",
      per_page: 1,
    });

    const story = payload.stories[0] as ISbStoryData<MediaPage> | undefined;
    const allItems = (story?.content.items ?? []).flatMap(toMediaItems);
    const start = (data.page - 1) * MEDIA_PER_PAGE;

    return {
      items: allItems.slice(start, start + MEDIA_PER_PAGE),
      totalItems: allItems.length,
      totalPages: Math.ceil(allItems.length / MEDIA_PER_PAGE),
    };
  });
