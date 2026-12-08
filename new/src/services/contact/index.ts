import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import type { ISbStoryData } from "storyblok-js-client";
import { getStoryblokClient } from "#/integrations/storyblok/client";
import type { ContactPage } from "#storyblok/components";

const CONTACT_TYPE = "contact_page";
const CONTACT_FOLDER = "contacto";

export const fetchContactInformation = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const { data } = await getStoryblokClient().getStories({
      content_type: CONTACT_TYPE,
      starts_with: `${CONTACT_FOLDER}/`,
      version: "published",
      per_page: 1,
    });

    const story = data.stories[0] as ISbStoryData<ContactPage> | undefined;
    if (!story) return null;

    const { email, phone, address } = story.content;
    return { email, phone, address };
  });
