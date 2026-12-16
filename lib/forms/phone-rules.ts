// How many digits a phone number has after the country code, per country.
// Used with the react-phone-input-2 picker, which reports the chosen country.
// Countries not listed fall back to the picker's own format for that country.

type Range = readonly [min: number, max: number];

/** Digits after the country code (no leading 0), by ISO country code. */
const NATIONAL_DIGITS: Record<string, Range> = {
  us: [10, 10], ca: [10, 10], // +1
  pk: [10, 10], in: [10, 10], bd: [10, 10],
  gb: [10, 10], ie: [7, 9], fr: [9, 9], es: [9, 9], nl: [9, 9], de: [10, 11], it: [9, 11],
  ae: [8, 9], sa: [8, 9], qa: [8, 8], kw: [8, 8], bh: [8, 8], om: [8, 8],
  eg: [9, 10], tr: [10, 10], za: [9, 9], ng: [10, 10], ke: [9, 9],
  au: [9, 9], nz: [8, 10], sg: [8, 8], my: [9, 10], ph: [10, 10], id: [9, 12],
  jp: [9, 10], cn: [10, 11], mx: [10, 10], br: [10, 11], ru: [10, 10], kz: [10, 10],
};

export type PhoneCountry = { countryCode?: string; dialCode?: string; name?: string; format?: string };

/** Allowed digits after the country code for this country. */
export function nationalDigitRange(country: PhoneCountry): Range {
  const known = country.countryCode && NATIONAL_DIGITS[country.countryCode.toLowerCase()];
  if (known) return known;
  // The picker's format counts every digit, the country code included.
  const maskDigits = (country.format?.match(/\./g) ?? []).length - (country.dialCode?.length ?? 0);
  return maskDigits >= 6 ? [Math.min(6, maskDigits), maskDigits] : [6, 12];
}

/**
 * Error message for a phone number from the picker, or "" when it's fine.
 * `value` is the picker's value: digits only, country code first.
 */
export function phoneNumberError(
  value: string,
  country: PhoneCountry | undefined,
  label = "Contact number",
  { optional = false }: { optional?: boolean } = {},
): string {
  const digits = value.replace(/\D/g, "");
  const dialCode = country?.dialCode ?? "";
  if (!digits || digits === dialCode) return optional ? "" : `${label} is required.`;
  if (!dialCode || !digits.startsWith(dialCode)) return "Please choose your country code.";

  const national = digits.slice(dialCode.length);
  const [min, max] = nationalDigitRange(country!);
  const where = country?.name ? `${country.name} numbers` : "Numbers for this country";
  // Italian landlines keep their 0; everywhere else it's the local trunk prefix.
  if (national.startsWith("0") && country?.countryCode?.toLowerCase() !== "it") {
    return "Leave out the leading 0 after the country code.";
  }
  if (national.length < min || national.length > max) {
    const count = min === max ? `${min}` : `${min}–${max}`;
    return `${where} have ${count} digits after +${dialCode}.`;
  }
  return "";
}

/** Loose check the server can do without knowing the country: E.164 length. */
export function isPlausibleInternationalNumber(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 && !digits.startsWith("0");
}
