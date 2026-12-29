import {
  handleStoryblokWebhook,
  type StoryblokWebhookEnv,
} from "../../src/services/storyblok-webhook/handler";

type PagesContext = { request: Request; env: StoryblokWebhookEnv };

export function onRequestPost({ request, env }: PagesContext) {
  return handleStoryblokWebhook(request, env);
}
