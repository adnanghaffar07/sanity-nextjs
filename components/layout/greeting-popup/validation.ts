// Validation of the greeting popup form (submission: lib/forms/client/submitForm).

import { phoneNumberError, type PhoneCountry } from "@/lib/forms/phone-rules";

export interface FormValues {
  name: string;
  email: string;
  contact_number: string;
  looking: string;
  subscribe: boolean;
}

export type RequiredField = "name" | "email" | "contact_number" | "looking";
export type FormErrors = Partial<Record<RequiredField, string>>;

export const REQUIRED_FIELDS: RequiredField[] = ["name", "email", "contact_number", "looking"];

export const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  contact_number: "",
  looking: "",
  subscribe: true,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** `phoneCountry` is the country chosen in the phone picker. */
export function validateField(field: RequiredField, value: string, phoneCountry?: PhoneCountry): string {
  switch (field) {
    case "name":
      return value ? "" : "Name is required";
    case "email":
      if (!value) return "Email is required";
      return EMAIL_PATTERN.test(value) ? "" : "Please enter a valid email address";
    case "contact_number":
      return phoneNumberError(value, phoneCountry, "Contact number");
    case "looking":
      return value ? "" : "Please specify what you are looking for";
  }
}

export function validateForm(values: FormValues, phoneCountry?: PhoneCountry): FormErrors {
  const errors: FormErrors = {};
  for (const field of REQUIRED_FIELDS) {
    const error = validateField(field, values[field], phoneCountry);
    if (error) errors[field] = error;
  }
  return errors;
}
