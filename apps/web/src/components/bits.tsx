import { useEffect } from "react";
import type { ReactNode } from "react";
import { useLang } from "@/context/LanguageContext";

export function usePageMeta({ title, description }: { title: string; description: string }) {
    const { lang } = useLang();

    useEffect(() => {
        document.title = title;
        document.querySelector('meta[name="description"]')?.setAttribute("content", description);
        document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
        document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
        document.querySelector('meta[property="og:locale"]')?.setAttribute("content", lang === "es" ? "es_BO" : "en_US");
    }, [title, description, lang]);
}

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
    return (
        <p className={`eyebrow ${light ? "!text-blue-300" : ""}`} data-testid="section-eyebrow">
            {children}
        </p>
    );
}

interface SectionHeadProps {
    eyebrow?: string;
    title: string;
    lead?: string;
    light?: boolean;
    align?: "left" | "center";
}

export function SectionHead({ eyebrow, title, lead, light = false, align = "left" }: SectionHeadProps) {
    return (
        <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
            {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
            <h2
                className={`mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl ${
                    light ? "text-white" : "text-ink"
                }`}
                data-testid="section-heading"
            >
                {title}
            </h2>
            {lead && <p className={`mt-4 text-base sm:text-lg leading-relaxed ${light ? "text-slate-300" : "text-slate-600"}`}>{lead}</p>}
        </div>
    );
}
