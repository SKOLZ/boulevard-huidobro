import { createFileRoute, Outlet } from "@tanstack/react-router";
import { InnerPageShell } from "./-components/InnerPageShell";

export const Route = createFileRoute("/_inner-pages")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <InnerPageShell>
      <Outlet />
    </InnerPageShell>
  );
}
