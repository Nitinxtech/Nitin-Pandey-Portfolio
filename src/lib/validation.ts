import { z } from "zod";

/**
 * Contact form / API payload validation. Shared between the client form
 * (for inline errors) and the `/api/contact` route handler (for real
 * enforcement — never trust the client).
 */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tell me your name.")
    .max(100, "That name is a little long — 100 characters max."),
  email: z
    .string()
    .trim()
    .min(1, "An email lets me reply.")
    .max(200)
    .pipe(z.email("That doesn't look like a valid email.")),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(4000, "That's a long letter — 4000 characters max."),
  // Honeypot field. Real visitors never fill this in; bots often do.
  company: z.string().max(0, "Spam check failed.").optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactFieldErrors = Partial<Record<keyof ContactInput, string>>;

/** Narrow a zod error into a flat field -> message map for form display. */
export function flattenContactErrors(error: z.ZodError<ContactInput>): ContactFieldErrors {
  const out: ContactFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof ContactInput | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
