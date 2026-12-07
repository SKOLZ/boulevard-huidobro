import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import type { ISbStoryData } from "storyblok-js-client";
import { getStoryblokClient } from "#/integrations/storyblok/client";
import type { ProjectPage } from "#storyblok/components";

const PROJECT_TYPE = "project_page";
const PROJECT_FOLDER = "proyecto";

// Storyblok types custom link attributes as `unknown`, but the rich text is plain JSON.
export const fetchProject = createServerFn({
  method: "GET",
  strict: { output: false },
})
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const { data } = await getStoryblokClient().getStories({
      content_type: PROJECT_TYPE,
      starts_with: `${PROJECT_FOLDER}/`,
      version: "published",
      per_page: 1,
    });

    const story = data.stories[0] as ISbStoryData<ProjectPage> | undefined;
    return story?.content.content ?? null;
  });
