import { ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Eyebrow, usePageMeta } from "@/components/bits";
import { MaskedLines, Page } from "@/components/motion";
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
        <div>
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
    const labels = t.solutions;
    const catalog = solutionsCatalog[lang];
    const id = isSolutionId(slug) ? slug : SOLUTION_IDS[0];
    const solution = catalog[id];

    usePageMeta(slug === id ? {
        title: `${solution.title} | Aethelyn Software`,
        description: solution.summary,
    } : t.meta.solutions);

    if (slug !== undefined && !isSolutionId(slug)) return <Navigate to="/solutions" replace />;

    return (
        <Page testid="solutions-page">
            <section className="relative overflow-hidden border-b border-line bg-limestone/50" data-testid="solutions-hero">
                <div
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.12),transparent_62%)]"
                    aria-hidden="true"
                />
                <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
                    <Eyebrow>{labels.eyebrow}</Eyebrow>
                    <MaskedLines
                        lines={labels.titleLines}
                        className="mt-5 max-w-4xl font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl"
                    />
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">{labels.lead}</p>
                    <Link to="/services" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cobalt underline decoration-cobalt/40 underline-offset-4 hover:decoration-cobalt">
                        {labels.backToServices}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                </div>
            </section>

            <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start lg:gap-10 lg:px-10 lg:py-20">
                <nav aria-label={labels.navigationLabel} data-testid="solutions-index">
                    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                        {SOLUTION_IDS.map((option) => (
                            <li key={option}>
                                <Link
                                    to={solutionPath(option)}
                                    aria-current={option === id ? "page" : undefined}
                                    aria-controls="solution-detail"
                                    data-testid={`solution-tab-${option}`}
                                    className={`flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${option === id
                                        ? "border-ink bg-ink text-white"
                                        : "border-line bg-white text-ink hover:border-cobalt hover:text-cobalt"}`}
                                >
                                    {catalog[option].title}
                                    <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <article
                    id="solution-detail"
                    aria-labelledby="solution-title"
                    data-testid="solution-panel"
                    data-solution={id}
                    className="min-w-0 rounded-3xl border border-line bg-white p-6 sm:p-8 lg:p-10"
                >
                    <h2 id="solution-title" className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                        {solution.title}
                    </h2>
                    <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">{solution.summary}</p>
                    <div className="mt-8 border-y border-line py-6">
                        <h3 className="font-display text-lg font-semibold text-ink">{labels.stack}</h3>
                        <ul className="mt-3 flex flex-wrap gap-2">
                            {solution.stack.map((tech) => (
                                <li key={tech} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-cobalt">
                                    {tech}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="mt-7 grid gap-7 md:grid-cols-2">
                        <SolutionList title={labels.deliverables} items={solution.deliverables} />
                        <SolutionList title={labels.benefits} items={solution.benefits} />
                    </div>
                    <div className="mt-8 border-t border-line pt-6">
                        <h3 className="font-display text-lg font-semibold text-ink">{labels.process}</h3>
                        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700 marker:font-semibold marker:text-cobalt">
                            {solution.process.map((step) => <li key={step} className="pl-1">{step}</li>)}
                        </ol>
                    </div>
                    <a
                        href={whatsappLink(lang, `${labels.whatsappIntro} ${solution.title}.`)}
                        className="btn-primary mt-8"
                        data-testid="solution-whatsapp"
                    >
                        <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                        {labels.whatsappCta}
                    </a>
                </article>
            </div>
        </Page>
    );
}
