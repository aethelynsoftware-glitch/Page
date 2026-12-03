import { useState } from "react";
import { useLang } from "@/context/LanguageContext";
import { MaskedLines, Page, Reveal } from "@/components/motion";
import { Eyebrow, PlaceholderChip, usePageMeta } from "@/components/bits";
import CtaBanner from "@/components/CtaBanner";
import { CASE_STUDIES } from "@/data/caseStudies";
import type { CaseStudy } from "@/data/caseStudies";

const FILTERS = ["all", "dashboards", "automation", "mobile"] as const;

function CaseDetail({ study }: { study: CaseStudy }) {
    const { lang, t } = useLang();
    const w = t.work;
    return (
        <Reveal>
            <article
                className="border-t border-line py-12 first:border-t-0 lg:py-14"
                data-testid={`case-study-${study.id}`}
            >
                <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-7">
                        <div className="frame-notch overflow-hidden rounded-2xl border border-slate-200/90">
                            <img
                                src={study.image}
                                alt={study.title[lang]}
                                loading="lazy"
                                className="h-60 w-full object-cover sm:h-72 lg:h-[360px]"
                            />
                        </div>
                        <div className="mt-6 flex flex-wrap gap-2">
                            {study.tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="rounded-full border border-line bg-white px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-slate-600"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col lg:col-span-5">
                        <PlaceholderChip>{study.client}</PlaceholderChip>
                        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                            {study.title[lang]}
                        </h2>
                        <dl className="mt-4 space-y-1.5 font-mono text-xs uppercase tracking-[0.14em] text-slate-500">
                            <div className="flex gap-2">
                                <dt>{w.industryLabel}:</dt>
                                <dd className="text-slate-600">{study.industry[lang]}</dd>
                            </div>
                            <div className="flex gap-2">
                                <dt>{w.timeframeLabel}:</dt>
                                <dd className="text-slate-600">{study.timeframe[lang]}</dd>
                            </div>
                        </dl>

                        <div className="mt-6 space-y-5">
                            <div>
                                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cobalt">{w.problemLabel}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{study.problem[lang]}</p>
                            </div>
                            <div>
                                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cobalt">{w.solutionLabel}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{study.solution[lang]}</p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{w.resultsLabel}</h3>
                            <div className="mt-4 grid grid-cols-3 gap-4">
                                {study.metrics.map((m) => (
                                    <div key={m.label[lang]}>
                                        <p className="font-display text-2xl font-extrabold tracking-tight text-cobalt sm:text-3xl">
                                            {m.value}
                                        </p>
                                        <p className="mt-1 text-xs leading-snug text-slate-600">{m.label[lang]}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </article>
        </Reveal>
    );
}

export default function Work() {
    const { t } = useLang();
    usePageMeta(t.meta.work);
    const w = t.work;
    const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
    const visible = CASE_STUDIES.filter((s) => filter === "all" || s.category === filter);

    return (
        <Page testid="work-page">
            <section className="relative overflow-hidden" data-testid="work-hero">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.07),transparent_55%)]"
                />
                <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 lg:px-10 lg:pb-20 lg:pt-16">
                    <Eyebrow>{w.eyebrow}</Eyebrow>
                    <MaskedLines
                        lines={w.titleLines}
                        delay={0.1}
                        className="mt-5 max-w-4xl font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl"
                    />
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">{w.lead}</p>
                    <div className="mt-10 flex flex-wrap items-center gap-2" role="tablist" aria-label={w.filterLabel} data-testid="work-filters">
                        {FILTERS.map((f) => (
                            <button
                                key={f}
                                type="button"
                                role="tab"
                                aria-selected={filter === f}
                                onClick={() => setFilter(f)}
                                data-testid={`work-filter-${f}-btn`}
                                className={`rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 ${
                                    filter === f
                                        ? "border-ink bg-ink text-white"
                                        : "border-line bg-white text-slate-600 hover:border-slate-300 hover:text-ink"
                                }`}
                            >
                                {w.categories[f]}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            <section className="border-t border-line bg-limestone/50" data-testid="work-list-section">
                <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
                    {visible.length === 0 ? (
                        <div className="soft-card p-10 text-center" data-testid="work-empty-state">
                            <p className="text-slate-600">{w.emptyState}</p>
                        </div>
                    ) : (
                        visible.map((study) => <CaseDetail key={study.id} study={study} />)
                    )}
                </div>
            </section>

            <CtaBanner />
        </Page>
    );
}
