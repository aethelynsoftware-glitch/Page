import consultingImage from "@/assets/images/consulting.webp";
import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useLang } from "@/context/LanguageContext";
import { MaskedLines, Page, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { Eyebrow, SectionHead, usePageMeta } from "@/components/bits";
import CtaBanner from "@/components/CtaBanner";
import { SOLUTION_IDS, packageSolutions, solutionPath, solutionsCatalog } from "@/features/solutions/catalog";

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
            <section className="relative overflow-hidden" data-testid="services-hero">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(37,99,235,0.07),transparent_55%)]"
                />
                <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 lg:px-10 lg:pb-20 lg:pt-16">
                    <Eyebrow>{s.eyebrow}</Eyebrow>
                    <MaskedLines
                        lines={s.titleLines}
                        delay={0.1}
                        className="mt-5 max-w-4xl font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl"
                    />
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">{s.lead}</p>
                </div>
            </section>

            {/* SERVICE BREAKDOWN */}
            <section className="border-t border-line" data-testid="services-detail-section">
                <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
                    <Reveal>
                        <SectionHead eyebrow={s.eyebrow} title={s.detailTitle} />
                    </Reveal>
                    <div className="mt-14 space-y-0">
                        {s.items.map((svc, i) => (
                            <Reveal key={svc.id} delay={0.02 * i}>
                                <article
                                    className={`grid gap-8 border-t border-line py-12 lg:grid-cols-12 lg:gap-12 ${
                                        i === s.items.length - 1 ? "border-b" : ""
                                    }`}
                                    data-testid={`service-detail-${svc.id}`}
                                >
                                    <div className="lg:col-span-5">
                                        <h3 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                                            {svc.title}
                                        </h3>
                                        <p className="mt-4 leading-relaxed text-slate-600">{svc.text}</p>
                                        <Link
                                            to={solutionPath(packageSolutions[svc.id])}
                                            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cobalt underline decoration-cobalt/40 underline-offset-4 hover:decoration-cobalt"
                                            data-testid={`service-solution-${svc.id}`}
                                        >
                                            {t.solutions.viewCapability}
                                            <ArrowUpRight className="size-4" aria-hidden="true" />
                                        </Link>
                                    </div>
                                    <ul className="grid content-start gap-3 sm:grid-cols-2 lg:col-span-7">
                                        {svc.deliverables.map((d) => (
                                            <li
                                                key={d}
                                                className="flex items-start gap-2.5 rounded-xl border border-slate-200/90 bg-white p-4 text-sm text-slate-700"
                                            >
                                                <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                                                {d}
                                            </li>
                                        ))}
                                    </ul>
                                </article>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            <section className="border-t border-line bg-limestone/40" data-testid="service-capabilities">
                <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
                    <SectionHead title={t.solutions.exploreTitle} lead={t.solutions.exploreLead} />
                    <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {SOLUTION_IDS.map((id) => (
                            <Link
                                key={id}
                                to={solutionPath(id)}
                                className="group rounded-2xl border border-line bg-white p-6 focus-visible:ring-2 focus-visible:ring-cobalt hover:border-cobalt/60"
                                data-testid={`service-capability-${id}`}
                            >
                                <h3 className="flex items-start justify-between gap-3 font-display text-xl font-bold tracking-tight text-ink group-hover:text-cobalt">
                                    {capabilities[id].title}
                                    <ArrowUpRight className="mt-1 size-4 shrink-0 text-cobalt" aria-hidden="true" />
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-slate-600">{capabilities[id].summary}</p>
                            </Link>
                        ))}
                    </div>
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
                <Reveal delay={0.1}>
                    <figure className="mt-10">
                        <img
                            src={consultingImage}
                            alt={lang === "es" ? "Personas revisando un proyecto alrededor de una mesa" : "People reviewing a project around a table"}
                            width={1600}
                            height={1067}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[16/8] w-full rounded-2xl border border-line object-cover"
                        />
                        <figcaption className="mt-3 text-sm text-slate-600">
                            {lang === "es" ? "Fotografía ilustrativa" : "Illustrative photograph"}
                        </figcaption>
                    </figure>
                </Reveal>
            </section>

            <CtaBanner />
        </Page>
    );
}
