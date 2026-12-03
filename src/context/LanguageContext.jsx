import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "@/data/translations";

const STORAGE_KEY = "aethelyn_lang_pref";
const LanguageContext = createContext(null);

function detectInitialLang() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "es" || saved === "en") return saved;
    } catch (e) {
        /* storage unavailable */
    }
    const nav =
        typeof navigator !== "undefined" && navigator.language
            ? navigator.language.toLowerCase()
            : "";
    if (nav.startsWith("en")) return "en";
    return "es";
}

export function LanguageProvider({ children }) {
    const [lang, setLangState] = useState(detectInitialLang);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const setLang = (next) => {
        setLangState(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch (e) {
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
