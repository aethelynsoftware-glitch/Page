import { useEffect } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

export function usePageMeta(title: string) {
    useEffect(() => {
        document.title = title;
    }, [title]);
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

export function PlaceholderChip({ children }: { children: ReactNode }) {
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-amber-900">
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            {children}
        </span>
    );
}
