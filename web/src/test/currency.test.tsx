import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CurrencyProvider, CurrencySwitch, formatPrice, useCurrency } from "../ui/currency";
import { convertFromEgp, EGP_PER_USD } from "../config/currency";

describe("currency display", () => {
  it("keeps pounds exactly as stored", () => {
    expect(formatPrice(12500, "EGP")).toBe("12,500 EGP");
    expect(convertFromEgp(12500, "EGP")).toBe(12500);
  });
  it("shows other currencies as approximate and rounded", () => {
    const usd = formatPrice(EGP_PER_USD * 100, "USD");
    expect(usd.startsWith("≈ $")).toBe(true);
    expect(convertFromEgp(EGP_PER_USD * 100, "USD")).toBe(100);
    expect(formatPrice(5000, "SAR")).toMatch(/^≈ [\d,]+ SAR$/);
  });
  it("SAR and AED follow the dollar peg", () => {
    const sar = convertFromEgp(EGP_PER_USD * 100, "SAR");
    expect(sar).toBe(375);
    expect(convertFromEgp(EGP_PER_USD * 100, "AED")).toBe(Math.round(367.25 / 5) * 5);
  });
  it("never rounds a real price down to zero", () => { expect(convertFromEgp(1, "USD")).toBeGreaterThan(0); });
  it("the picker changes the shown price and remembers the choice", () => {
    localStorage.setItem("alalamia.currency", "EGP");
    function Probe() { const { price } = useCurrency(); return <p data-testid="p">{price(5531)}</p>; }
    render(<CurrencyProvider><CurrencySwitch /><Probe /></CurrencyProvider>);
    expect(screen.getByTestId("p")).toHaveTextContent("5,531 EGP");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "USD" } });
    expect(screen.getByTestId("p")).toHaveTextContent("≈ $100");
    expect(localStorage.getItem("alalamia.currency")).toBe("USD");
  });
});
