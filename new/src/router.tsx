import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { RouteError } from "./routes/_inner-pages/-components/RouteError";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultErrorComponent: RouteError,
    // Content only changes on redeploy, so loader data never goes stale.
    defaultStaleTime: Number.POSITIVE_INFINITY,
    defaultViewTransition: {
      types: ({ fromLocation, toLocation }) => {
        const from = fromLocation?.pathname ?? "/";
        const to = toLocation.pathname;
        if (from === "/" && to !== "/") return ["shrink"];
        if (from !== "/" && to === "/") return ["grow"];
        return ["inner"];
      },
    },
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
