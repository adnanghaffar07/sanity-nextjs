"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { TURNSTILE_SITE_KEY } from "./TurnstileWidget";
import { FormSubmitError, submitForm } from "@/lib/forms/client/submitForm";
import { markConversion } from "@/lib/forms/client/conversion";
import PhoneInput, { type CountryData } from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { phoneNumberError, type PhoneCountry } from "@/lib/forms/phone-rules";

type Errors = {
  name?: string;
  email?: string;
  phone?: string;
  lookingFor?: string;
  captcha?: string;
  form?: string;
};

const validateEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

type HeroContactFormProps = {
  variant?: "default" | "blue";
  pageName?: string;
  heading?: string;
  subheading?: string;
};

const DEFAULT_HEADING = "Ready to innovate your business?";
const DEFAULT_SUBHEADING = "We are here! Let's kick-off our journey to success.";

export default function HeroContactForm({ variant = "default", pageName, heading, subheading }: HeroContactFormProps) {
  const isBlueVariant = variant === "blue";

  const containerClass = isBlueVariant
    ? "mx-auto w-[min(92vw,24rem)] xl:w-[min(32vw,30rem)] rounded-[clamp(1rem,1.8vw,1.2rem)] bg-[#1D92FB] p-[clamp(1rem,1.4vw,2rem)] shadow-2xl"
    : "mx-auto w-[min(92vw,24rem)] xl:w-[min(32vw,30rem)] rounded-[clamp(1rem,1.8vw,1.2rem)] border border-white/20 bg-white/10 p-[clamp(1rem,1.4vw,2rem)] shadow-2xl backdrop-blur-xl";

  const titleClass = isBlueVariant
    ? "text-[clamp(1rem,1.5vw,1.8rem)] font-bold text-white leading-tight"
    : "text-[clamp(1rem,1.5vw,1.8rem)] font-bold text-white leading-tight";

  const subtitleClass = isBlueVariant
    ? "mt-2 text-[clamp(0.75rem,0.9vw,0.95rem)] text-white/90"
    : "mt-2 text-[clamp(0.75rem,0.9vw,0.95rem)] text-white/80";

  const inputClass = isBlueVariant
    ? "w-full rounded-xl border border-white/30 bg-white px-[clamp(0.75rem,1vw,1rem)] py-[clamp(0.55rem,0.8vw,0.85rem)] text-[clamp(0.75rem,0.9vw,0.95rem)] text-black placeholder:text-gray-500"
    : "w-full rounded-xl border border-white/20 bg-white/5 px-[clamp(0.75rem,1vw,1rem)] py-[clamp(0.55rem,0.8vw,0.85rem)] text-[clamp(0.75rem,0.9vw,0.95rem)] text-white placeholder:text-white/50";

  // react-phone-input-2 ships its own input styles, so these need "!" to win.
  const phoneInputClass = isBlueVariant
    ? "!w-full !h-auto !leading-[18px] !rounded-xl !border !border-white/30 !bg-white !py-[clamp(0.55rem,0.8vw,0.85rem)] !pl-14 !pr-[clamp(0.75rem,1vw,1rem)] !text-[clamp(0.75rem,0.9vw,0.95rem)] !text-black"
    : "!w-full !h-auto !leading-[18px] !rounded-xl !border !border-white/20 !bg-white/5 !py-[clamp(0.55rem,0.8vw,0.85rem)] !pl-14 !pr-[clamp(0.75rem,1vw,1rem)] !text-[clamp(0.75rem,0.9vw,0.95rem)] !text-white";

  const errorClass = isBlueVariant
    ? "text-[clamp(0.72rem,0.88vw,0.9rem)] text-rose-100"
    : "text-[clamp(0.72rem,0.88vw,0.9rem)] text-rose-300";


  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); // digits, country code first
  const [phoneCountry, setPhoneCountry] = useState<PhoneCountry>();
  const [lookingFor, setLookingFor] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileInstance | undefined>(undefined);

  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  // One step: validate, send, then go to /thankyou, which records the conversion.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!name.trim()) nextErrors.name = "Name is required.";
    if (!email.trim()) nextErrors.email = "Email is required.";
    else if (!validateEmail(email)) nextErrors.email = "Please enter a valid email address.";
    const phoneError = phoneNumberError(phone, phoneCountry);
    if (phoneError) nextErrors.phone = phoneError;
    if (!turnstileToken) nextErrors.captcha = "Please complete the verification above the button.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await submitForm("hero-form", {
        fields: { name, email, phone: `+${phone}`, lookingFor },
        details: { Service: pageName },
        captchaToken: turnstileToken,
      });
      markConversion("hero-form", name);
      router.push("/thankyou");
      // Leave the button in its loading state while the next page loads.
    } catch (error) {
      // Turnstile tokens are single-use: get a fresh one for the next attempt.
      setTurnstileToken("");
      turnstileRef.current?.reset();
      setErrors({
        ...(error instanceof FormSubmitError ? error.fieldErrors : {}),
        form:
          error instanceof FormSubmitError
            ? error.message
            : "Something went wrong. Please try again later.",
      });
      setLoading(false);
    }
  };

  return (
    <div className={containerClass}>
      <div className="mb-[clamp(0.9rem,1.2vw,1.5rem)]">
        <p className={titleClass}>{heading?.trim() || DEFAULT_HEADING}</p>
        <p className={subtitleClass}>{subheading?.trim() || DEFAULT_SUBHEADING}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-[clamp(0.65rem,0.9vw,0.9rem)]">
        <input
          type="text"
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full Name"
          aria-label="Full Name"
          aria-invalid={!!errors.name}
          className={inputClass}
        />
        {errors.name && <p className={errorClass}>{errors.name}</p>}

        <input
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          aria-invalid={!!errors.email}
          className={inputClass}
        />
        {errors.email && <p className={errorClass}>{errors.email}</p>}

        <PhoneInput
          country="us"
          preferredCountries={["us", "gb", "ca", "au", "ae", "pk"]}
          enableSearch
          countryCodeEditable={false}
          value={phone}
          onChange={(value, data) => {
            setPhone(value);
            const country = data as Partial<CountryData>;
            setPhoneCountry(country.dialCode ? country : undefined);
          }}
          onMount={(value, data) => {
            const country = data as Partial<CountryData>;
            if (country.dialCode) setPhoneCountry(country);
          }}
          inputProps={{ name: "phone", autoComplete: "tel", "aria-label": "Contact Number", "aria-invalid": !!errors.phone }}
          placeholder="Contact Number"
          specialLabel=""
          containerClass="hero-phone !w-full"
          inputClass={phoneInputClass}
          buttonClass={isBlueVariant ? "!rounded-l-xl !border-white/30 !bg-white" : "hero-phone-flag !rounded-l-xl !border-white/20 !bg-transparent"}
          dropdownClass="!text-black !rounded-lg"
          searchClass="!w-[90%]"
        />
        {errors.phone && <p className={errorClass}>{errors.phone}</p>}

        <input
          type="text"
          name="lookingFor"
          value={lookingFor}
          onChange={(e) => setLookingFor(e.target.value)}
          placeholder="What do you need help with? (optional)"
          aria-label="What do you need help with? (optional)"
          className={inputClass}
        />

        <Turnstile
          ref={turnstileRef}
          siteKey={TURNSTILE_SITE_KEY}
          onSuccess={(token) => setTurnstileToken(token)}
          onExpire={() => setTurnstileToken("")}
          options={{ size: "flexible" }}
        />
        {errors.captcha && <p className={errorClass}>{errors.captcha}</p>}
        {errors.form && (
          <p className={errorClass} role="alert">
            {errors.form}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F7E022] px-[clamp(0.75rem,1vw,1rem)] py-[clamp(0.55rem,0.8vw,0.85rem)] text-[clamp(0.75rem,0.9vw,0.95rem)] font-semibold text-black transition hover:bg-[#e6d01e] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Sending...
            </>
          ) : (
            "Get a Free Consultation"
          )}
        </button>
      </form>
    </div>
  );
}
