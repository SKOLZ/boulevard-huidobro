import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import cn from "classnames";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import PhoneInputModule from "react-phone-input-2";
import { toast } from "#/components/Toaster/toast";
import {
  type ContactData,
  type ContactFormValues,
  type ContactRequest,
  contactSchema,
  PHONE_PREFIX,
} from "#/services/contact/schema";
import "react-phone-input-2/lib/style.css";
import "#/styles/overrides/react-phone-input-2-overrides.css";
import styles from "./styles.module.css";

// CommonJS package: Node's ESM loader returns the whole exports object as the default import.
const PhoneInput =
  (PhoneInputModule as unknown as { default?: typeof PhoneInputModule })
    .default ?? PhoneInputModule;

const DEFAULT_VALUES: ContactFormValues = {
  name: "",
  email: "",
  phone: PHONE_PREFIX,
  message: "",
  website: "",
};

async function sendContact(body: ContactRequest) {
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export function ContactForm() {
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    control,
  } = useForm<ContactFormValues, unknown, ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const clearToken = () => setTurnstileToken("");

  const onSubmit = async (contact: ContactData) => {
    const ok = await sendContact({ ...contact, turnstileToken });

    // Tokens are single use, so every attempt needs a new one.
    clearToken();
    turnstileRef.current?.reset();

    if (ok) {
      reset();
      toast.success("Mensaje enviado correctamente");
    } else {
      toast.error(
        "Hubo un error al enviar el mensaje. Podés escribirnos a boulevardhuidobro@gmail.com",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={styles.contactForm}
      noValidate
    >
      <div className={styles.fieldsRow}>
        <div className={styles.contactField}>
          <label htmlFor="name" className={styles.contactLabel}>
            Nombre*
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            // biome-ignore lint/a11y/noAutofocus: the form is the page's main content
            autoFocus
            className={styles.input}
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name && "name-error"}
            {...register("name")}
          />
          {errors.name && (
            <p id="name-error" className={styles.contactError}>
              {errors.name.message}
            </p>
          )}
        </div>
        <div className={styles.contactField}>
          <label htmlFor="email" className={styles.contactLabel}>
            Email*
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={styles.input}
            aria-required="true"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email && "email-error"}
            {...register("email")}
          />
          {errors.email && (
            <p id="email-error" className={styles.contactError}>
              {errors.email.message}
            </p>
          )}
        </div>
        <div className={styles.contactField}>
          <label htmlFor="phone" className={styles.contactLabel}>
            Teléfono
          </label>
          <Controller
            name="phone"
            control={control}
            render={({ field: { onChange, onBlur, value } }) => (
              <PhoneInput
                containerClass={styles.phoneContainer}
                inputClass={cn(styles.input, styles.phoneInput)}
                buttonClass={styles.phoneFlagSelector}
                inputProps={{
                  id: "phone",
                  name: "phone",
                  autoComplete: "tel",
                  "aria-invalid": !!errors.phone,
                  "aria-describedby": errors.phone && "phone-error",
                }}
                country="ar"
                value={value}
                onChange={(phone) => onChange(phone)}
                onBlur={onBlur}
                specialLabel=""
                disableDropdown
                placeholder="+54 (11) 1234 5678"
                defaultMask="(..) .... ...."
                alwaysDefaultMask
              />
            )}
          />
          {errors.phone && (
            <p id="phone-error" className={styles.contactError}>
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>
      <div className={styles.contactField}>
        <label htmlFor="message" className={styles.contactLabel}>
          Mensaje
        </label>
        <textarea
          id="message"
          rows={5}
          className={cn(styles.input, styles.textarea)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message && "message-error"}
          {...register("message")}
        />
        {errors.message && (
          <p id="message-error" className={styles.contactError}>
            {errors.message.message}
          </p>
        )}
      </div>
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>
      <Turnstile
        ref={turnstileRef}
        siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
        options={{ theme: "light", language: "es" }}
        onSuccess={setTurnstileToken}
        onExpire={clearToken}
        onError={clearToken}
      />
      <button
        type="submit"
        className={styles.contactButton}
        disabled={isSubmitting || !turnstileToken}
      >
        {isSubmitting ? (
          <>
            <span className={styles.loader} />
            <span className="sr-only">Enviando</span>
          </>
        ) : (
          "Contactar"
        )}
      </button>
    </form>
  );
}
