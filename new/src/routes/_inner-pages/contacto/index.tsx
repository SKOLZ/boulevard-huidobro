import { createFileRoute } from "@tanstack/react-router";
import EnvelopeIcon from "#/assets/icons/envelope.svg?react";
import LocationIcon from "#/assets/icons/location.svg?react";
import PhoneIcon from "#/assets/icons/phone.svg?react";
import { fetchContactInformation } from "#/services/contact";
import { pageHead } from "#/site";
import { ContactForm } from "./-components/ContactForm";
import styles from "./styles.module.css";

export const Route = createFileRoute("/_inner-pages/contacto/")({
  loader: () => fetchContactInformation(),
  head: () =>
    pageHead({
      path: "/contacto",
      title: "Contacto",
      description:
        "Ponete en contacto con nosotros para recibir más información sobre Boulevard Huidobro.",
    }),
  component: ContactPage,
});

function ContactPage() {
  const info = Route.useLoaderData();

  return (
    <div className={`surface ${styles.contactContainer}`}>
      <h1 className="sr-only">Contacto</h1>
      <ContactForm />
      {info && (
        <ul className={styles.contactInfoFields}>
          {info.email && (
            <li className={styles.contactInfoField}>
              <EnvelopeIcon className={styles.icon} aria-hidden="true" />
              {info.email}
            </li>
          )}
          {info.phone && (
            <li className={styles.contactInfoField}>
              <PhoneIcon className={styles.icon} aria-hidden="true" />
              {info.phone}
            </li>
          )}
          {info.address && (
            <li className={styles.contactInfoField}>
              <LocationIcon className={styles.icon} aria-hidden="true" />
              {info.address}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
