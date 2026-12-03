import { useEffect, useRef } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Eyebrow, usePageMeta } from "@/components/bits";
import { Atmosphere, MaskedLines, Page, useMotionPreference } from "@/components/motion";
import { whatsappLink } from "@/config/contact";
import { useLang } from "@/context/LanguageContext";
import {
    SOLUTION_IDS,
    isSolutionId,
    solutionPath,
    solutionsCatalog,
} from "@/features/solutions/catalog";

function SolutionList({ title, items }: { title: string; items: readonly string[] }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">
                {items.map((item) => (
                    <li key={item} className="flex gap-2.5">
                        <Check className="mt-0.5 size-4 shrink-0 text-cobalt" aria-hidden="true" />
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function Solutions() {
    const { lang, t } = useLang();
    const { slug } = useParams<"slug">();
    const reduced = useMotionPreference();
    const tabsRef = useRef<HTMLUListElement>(null);
    const labels = t.solutions;
    const catalog = solutionsCatalog[lang];
    const id = isSolutionId(slug) ? slug : SOLUTION_IDS[0];
    const solution = catalog[id];

    usePageMeta(slug === id ? {
        title: `${solution.title} | Aethelyn Software`,
        description: solution.summary,
    } : t.meta.solutions);

    useEffect(() => {
        const tabs = tabsRef.current;
        const selectedTab = tabs?.querySelector('[aria-current="page"]');
        if (!tabs || !selectedTab || tabs.scrollWidth <= tabs.clientWidth) return;

        const viewport = tabs.getBoundingClientRect();
        const selected = selectedTab.getBoundingClientRect();
        if (selected.right > viewport.right) tabs.scrollLeft += selected.right - viewport.right;
        if (selected.left < viewport.left) tabs.scrollLeft += selected.left - viewport.left;
    }, [id]);

    if (slug !== undefined && !isSolutionId(slug)) return <Navigate to="/solutions" replace />;

    return (
        <Page testid="solutions-page">
            <Atmosphere testid="solutions-hero">
                <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
                    <Eyebrow light>{labels.eyebrow}</Eyebrow>
                    <MaskedLines
                        lines={labels.titleLines}
                        className="showcase-headline mt-5 max-w-4xl break-words font-display text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-white"
                    />
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">{labels.lead}</p>
                    <Link
                        to="/services"
                        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-blue-200 underline decoration-blue-200/50 underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                        {labels.backToServices}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                </div>
            </Atmosphere>

            <div className="mx-auto grid max-w-7xl gap-5 px-5 py-8 sm:px-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-10 lg:py-16">
                <LayoutGroup id="solutions-index">
                    <nav
                        aria-label={labels.navigationLabel}
                        data-testid="solutions-index"
                        className="min-w-0 lg:sticky lg:top-24"
                    >
                        <motion.ul
                            ref={tabsRef}
                            layoutScroll
                            className="flex gap-2 overflow-x-auto p-1 pb-3 [scrollbar-width:thin] lg:flex-col lg:overflow-visible lg:pb-1"
                        >
                            {SOLUTION_IDS.map((option) => {
                                const selected = option === id;

                                return (
                                    <li key={option} className="shrink-0">
                                        <Link
                                            to={solutionPath(option)}
                                            aria-current={selected ? "page" : undefined}
                                            aria-controls="solution-detail"
                                            data-testid={`solution-tab-${option}`}
                                            className={`relative isolate flex min-h-12 items-center justify-between gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cobalt ${
                                                selected ? "border-blue-300" : "hover:border-blue-400 hover:text-cobalt"
                                            }`}
                                        >
                                            {selected && (
                                                <motion.span
                                                    aria-hidden="true"
                                                    layoutId={reduced ? undefined : "selected-solution"}
                                                    transition={{ duration: reduced ? 0 : 0.24 }}
                                                    className="absolute inset-0 -z-10 rounded-[inherit] bg-blue-100"
                                                />
                                            )}
                                            {catalog[option].title}
                                            <ArrowUpRight className={`size-4 shrink-0 ${selected ? "text-cobalt" : ""}`} aria-hidden="true" />
                                        </Link>
                                    </li>
                                );
                            })}
                        </motion.ul>
                    </nav>
                </LayoutGroup>

                <div id="solution-detail" className="min-w-0">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.article
                            key={id}
                            aria-labelledby="solution-title"
                            data-testid="solution-panel"
                            data-solution={id}
                            initial={reduced ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={reduced ? undefined : { opacity: 0, y: -4 }}
                            transition={{ duration: reduced ? 0 : 0.19, ease: "easeOut" }}
                            className="overflow-hidden rounded-[1.7rem] border border-slate-200 bg-white shadow-[0_24px_60px_-44px_rgba(19,38,84,0.5)]"
                        >
                            <div className="grid bg-ink xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)] xl:items-center">
                                <div className="p-6 sm:p-8">
                                    <h2 id="solution-title" className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                                        {solution.title}
                                    </h2>
                                    <p className="mt-3 max-w-xl leading-relaxed text-slate-300">{solution.summary}</p>
                                    <a
                                        href={whatsappLink(lang, `${labels.whatsappIntro} ${solution.title}.`)}
                                        className="btn-invert showcase-action mt-6"
                                        data-testid="solution-whatsapp"
                                    >
                                        <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                                        {labels.whatsappCta}
                                    </a>
                                </div>
                                <div className="aspect-[3/2] overflow-hidden border-t border-white/10 bg-slate-800 xl:border-l xl:border-t-0">
                                    <img
                                        src={`/images/services/${id}.webp`}
                                        alt={solution.imageAlt}
                                        width={1200}
                                        height={800}
                                        loading="lazy"
                                        decoding="async"
                                        className="size-full object-cover"
                                    />
                                </div>
                            </div>

                            <div className="p-6 sm:p-8">
                                <div>
                                    <h3 className="font-display text-lg font-semibold text-ink">{labels.stack}</h3>
                                    <ul className="mt-3 flex flex-wrap gap-2">
                                        {solution.stack.map((tech) => (
                                            <li key={tech} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-cobalt">
                                                {tech}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="mt-7 grid gap-4 md:grid-cols-2">
                                    <SolutionList title={labels.deliverables} items={solution.deliverables} />
                                    <SolutionList title={labels.benefits} items={solution.benefits} />
                                </div>
                                <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
                                    <h3 className="font-display text-lg font-semibold text-ink">{labels.process}</h3>
                                    <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700 marker:font-semibold marker:text-cobalt">
                                        {solution.process.map((step) => <li key={step} className="pl-1">{step}</li>)}
                                    </ol>
                                </div>
                            </div>
                        </motion.article>
                    </AnimatePresence>
                </div>
            </div>
        </Page>
    );
}
