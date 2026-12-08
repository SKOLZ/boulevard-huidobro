import {
  type ContactEnv,
  handleContactRequest,
} from "../../src/services/contact/handler";

type PagesContext = { request: Request; env: ContactEnv };

export function onRequestPost({ request, env }: PagesContext) {
  return handleContactRequest(request, env);
}
