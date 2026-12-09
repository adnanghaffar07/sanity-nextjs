import { describe, it, expect } from "vitest";
import { FORMS } from "@/lib/forms/catalog";
import { FORM_DEFINITIONS } from "@/lib/forms/server/definitions";
import { LEAD_PAGES, leadPageFor } from "@/components/services/lead/lead-pages";

describe("service inquiry form", () => {
  it("is registered and needs name, email, service and the project answer", () => {
    expect(FORMS["service-inquiry"].audience).toBe("website");
    const def = FORM_DEFINITIONS["service-inquiry"];
    expect(def.required).toEqual(["name", "email", "lookingFor", "message"]);
    expect(def.captcha).toBe(true);
  });

  it("covers the three existing Google Ads service pages", () => {
    expect(Object.keys(LEAD_PAGES).sort()).toEqual([
      "ai-agent-development-services",
      "custom-software-development-services",
      "mobile-app-development-services",
    ]);
    expect(leadPageFor("qa-testing-services")).toBeUndefined();
    expect(leadPageFor(undefined)).toBeUndefined();
  });
});
