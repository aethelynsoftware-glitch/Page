import { useId, useState } from "react";
import type { CaseStudy } from "@aethelyn/shared";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { TiltSurface, useMotionPreference } from "@/components/motion";
import { useLang } from "@/context/LanguageContext";

interface CaseMedia {
    alt: { es: string; en: string };
    technologies: readonly string[];
}

const CASE_MEDIA: Partial<Record<string, CaseMedia>> = {
    "restaurant-qr-menu": {
        alt: { es: "Carta digital de restaurante en un teléfono junto a una tarjeta con código QR", en: "Digital restaurant menu on a phone beside a QR card" },
        technologies: ["React", "CSS", "QR Code"],
    },
    "apparel-catalog": {
        alt: { es: "Catálogo digital de ropa con productos por colección y filtros", en: "Digital clothing catalog with products grouped by collection and filters" },
        technologies: ["Next.js", "PostgreSQL", "REST API"],
    },
    "florist-orders": {
        alt: { es: "Tienda digital de flores con catálogo de arreglos y opciones de entrega", en: "Online flower shop with an arrangement catalog and delivery options" },
        technologies: ["React", "PostgreSQL", "Next.js"],
    },
    "apparel-inventory-delivery": {
        alt: { es: "Panel operativo de indumentaria con estados de stock y seguimiento de entregas", en: "Clothing operations dashboard with stock status and delivery tracking" },
        technologies: ["Node.js", "PostgreSQL", "REST API"],
    },
};

const labels = {
    es: { technologies: "Tecnologías posibles", show: "Ver detalles", hide: "Ocultar detalles" },
    en: { technologies: "Example technologies", show: "View details", hide: "Hide details" },
} as const;

export function CaseCard({ study }: { study: CaseStudy }) {
    const { lang, t } = useLang();
    const reduced = useMotionPreference();
    const [expanded, setExpanded] = useState(false);
    const detailsId = useId();
    const media = Object.hasOwn(CASE_MEDIA, study.id) ? CASE_MEDIA[study.id] : undefined;
    const copy = labels[lang];
    const w = t.work;

    return (
        <TiltSurface className="showcase-portfolio-card group overflow-hidden rounded-[1.65rem] border border-slate-200 bg-white shadow-[0_24px_60px_-45px_rgba(19,38,84,0.47)]">
            <article data-testid={`case-study-${study.id}`}>
                {media && (
                    <div className="aspect-[3/2] overflow-hidden border-b border-slate-200 bg-slate-100">
                        <img
                            src={`/images/portfolio/${study.id}.webp`}
                            alt={media.alt[lang]}
                            width={1200}
                            height={800}
                            loading="lazy"
                            decoding="async"
                            className="showcase-card-image size-full object-cover"
                        />
                    </div>
                )}

                <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-cobalt">{w.demoLabel}</span>
                        <span className="text-xs font-medium text-slate-600">{study.sector[lang]} · Aethelyn {w.categories[study.branch]}</span>
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
                        {study.title[lang]}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{study.approach[lang]}</p>

                    {media && (
                        <div className="mt-5">
                            <p className="text-xs font-semibold text-slate-700">{copy.technologies}</p>
                            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={copy.technologies}>
                                {media.technologies.map((technology, index) => (
                                    <li
                                        key={technology}
                                        className="showcase-tech-badge rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[0.7rem] font-medium text-slate-700"
                                        style={{ transitionDelay: `${index * 28}ms` }}
                                    >
                                        {technology}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <button
                        type="button"
                        className="mt-6 flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border-t border-slate-200 px-1 py-3 text-left text-sm font-semibold text-cobalt hover:text-cobalt-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                        aria-expanded={expanded}
                        aria-controls={detailsId}
                        data-testid={`case-details-toggle-${study.id}`}
                        onClick={() => setExpanded((previous) => !previous)}
                    >
                        <span>
                            {expanded ? copy.hide : copy.show}
                            <span className="sr-only"> · {study.title[lang]}</span>
                        </span>
                        <ChevronDown
                            aria-hidden="true"
                            className={`size-4 shrink-0 motion-safe:transition-transform ${expanded ? "rotate-180" : ""}`}
                        />
                    </button>
                    <div id={detailsId} aria-hidden={!expanded}>
                        <AnimatePresence initial={false}>
                            {expanded && (
                                <motion.div
                                    initial={reduced ? false : { opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={reduced ? undefined : { opacity: 0, y: -4 }}
                                    transition={{ duration: reduced ? 0 : 0.19, ease: "easeOut" }}
                                    className="mt-2 space-y-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600 sm:p-5"
                                >
                                    <div>
                                        <h3 className="font-semibold text-ink">{w.problemLabel}</h3>
                                        <p className="mt-1.5">{study.challenge[lang]}</p>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-ink">{w.featuresLabel}</h3>
                                        <ul className="mt-1.5 space-y-2">
                                            {study.features.map((feature) => (
                                                <li key={feature[lang]} className="flex items-start gap-2">
                                                    <Check className="mt-0.5 size-4 shrink-0 text-cobalt" aria-hidden="true" />
                                                    {feature[lang]}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </article>
        </TiltSurface>
    );
}
