"use client";

// Phone field with a country-code picker. The value is digits only, country
// code first (as react-phone-input-2 gives it); send it with toInternational().
// Check it with phoneNumberError(value, country) from lib/forms/phone-rules.

import { useState } from "react";
import PhoneInput, { type CountryData } from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import type { PhoneCountry } from "@/lib/forms/phone-rules";

type Props = {
  value: string;
  onChange: (value: string, country: PhoneCountry | undefined) => void;
  onBlur?: () => void;
  /** Classes for the text box. The picker ships its own styles, so prefix each with "!". */
  inputClassName: string;
  /** Classes for the flag button (also "!"-prefixed). */
  buttonClassName?: string;
  placeholder?: string;
  ariaLabel?: string;
  name?: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  /** Initial country, ISO code. */
  defaultCountry?: string;
};

const PREFERRED = ["us", "gb", "ca", "au", "ae", "pk"];

const asCountry = (data: CountryData | object): PhoneCountry | undefined =>
  "dialCode" in data ? data : undefined;

export default function CountryPhoneInput({
  value,
  onChange,
  onBlur,
  inputClassName,
  buttonClassName = "",
  placeholder = "Phone number",
  ariaLabel = "Phone number",
  name = "phone",
  required,
  invalid,
  describedBy,
  defaultCountry = "us",
}: Props) {
  // When a form resets the value to "", keep showing the chosen country code:
  // with the code not editable, an empty box would refuse typing.
  const [dialCode, setDialCode] = useState("");
  const report = (next: string, data: CountryData | object) => {
    const country = asCountry(data);
    if (country?.dialCode) setDialCode(country.dialCode);
    onChange(next, country);
  };

  return (
    <PhoneInput
      country={defaultCountry}
      preferredCountries={PREFERRED}
      enableSearch
      countryCodeEditable={false}
      value={value || dialCode}
      // Report the starting country so the digit check works before any typing.
      onMount={report}
      onChange={report}
      onBlur={onBlur}
      placeholder={placeholder}
      specialLabel=""
      inputProps={{
        name,
        required,
        autoComplete: "tel",
        "aria-label": ariaLabel,
        "aria-invalid": invalid || undefined,
        "aria-describedby": describedBy,
      }}
      containerClass="!w-full"
      inputClass={`!w-full !h-auto !pl-14 ${inputClassName}`}
      buttonClass={buttonClassName}
      dropdownClass="!text-left !text-black !rounded-lg"
      searchClass="!w-[90%]"
    />
  );
}

/** "+" and digits, or "" when only the country code was entered. */
export function toInternational(value: string, country: PhoneCountry | undefined): string {
  const digits = value.replace(/\D/g, "");
  return digits && digits !== country?.dialCode ? `+${digits}` : "";
}
