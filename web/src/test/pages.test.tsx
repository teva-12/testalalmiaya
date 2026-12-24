import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Faq, FAQ_ITEMS, About, ContactPage } from "../pages/public/Info";
import NotFound from "../pages/public/NotFound";
import { ar } from "../i18n/ar";

vi.mock("../auth/AuthContext", () => ({ useAuth: () => ({ user: null, role: null, ready: true }) }));

const at = (el: React.ReactElement) => render(<MemoryRouter>{el}</MemoryRouter>);

describe("public pages", () => {
  it("the FAQ lists every question", () => {
    at(<Faq />);
    for (const [q] of FAQ_ITEMS) expect(screen.getByText(q)).toBeInTheDocument();
  });
  it("every FAQ question and answer has an Arabic translation", () => {
    for (const [q, a] of FAQ_ITEMS) { expect(ar[q], q).toBeTruthy(); expect(ar[a], a).toBeTruthy(); }
  });
  it("About and Contact render a heading and the main landmark", () => {
    at(<About />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(document.getElementById("main")).not.toBeNull();
    document.body.innerHTML = "";
    at(<ContactPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Contact us");
  });
  it("the 404 page offers a way home", () => {
    render(<MemoryRouter initialEntries={["/x"]}><Routes><Route path="*" element={<NotFound />} /></Routes></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
  });
});
