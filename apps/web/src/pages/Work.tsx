import { useEffect, useState } from "react";
import { CASE_STUDY_BRANCHES } from "@aethelyn/shared";
import type { CaseStudy } from "@aethelyn/shared";
import { useLang } from "@/context/LanguageContext";
import { Atmosphere, MaskedLines, Page, RevealGroup, RevealItem } from "@/components/motion";
import { Eyebrow, usePageMeta } from "@/components/bits";
import CtaBanner from "@/components/CtaBanner";
import { CaseCard } from "@/features/caseStudies/CaseCard";
import { loadCaseStudies } from "@/features/caseStudies/loadCaseStudies";

const FILTERS = ["all", ...CASE_STUDY_BRANCHES] as const;

type PortfolioState =
    | { status: "loading" }
    | { status: "loaded"; cases: CaseStudy[] }
    | { status: "error" };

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
            <Atmosphere testid="work-hero">
                <div className="mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 lg:px-10 lg:pb-20 lg:pt-20">
                    <Eyebrow light>{w.eyebrow}</Eyebrow>
                    <MaskedLines
                        lines={w.titleLines}
                        className="showcase-headline mt-5 max-w-4xl font-display text-[clamp(2.7rem,6vw,5rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-white"
                    />
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">{w.lead}</p>
                    <div className="mt-8 flex flex-wrap items-center gap-2.5" role="group" aria-label={w.filterLabel} data-testid="work-filters">
                        {FILTERS.map((branch) => (
                            <button
                                key={branch}
                                type="button"
                                aria-pressed={filter === branch}
                                onClick={() => setFilter(branch)}
                                data-testid={`work-filter-${branch}-btn`}
                                className={`min-h-11 rounded-full border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                                    filter === branch
                                        ? "border-white bg-white text-ink"
                                        : "border-blue-200/30 bg-white/5 text-blue-100 hover:border-blue-200/70 hover:bg-white/15"
                                }`}
                            >
                                {w.categories[branch]}
                            </button>
                        ))}
                    </div>
                </div>
            </Atmosphere>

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
                        <RevealGroup key={filter} className="grid items-start gap-6 md:grid-cols-2 lg:gap-8">
                            {visible.map((study) => (
                                <RevealItem key={study.id}>
                                    <CaseCard study={study} />
                                </RevealItem>
                            ))}
                        </RevealGroup>
                    ))}
                </div>
            </section>

            <CtaBanner />
        </Page>
    );
}
