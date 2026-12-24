"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CheckCircle2, Handshake, Loader2, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { getUserFacingError } from "@/lib/error-message";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  category: z.enum(["GENERAL", "PARTNERSHIP", "FEEDBACK", "SUPPORT"]),
  message: z.string().trim().min(10, "Please write at least 10 characters").max(2000),
  website: z.string().max(200).optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      category: "GENERAL",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await api.post("/api/contact", values);
      setSubmitted(true);
      form.reset();
      toast.success("Your message has been sent.");
    } catch (error) {
      toast.error(getUserFacingError(error, "Could not send your message. Please try again."));
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">Get in touch</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-4xl">
          Contact BookHuntBD
        </h1>
        <p className="mt-3 text-base leading-7 text-[var(--color-text-secondary)]">
          Have a question, feedback, or want to discuss a bookshop partnership? Send us a message below.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6">
            <div className="flex items-center gap-2.5 text-[var(--color-primary)]">
              <Handshake className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Retailer partnerships</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--color-text-secondary)]">
              BookHuntBD is open to discussing partnerships with online bookstores and book retailers in Bangladesh. Potential arrangements may include:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--color-text-secondary)]">
              <li>Listing retailer book offers, subject to the retailer’s permission and an agreed data-access method.</li>
              <li>Affiliate links or commission-based referrals, where an authorized affiliate arrangement exists.</li>
              <li>Sponsored banners and separate promotional placements.</li>
              <li>Other mutually agreed partnership opportunities.</li>
            </ul>
            <p className="mt-4 text-xs leading-5 text-[var(--color-text-muted)]">
              All retailer partnerships are handled through direct communication with the BookHuntBD team. Submitting an inquiry does not automatically create or enable a retailer integration.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-muted)]/60 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)]">
              <Mail className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
              General inquiries & support
            </div>
            <p className="mt-2 text-xs leading-5 text-[var(--color-text-secondary)]">
              You can also use this form for bug reports, broken listing links, or data deletion requests.
            </p>
          </section>
        </div>

        <div className="lg:col-span-3">
          {submitted ? (
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-8 text-center" role="status">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-semibold text-[var(--color-text-primary)]">Message received</h2>
              <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                Thank you for reaching out. We’ve recorded your message and will review it soon.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 min-h-11 rounded-xl border border-[var(--color-border)] px-5 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-bg-muted)]"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6 sm:p-8"
              noValidate
            >
              {/* Honeypot field hidden from users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...form.register("website")} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[var(--color-text-primary)]">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    {...form.register("name")}
                    aria-invalid={form.formState.errors.name ? true : undefined}
                    className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3.5 text-sm text-[var(--color-text-primary)]"
                  />
                  {form.formState.errors.name && (
                    <p className="text-xs text-[var(--color-danger)]">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[var(--color-text-primary)]">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    {...form.register("email")}
                    aria-invalid={form.formState.errors.email ? true : undefined}
                    className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3.5 text-sm text-[var(--color-text-primary)]"
                  />
                  {form.formState.errors.email && (
                    <p className="text-xs text-[var(--color-danger)]">{form.formState.errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-category" className="block text-sm font-medium text-[var(--color-text-primary)]">
                  Inquiry type
                </label>
                <select
                  id="contact-category"
                  {...form.register("category")}
                  className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3.5 text-sm text-[var(--color-text-primary)]"
                >
                  <option value="GENERAL">General inquiry</option>
                  <option value="PARTNERSHIP">Retailer partnership</option>
                  <option value="FEEDBACK">Feedback</option>
                  <option value="SUPPORT">Support / issue report</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-sm font-medium text-[var(--color-text-primary)]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  {...form.register("message")}
                  aria-invalid={form.formState.errors.message ? true : undefined}
                  placeholder="How can we help?"
                  className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-3.5 text-sm text-[var(--color-text-primary)]"
                />
                {form.formState.errors.message && (
                  <p className="text-xs text-[var(--color-danger)]">{form.formState.errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)] disabled:opacity-50 sm:w-auto"
              >
                {form.formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                Send message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
