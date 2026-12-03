import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { translations } from "@/data/translations";

const STORAGE_KEY = "aethelyn_lang_pref";
export const LANGUAGES = ["es", "en"] as const;
export type Language = typeof LANGUAGES[number];

interface LanguageState {
    lang: Language;
    setLang(next: Language): void;
    t: (typeof translations)[Language];
}

const LanguageContext = createContext<LanguageState | null>(null);

function detectInitialLang(): Language {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "es" || saved === "en") return saved;
    } catch {
        /* storage unavailable */
    }
    const nav =
        typeof navigator !== "undefined" && navigator.language
            ? navigator.language.toLowerCase()
            : "";
    if (nav.startsWith("en")) return "en";
    return "es";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [lang, setLangState] = useState(detectInitialLang);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const setLang = (next: Language) => {
        setLangState(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            /* storage unavailable */
        }
    };

    const value = { lang, setLang, t: translations[lang] };
    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
    return ctx;
}
