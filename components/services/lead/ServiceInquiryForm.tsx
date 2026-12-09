"use client";

// Short inquiry form for a service page: name, email and one question about
// the project. Sent as the "service-inquiry" form with the service name.

import { useState, type FormEvent } from "react";
import { submitForm, FormSubmitError } from "@/lib/forms/client/submitForm";
import { CAPTCHA_MISSING_MESSAGE, useTurnstile } from "@/components/forms/useTurnstile";
import type { LeadPage } from "./lead-pages";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Fields = { name: string; email: string; message: string };
const EMPTY: Fields = { name: "", email: "", message: "" };

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1D92FB] focus:ring-2 focus:ring-[#1D92FB]/20 aria-[invalid=true]:border-rose-500";

export default function ServiceInquiryForm({ page }: { page: LeadPage }) {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const captcha = useTurnstile();

  const update = (key: keyof Fields) => (event: { target: { value: string } }) => {
    setFields((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = () => {
    const found: typeof errors = {};
    if (!fields.name.trim()) found.name = "Enter your name.";
    if (!fields.email.trim()) found.email = "Enter your email address.";
    else if (!EMAIL.test(fields.email.trim())) found.email = "Enter an email address like name@company.com.";
    if (!fields.message.trim()) found.message = "Tell us a little about your project.";
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;
    if (!captcha.token) {
      setFormError(CAPTCHA_MISSING_MESSAGE);
      return;
    }

    setSending(true);
    try {
      await submitForm(
        "service-inquiry",
        {
          fields: { name: fields.name, email: fields.email, lookingFor: page.service, message: fields.message },
          details: { Service: page.service },
          captchaToken: captcha.token,
        },
        { trackConversion: true }
      );
      setSent(true);
      setFields(EMPTY);
    } catch (error) {
      if (error instanceof FormSubmitError && Object.keys(error.fieldErrors).length) {
        setErrors(error.fieldErrors as typeof errors);
      }
      setFormError(error instanceof Error ? error.message : "Sorry, something went wrong. Please try again.");
    } finally {
      captcha.reset();
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="rounded-2xl bg-emerald-50 p-6 text-emerald-900 ring-1 ring-emerald-200">
        <p className="text-lg font-semibold">Thanks, we have your request.</p>
        <p className="mt-2 text-base">
          We&apos;ll review your {page.service} project and email you about next steps and a quote. Check your inbox for a
          confirmation.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="inquiry-name" label="Name" error={errors.name}>
          <input id="inquiry-name" name="name" autoComplete="name" value={fields.name} onChange={update("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "inquiry-name-error" : undefined} className={inputClass} />
        </Field>
        <Field id="inquiry-email" label="Email" error={errors.email}>
          <input id="inquiry-email" name="email" type="email" autoComplete="email" value={fields.email} onChange={update("email")} aria-invalid={!!errors.email} aria-describedby={errors.email ? "inquiry-email-error" : undefined} className={inputClass} />
        </Field>
      </div>
      <Field id="inquiry-message" label={page.question} error={errors.message}>
        <textarea id="inquiry-message" name="message" rows={4} value={fields.message} onChange={update("message")} placeholder={page.placeholder} aria-invalid={!!errors.message} aria-describedby={errors.message ? "inquiry-message-error" : undefined} className={inputClass} />
      </Field>

      {captcha.widget}

      {formError && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-xl bg-[#f7e022] px-6 py-3.5 text-base font-semibold text-slate-900 transition hover:bg-[#e6c91e] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {sending ? "Sending…" : "Request a Quote"}
      </button>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
