import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { CURRENCIES, RATES_AS_OF, convertFromEgp, currencyInfo } from "../config/currency";
import { tr } from "../i18n";

const KEY = "alalamia.currency";

/** First visit: Egyptian time zone → pounds, anywhere else → US dollars. The visitor can change it at any time. */
function initial(): string {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && CURRENCIES.some((c) => c.code === saved)) return saved;
  } catch { /* storage blocked */ }
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone === "Africa/Cairo" ? "EGP" : "USD"; } catch { return "EGP"; }
}

interface Ctx { code: string; setCode: (c: string) => void; price: (egp: number) => string }
const C = createContext<Ctx | null>(null);

export function formatPrice(egp: number, code: string): string {
  const info = currencyInfo(code);
  const n = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(convertFromEgp(egp, code));
  if (info.code === "EGP") return `${n} EGP`;
  return info.symbol === "$" ? `≈ $${n}` : `≈ ${n} ${info.symbol}`;
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [code, setState] = useState(initial);
  const setCode = useCallback((c: string) => { setState(c); try { localStorage.setItem(KEY, c); } catch { /* ignore */ } }, []);
  const value = useMemo<Ctx>(() => ({ code, setCode, price: (egp) => formatPrice(egp, code) }), [code, setCode]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useCurrency(): Ctx {
  const v = useContext(C);
  // Outside the provider (tests, isolated pages) prices simply stay in pounds.
  return v ?? { code: "EGP", setCode: () => {}, price: (egp) => formatPrice(egp, "EGP") };
}

/** Compact picker. Always says which currency the client is billed in. */
export function CurrencySwitch({ className = "" }: { className?: string }) {
  const { code, setCode } = useCurrency();
  return (
    <label className={`cur-switch ${className}`}>
      <span className="sr-only">{tr("Currency")}</span>
      <select value={code} onChange={(e) => setCode(e.target.value)} aria-label={tr("Currency")} title={tr("Prices are shown in your currency for reference. You are billed in Egyptian pounds (EGP).")}>
        {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
      </select>
    </label>
  );
}

export function CurrencyNote() {
  const { code } = useCurrency();
  if (code === "EGP") return null;
  return <p className="muted small cur-note">{tr("Prices are approximate, shown in {cur} for reference. You are billed in Egyptian pounds (EGP). Rate as of {date}.", { cur: code, date: RATES_AS_OF })}</p>;
}
