import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useLang } from "@/context/LanguageContext";
import { Atmosphere, MaskedLines, Page, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { Eyebrow, SectionHead, usePageMeta } from "@/components/bits";
import CtaBanner from "@/components/CtaBanner";
import { SOLUTION_IDS, packageSolutions, servicePackageImageAlt, solutionPath, solutionsCatalog } from "@/features/solutions/catalog";

function RoiCalculator() {
    const { lang, t } = useLang();
    const c = t.services;
    const [hours, setHours] = useState(8);
    const [rate, setRate] = useState(30);
    const [people, setPeople] = useState(3);
    const savings = hours * rate * 52 * people;
    const fmt = new Intl.NumberFormat(lang === "es" ? "es-BO" : "en-US", {
        style: "currency",
        currency: "BOB",
        maximumFractionDigits: 0,
    });

    const sliders = [
        { id: "hours", label: c.calcHours, value: hours, set: setHours, min: 2, max: 40 },
        { id: "rate", label: c.calcRate, value: rate, set: setRate, min: 10, max: 100 },
        { id: "people", label: c.calcPeople, value: people, set: setPeople, min: 1, max: 25 },
    ];

    return (
        <div className="soft-card p-8 lg:p-10" data-testid="roi-calculator">
            <SectionHead title={c.calcTitle} lead={c.calcLead} />
            <div className="mt-8 grid gap-8 lg:grid-cols-5 lg:items-center">
                <div className="space-y-7 lg:col-span-3">
                    {sliders.map((s) => (
                        <div key={s.id}>
                            <div className="mb-2 flex items-center justify-between">
                                <label htmlFor={`roi-${s.id}`} className="text-sm font-medium text-slate-700">
                                    {s.label}
                                </label>
                                <span className="rounded-full bg-blue-50 px-3 py-1 font-mono text-xs font-semibold text-cobalt" data-testid={`roi-${s.id}-value`}>
                                    {s.value}
                                </span>
                            </div>
                            <input
                                id={`roi-${s.id}`}
                                type="range"
                                min={s.min}
                                max={s.max}
                                value={s.value}
                                onChange={(e) => s.set(Number(e.target.value))}
                                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200"
                                data-testid={`roi-${s.id}-slider`}
                            />
                        </div>
                    ))}
                </div>
                <div className="rounded-2xl bg-ink px-5 py-7 text-center lg:col-span-2">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">{c.calcPerYear}</p>
                    <p className="mt-3 break-words font-display text-2xl font-extrabold tabular-nums tracking-tight text-white sm:text-3xl" data-testid="roi-result">
                        {fmt.format(savings)}
                    </p>
                </div>
            </div>
            <p className="mt-6 text-xs leading-relaxed text-slate-500">{c.calcDisclaimer}</p>
        </div>
    );
}

export default function Services() {
    const { lang, t } = useLang();
    usePageMeta(t.meta.services);
    const s = t.services;
    const capabilities = solutionsCatalog[lang];

    return (
        <Page testid="services-page">
            {/* HERO */}
            <Atmosphere testid="services-hero">
                <div className="mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 lg:px-10 lg:pb-20 lg:pt-20">
                    <Eyebrow light>{s.eyebrow}</Eyebrow>
                    <MaskedLines
                        lines={s.titleLines}
                        className="showcase-headline mt-5 max-w-4xl font-display text-[clamp(2.65rem,6vw,5rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-white"
                    />
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">{s.lead}</p>
                    <Link to="/solutions" className="btn-invert showcase-action mt-8">
                        {t.nav.solutions}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                </div>
            </Atmosphere>

            {/* SERVICE BREAKDOWN */}
            <section className="border-t border-line" data-testid="services-detail-section">
                <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
                    <Reveal>
                        <SectionHead eyebrow={s.eyebrow} title={s.detailTitle} />
                    </Reveal>
                    <RevealGroup className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                        {s.items.map((svc) => (
                            <RevealItem key={svc.id} className="flex md:last:col-span-2 lg:last:col-span-1">
                                <article
                                    className="interactive-card flex w-full flex-col overflow-hidden rounded-[1.55rem] border border-slate-200 bg-white"
                                    data-testid={`service-detail-${svc.id}`}
                                >
                                    <div className="aspect-[3/2] overflow-hidden bg-slate-100">
                                        <img
                                            src={`/images/services/${svc.id}.webp`}
                                            alt={servicePackageImageAlt[lang][svc.id]}
                                            width={1200}
                                            height={800}
                                            loading="lazy"
                                            decoding="async"
                                            className="showcase-card-image size-full object-cover"
                                        />
                                    </div>
                                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                                        <h3 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                                            {svc.title}
                                        </h3>
                                        <p className="mt-3 leading-relaxed text-slate-600">{svc.text}</p>
                                        <ul className="my-5 grid gap-3 text-sm text-slate-700">
                                            {svc.deliverables.map((deliverable) => (
                                                <li key={deliverable} className="flex items-start gap-2.5">
                                                    <Check className="mt-0.5 size-4 shrink-0 text-cobalt" aria-hidden="true" />
                                                    {deliverable}
                                                </li>
                                            ))}
                                        </ul>
                                        <Link
                                            to={solutionPath(packageSolutions[svc.id])}
                                            className="mt-auto inline-flex min-h-11 items-center justify-between gap-2 rounded-lg border-t pt-3 text-sm font-semibold text-cobalt hover:text-cobalt-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                                            data-testid={`service-solution-${svc.id}`}
                                        >
                                            {t.solutions.viewCapability}
                                            <ArrowUpRight className="size-4" aria-hidden="true" />
                                        </Link>
                                    </div>
                                </article>
                            </RevealItem>
                        ))}
                    </RevealGroup>
                </div>
            </section>

            <section className="border-t border-line bg-limestone/40" data-testid="service-capabilities">
                <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
                    <SectionHead title={t.solutions.exploreTitle} lead={t.solutions.exploreLead} />
                    <RevealGroup className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {SOLUTION_IDS.map((id) => {
                            const capability = capabilities[id];
                            const featured = id === "mobile";

                            return (
                                <RevealItem key={id} className={featured ? "sm:col-span-2" : undefined}>
                                    <Link
                                        to={solutionPath(id)}
                                        className={`interactive-card group grid h-full overflow-hidden rounded-[1.55rem] border border-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt ${
                                            featured ? "bg-ink sm:grid-cols-2 sm:items-center" : "content-start bg-white"
                                        }`}
                                        data-testid={`service-capability-${id}`}
                                    >
                                        <div className="aspect-[3/2] overflow-hidden bg-slate-100">
                                            <img
                                                src={`/images/services/${id}.webp`}
                                                alt={capability.imageAlt}
                                                width={1200}
                                                height={800}
                                                loading="lazy"
                                                decoding="async"
                                                className="showcase-card-image size-full object-cover"
                                            />
                                        </div>
                                        <div className="p-6">
                                            <h3 className={`flex items-start justify-between gap-2 font-display font-semibold tracking-tight ${
                                                featured ? "text-3xl text-white" : "text-xl text-ink"
                                            }`}>
                                                {capability.title}
                                                <ArrowUpRight className={`mt-1 size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1 ${
                                                    featured ? "text-blue-300" : "text-cobalt"
                                                }`} aria-hidden="true" />
                                            </h3>
                                            <p className={`mt-3 text-sm leading-relaxed ${featured ? "text-slate-300" : "text-slate-600"}`}>
                                                {capability.summary}
                                            </p>
                                        </div>
                                    </Link>
                                </RevealItem>
                            );
                        })}
                    </RevealGroup>
                </div>
            </section>

            {/* TECH STACK */}
            <section className="bg-limestone/60" data-testid="stack-section">
                <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
                    <Reveal>
                        <SectionHead eyebrow={s.stackEyebrow} title={s.stackTitle} />
                    </Reveal>
                    <RevealGroup className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {s.stack.map((group) => (
                            <RevealItem key={group.group}>
                                <div className="h-full rounded-2xl border border-slate-200/90 bg-white p-7">
                                    <h3 className="font-display text-base font-semibold text-ink">{group.group}</h3>
                                    <ul className="mt-4 flex flex-wrap gap-2">
                                        {group.techs.map((tech) => (
                                            <li
                                                key={tech}
                                                className="rounded-full border border-line bg-paper px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-slate-600"
                                            >
                                                {tech}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </RevealItem>
                        ))}
                    </RevealGroup>
                </div>
            </section>

            {/* ROI CALCULATOR */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28" data-testid="roi-section">
                <Reveal>
                    <RoiCalculator />
                </Reveal>
            </section>

            <CtaBanner />
        </Page>
    );
}
