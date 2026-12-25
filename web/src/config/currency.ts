/** Display currencies. Every price is stored and billed in Egyptian pounds (EGP); the others are an approximate display only.
 *  To refresh the rate, change EGP_PER_USD (or set VITE_EGP_PER_USD when building) and RATES_AS_OF.
 *  SAR and AED are pegged to the US dollar, so they follow it. Add the euro here only when you want to keep its rate up to date. */
export const EGP_PER_USD = Number(import.meta.env.VITE_EGP_PER_USD) || 55.31;
export const RATES_AS_OF = "2026-10";

export interface CurrencyInfo { code: string; symbol: string; egpPerUnit: number; digits: number }

export const CURRENCIES: CurrencyInfo[] = [
  { code: "EGP", symbol: "EGP", egpPerUnit: 1, digits: 0 },
  { code: "USD", symbol: "$", egpPerUnit: EGP_PER_USD, digits: 0 },
  { code: "SAR", symbol: "SAR", egpPerUnit: EGP_PER_USD / 3.75, digits: 0 },
  { code: "AED", symbol: "AED", egpPerUnit: EGP_PER_USD / 3.6725, digits: 0 },
];

export const currencyInfo = (code: string) => CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];

/** Convert an EGP amount for display. Rounds to a clean figure so prices do not look like exchange-desk output. */
export function convertFromEgp(egp: number, code: string): number {
  const c = currencyInfo(code);
  if (c.code === "EGP") return egp;
  const v = egp / c.egpPerUnit;
  const step = v >= 1000 ? 10 : v >= 100 ? 5 : 1;
  return Math.max(step, Math.round(v / step) * step);
}
