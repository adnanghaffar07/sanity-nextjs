import { describe, expect, it } from "vitest";
import { phoneNumberError } from "@/lib/forms/phone-rules";

const pk = { countryCode: "pk", dialCode: "92", name: "Pakistan", format: "+.. ...-......." };
const us = { countryCode: "us", dialCode: "1", name: "United States", format: "+. (...) ...-...." };
const at = { countryCode: "at", dialCode: "43", name: "Austria", format: "+.. ... ......." };

describe("phoneNumberError", () => {
  it("accepts the right number of digits for the country", () => {
    expect(phoneNumberError("923001234567", pk)).toBe("");
    expect(phoneNumberError("14155552671", us)).toBe("");
  });

  it("names the country and digit count when the length is wrong", () => {
    expect(phoneNumberError("92300123456", pk)).toBe("Pakistan numbers have 10 digits after +92.");
    expect(phoneNumberError("141555526711", us)).toBe("United States numbers have 10 digits after +1.");
  });

  it("asks to drop the local leading 0", () => {
    expect(phoneNumberError("9203001234567", pk)).toBe("Leave out the leading 0 after the country code.");
  });

  it("requires a number beyond the country code", () => {
    expect(phoneNumberError("92", pk)).toBe("Contact number is required.");
    expect(phoneNumberError("", pk)).toBe("Contact number is required.");
  });

  it("falls back to the picker's format for unlisted countries", () => {
    expect(phoneNumberError("431234567890", at)).toBe("");
    expect(phoneNumberError("4312345678901", at)).toMatch(/Austria numbers have/);
  });

  it("lets an optional phone stay empty but still checks a typed one", () => {
    expect(phoneNumberError("92", pk, "Phone", { optional: true })).toBe("");
    expect(phoneNumberError("9230012", pk, "Phone", { optional: true })).toBe("Pakistan numbers have 10 digits after +92.");
  });
});
