import { z } from "zod";

// Zod's JIT probes `new Function`, which the CSP reports as a violation.
z.config({ jitless: true });

export const PHONE_PREFIX = "54";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "el nombre debe tener al menos 3 caracteres")
    .max(60, "el nombre no puede tener más de 60 caracteres"),
  email: z
    .string()
    .trim()
    .max(254, "el email no puede tener más de 254 caracteres")
    .pipe(z.email("el formato de email es incorrecto")),
  phone: z
    .string()
    .regex(/^(54(\d{10})?)?$/, "el teléfono debe tener 10 dígitos")
    .transform((phone) => (phone === PHONE_PREFIX ? "" : phone)),
  message: z
    .string()
    .trim()
    .max(2000, "el mensaje no puede tener más de 2000 caracteres"),
  website: z.string().max(2048),
});

export const contactRequestSchema = contactSchema.extend({
  turnstileToken: z.string().min(1).max(2048),
});

export type ContactFormValues = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
export type ContactRequest = z.input<typeof contactRequestSchema>;
