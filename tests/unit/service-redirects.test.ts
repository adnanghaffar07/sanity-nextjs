import { describe, expect, it } from "vitest";
import { redirectFor } from "@/lib/service-redirects";
import { isGonePath } from "@/lib/gone-paths";

describe("redirectFor", () => {
  it("sends a removed sub-service to its parent page", () => {
    expect(redirectFor("/services/qa-testing-services/wcag-accessibility")).toBe(
      "/services/qa-testing-services",
    );
  });

  it("ignores case and trailing slashes", () => {
    expect(redirectFor("/services/page-auth-verification/docuSign-services/")).toBe(
      "/services/custom-software-development-services",
    );
  });

  it("leaves live pages alone", () => {
    expect(redirectFor("/services/qa-testing-services")).toBeNull();
  });

  it("never points at a page that is itself removed or redirected", async () => {
    const source = await import("node:fs").then((fs) =>
      fs.readFileSync("lib/service-redirects.ts", "utf8"),
    );
    const targets = [...source.matchAll(/": "([^"]+)"/g)].map((m) => m[1]);
    for (const target of targets) {
      expect(isGonePath(target), target).toBe(false);
      expect(redirectFor(target), target).toBeNull();
    }
  });
});
