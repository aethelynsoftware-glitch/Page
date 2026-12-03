import { useEffect, useState } from "react";
import { CASE_STUDY_BRANCHES } from "@aethelyn/shared";
import type { CaseStudy } from "@aethelyn/shared";
import { Check } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { MaskedLines, Page, Reveal } from "@/components/motion";
import { Eyebrow, usePageMeta } from "@/components/bits";
import CtaBanner from "@/components/CtaBanner";
import { loadCaseStudies } from "@/features/caseStudies/loadCaseStudies";

const FILTERS = ["all", ...CASE_STUDY_BRANCHES] as const;

type PortfolioState =
    | { status: "loading" }
    | { status: "loaded"; cases: CaseStudy[] }
    | { status: "error" };

function CaseDetail({ study }: { study: CaseStudy }) {
    const { lang, t } = useLang();
    const w = t.work;

    return (
        <Reveal>
            <article className="soft-card p-7 sm:p-9" data-testid={`case-study-${study.id}`}>
                <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-cobalt">{w.demoLabel}</span>
                    <span className="text-xs font-medium text-slate-600">{study.sector[lang]} · Aethelyn {w.categories[study.branch]}</span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    {study.title[lang]}
                </h2>

                <dl className="mt-6 space-y-5">
                    <div>
                        <dt className="text-sm font-semibold text-ink">{w.problemLabel}</dt>
                        <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">{study.challenge[lang]}</dd>
                    </div>
                    <div>
                        <dt className="text-sm font-semibold text-ink">{w.solutionLabel}</dt>
                        <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">{study.approach[lang]}</dd>
                    </div>
                </dl>

                <h3 className="mt-6 border-t border-line pt-5 text-sm font-semibold text-ink">{w.featuresLabel}</h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {study.features.map((feature) => (
                        <li key={feature[lang]} className="flex items-start gap-2">
                            <Check className="mt-0.5 size-4 shrink-0 text-cobalt" aria-hidden="true" />
                            {feature[lang]}
                        </li>
                    ))}
                </ul>
            </article>
        </Reveal>
    );
}

export default function Work() {
    const { t } = useLang();
    usePageMeta(t.meta.work);
    const w = t.work;
    const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
    const [portfolio, setPortfolio] = useState<PortfolioState>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => {
            controller.abort();
            setPortfolio({ status: "error" });
        }, 12_000);
        void loadCaseStudies(controller.signal).then(
            (cases) => {
                if (!controller.signal.aborted) setPortfolio({ status: "loaded", cases });
            },
            () => {
                if (!controller.signal.aborted) setPortfolio({ status: "error" });
            },
        ).finally(() => window.clearTimeout(timeout));
        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [attempt]);

    const visible =
        portfolio.status === "loaded"
            ? portfolio.cases.filter((study) => filter === "all" || study.branch === filter)
            : [];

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
                    <div className="mt-10 flex flex-wrap items-center gap-2" role="group" aria-label={w.filterLabel} data-testid="work-filters">
                        {FILTERS.map((branch) => (
                            <button
                                key={branch}
                                type="button"
                                aria-pressed={filter === branch}
                                onClick={() => setFilter(branch)}
                                data-testid={`work-filter-${branch}-btn`}
                                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                                    filter === branch
                                        ? "border-ink bg-ink text-white"
                                        : "border-line bg-white text-slate-600 hover:border-slate-300 hover:text-ink"
                                }`}
                            >
                                {w.categories[branch]}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            <section className="border-t border-line bg-limestone/50" data-testid="work-list-section" aria-busy={portfolio.status === "loading"}>
                <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
                    {portfolio.status === "loading" && <p role="status" className="text-slate-600">{w.loading}</p>}
                    {portfolio.status === "error" && (
                        <div className="soft-card p-10 text-center">
                            <p role="alert" className="text-slate-600">{w.loadingError}</p>
                            <button
                                type="button"
                                className="btn-secondary mt-4"
                                onClick={() => {
                                    setPortfolio({ status: "loading" });
                                    setAttempt((previous) => previous + 1);
                                }}
                            >
                                {w.retry}
                            </button>
                        </div>
                    )}
                    {portfolio.status === "loaded" && (visible.length === 0 ? (
                        <p role="status" className="soft-card p-10 text-center text-slate-600" data-testid="work-empty-state">{w.emptyState}</p>
                    ) : (
                        <div className="grid gap-6 lg:grid-cols-2">
                            {visible.map((study) => <CaseDetail key={study.id} study={study} />)}
                        </div>
                    ))}
                </div>
            </section>

            <CtaBanner />
        </Page>
    );
}
