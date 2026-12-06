import { Fragment, createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { ar } from "./ar";

export type Lang = "en" | "ar";
const KEY = "alalamia.lang";

function initial(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "ar") return saved;
  } catch { /* storage unavailable */ }
  return typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "en";
}

let current: Lang = initial();
const apply = (l: Lang) => {
  current = l;
  document.documentElement.lang = l;
  document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
};
apply(current);

/** Translate an English UI string. Unknown strings fall back to English; `{n}` style values are filled from `vars`. */
export function tr(text: string, vars?: Record<string, string | number>): string {
  let out = current === "ar" ? ar[text] ?? text : text;
  if (vars) for (const k of Object.keys(vars)) out = out.replace(`{${k}}`, String(vars[k]));
  return out;
}
export const isRtl = () => current === "ar";

interface Ctx { lang: Lang; setLang: (l: Lang) => void }
const LangContext = createContext<Ctx>({ lang: "en", setLang: () => {} });
export const useLang = () => useContext(LangContext);

/** Re-mounts the tree on a language change so every string is re-read; keep it below the providers that hold state. */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(current);
  const setLang = useCallback((l: Lang) => {
    try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
    apply(l); set(l);
  }, []);
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}><Fragment key={lang}>{children}</Fragment></LangContext.Provider>;
}

export function LangSwitch({ className = "lang-btn" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <button type="button" className={className} onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"} lang={lang === "ar" ? "en" : "ar"}>
      {lang === "ar" ? "English" : "العربية"}
    </button>
  );
}
