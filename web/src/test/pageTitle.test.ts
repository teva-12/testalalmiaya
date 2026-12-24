import { describe, expect, it } from "vitest";
import { pageTitle, titleKeyFor } from "../ui/PageTitle";

describe("page titles", () => {
  it("names every main route", () => {
    for (const p of ["/", "/solutions", "/login", "/register", "/about", "/faq", "/contact", "/privacy", "/terms",
      "/app/client", "/app/client/new", "/app/freelancer/offers", "/app/admin/blocks", "/app/support", "/app/account"])
      expect(titleKeyFor(p), p).not.toBeNull();
  });
  it("handles detail pages and a trailing slash", () => {
    expect(titleKeyFor("/solutions/pos")).toBe("Solutions");
    expect(titleKeyFor("/app/client/projects/12")).toBe("Project");
    expect(titleKeyFor("/faq/")).toBe("Questions and answers");
  });
  it("marks unknown pages as not found", () => {
    expect(titleKeyFor("/nope")).toBeNull();
    expect(pageTitle("/nope")).toContain("Page not found");
  });
  it("puts the brand first on the home page and last elsewhere", () => {
    expect(pageTitle("/")).toMatch(/^Al-Alamia/);
    expect(pageTitle("/faq")).toMatch(/Al-Alamia$/);
  });
});
