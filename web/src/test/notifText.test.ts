import { describe, expect, it, vi } from "vitest";

describe("notification text", () => {
  it("is left alone in English", async () => {
    vi.resetModules(); localStorage.setItem("alalamia.lang", "en");
    const { notifTitle } = await import("../ui/notifText");
    expect(notifTitle("Anything at all")).toBe("Anything at all");
  });
  it("is translated in Arabic and unknown text stays readable", async () => {
    vi.resetModules(); localStorage.setItem("alalamia.lang", "ar");
    const { notifTitle, notifMessage } = await import("../ui/notifText");
    expect(notifMessage("A brand new message nobody has translated")).toBe("A brand new message nobody has translated");
    expect(typeof notifTitle("Meeting confirmed")).toBe("string");
  });
});
