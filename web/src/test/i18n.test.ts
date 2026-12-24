import { describe, expect, it, vi } from "vitest";

async function load(lang: "en" | "ar") {
  vi.resetModules();
  localStorage.setItem("alalamia.lang", lang);
  return import("../i18n");
}

describe("tr", () => {
  it("returns the English text when the language is English", async () => {
    const { tr } = await load("en");
    expect(tr("Sign in")).toBe("Sign in");
  });
  it("translates known strings and falls back to English for unknown ones", async () => {
    const { tr } = await load("ar");
    expect(tr("Sign in")).not.toBe("Sign in");
    expect(tr("A sentence nobody translated")).toBe("A sentence nobody translated");
  });
  it("fills {values}", async () => {
    const { tr } = await load("en");
    expect(tr("Hello {name}", { name: "Omar" })).toBe("Hello Omar");
  });
  it("sets direction and language on the page", async () => {
    await load("ar");
    expect(document.documentElement.dir).toBe("rtl");
    expect(document.documentElement.lang).toBe("ar");
  });
});
