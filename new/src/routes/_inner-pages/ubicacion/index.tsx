import { createFileRoute } from "@tanstack/react-router";
import { pageHead, SITE_LOCATION } from "#/site";
import { LocationMap } from "./-components/LocationMap";

export const Route = createFileRoute("/_inner-pages/ubicacion/")({
  head: () => pageHead({ path: "/ubicacion", title: "Ubicación" }),
  component: LocationPage,
});

function LocationPage() {
  return (
    <>
      <h1 className="sr-only">Ubicación</h1>
      <LocationMap lat={SITE_LOCATION.lat} lng={SITE_LOCATION.lng} />
    </>
  );
}
