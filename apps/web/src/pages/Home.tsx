import homeHeroImage from "@/assets/images/home-hero.webp";
import dashboardImage from "@/assets/images/dashboard.webp";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowRight,
    ArrowUpRight,
    Check,
    Clock,
    Compass,
    Gauge,
    Globe,
    Smartphone,
    Workflow,
} from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { MaskedLines, Page, Parallax, Reveal } from "@/components/motion";
import { PlaceholderChip, SectionHead, usePageMeta } from "@/components/bits";
import Marquee from "@/components/Marquee";
import CtaBanner from "@/components/CtaBanner";
import { CASE_STUDIES } from "@/data/caseStudies";
import type { CaseStudy } from "@/data/caseStudies";
import type { translations } from "@/data/translations";

const ICONS = { gauge: Gauge, globe: Globe, smartphone: Smartphone, workflow: Workflow, compass: Compass };


const fade = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const, delay },
});

interface ServiceCardProps {
    svc: (typeof translations)[keyof typeof translations]["services"]["items"][number];
    className?: string;
    dark?: boolean;
    withImage?: boolean;
}

function ServiceCard({ svc, className = "", dark = false, withImage = false }: ServiceCardProps) {
    const Icon = ICONS[svc.icon];
    return (
        <Link
            to="/services"
            data-testid={`service-card-${svc.id}`}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-8 transition-all duration-300 hover:-translate-y-1 lg:p-10 ${
                dark
                    ? "border-ink bg-ink text-white hover:border-blue-400"
                    : "border-slate-200/90 bg-white hover:border-blue-400"
            } ${className}`}
        >
            <div>
                <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                        dark ? "bg-white/10 text-blue-300" : "bg-blue-50 text-cobalt"
                    }`}
                >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className={`mt-5 font-display text-xl font-semibold tracking-tight sm:text-2xl ${dark ? "text-white" : "text-ink"}`}>
                    {svc.title}
                </h3>
                <p className={`mt-3 text-sm leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{svc.text}</p>
            </div>
            <ul className="mt-6 space-y-2">
                {svc.deliverables.slice(0, 3).map((d) => (
                    <li key={d} className={`flex items-start gap-2 text-sm ${dark ? "text-slate-300" : "text-slate-600"}`}>
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-blue-300" : "text-cobalt"}`} aria-hidden="true" />
                        {d}
                    </li>
                ))}
            </ul>
            {withImage && (
                <div className="mt-8 overflow-hidden rounded-xl border border-slate-200/80">
                    <img
                        src={dashboardImage}
                        alt={svc.title}
                        loading="lazy"
                        className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                </div>
            )}
            <ArrowUpRight
                className={`absolute right-6 top-6 h-5 w-5 opacity-0 transition-all duration-300 group-hover:opacity-100 ${
                    dark ? "text-blue-300" : "text-cobalt"
                }`}
                aria-hidden="true"
            />
        </Link>
    );
}

function HomeCaseCard({ study, index }: { study: CaseStudy; index: number }) {
    const { lang, t } = useLang();
    return (
        <Reveal delay={index * 0.08}>
            <article
                className="grid gap-6 border-t border-line py-10 lg:grid-cols-12 lg:gap-10"
                data-testid={`home-case-card-${study.id}`}
            >
                <div className="lg:col-span-7">
                    <div className="frame-notch overflow-hidden rounded-2xl border border-slate-200/90">
                        <img
                            src={study.image}
                            alt={study.title[lang]}
                            loading="lazy"
                            className="h-60 w-full object-cover sm:h-72 lg:h-80"
                        />
                    </div>
                </div>
                <div className="flex flex-col justify-center lg:col-span-5">
                    <PlaceholderChip>{study.client}</PlaceholderChip>
                    <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                        {study.title[lang]}
                    </h3>
                    <p className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-slate-500">{study.industry[lang]}</p>
                    <div className="mt-6">
                        <p className="font-display text-3xl font-extrabold tracking-tight text-cobalt sm:text-4xl">
                            {study.metrics[0].value}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">{study.metrics[0].label[lang]}</p>
                    </div>
                    <Link
                        to="/work"
                        data-testid={`home-case-link-${study.id}`}
                        className="mt-7 inline-flex w-fit items-center gap-2 text-sm font-semibold text-ink underline decoration-cobalt decoration-2 underline-offset-4 transition-colors hover:text-cobalt"
                    >
                        {t.home.workCta}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>
            </article>
        </Reveal>
    );
}

export default function Home() {
    const { t } = useLang();
    usePageMeta(t.meta.home);
    const h = t.home;

    return (
        <Page testid="home-page">
            {/* HERO */}
            <section className="relative overflow-hidden" data-testid="hero-section">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.07),transparent_55%)]"
                />
                <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-10 lg:pb-24 lg:pt-16">
                    <div className="lg:col-span-7">
                        <motion.p {...fade(0)} className="eyebrow">
                            {h.eyebrow}
                        </motion.p>
                        <MaskedLines
                            lines={h.titleLines}
                            as="h1"
                            delay={0.12}
                            className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl xl:text-7xl"
                        />
                        <motion.p {...fade(0.6)} className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
                            {h.lead}
                        </motion.p>
                        <motion.div {...fade(0.72)} className="mt-7 flex flex-wrap items-center gap-2.5">
                            {h.chips.map((chip) => (
                                <span
                                    key={chip}
                                    className="rounded-full border border-line bg-white px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-slate-600"
                                >
                                    {chip}
                                </span>
                            ))}
                        </motion.div>
                        <motion.div {...fade(0.84)} className="mt-9 flex flex-col gap-3.5 sm:flex-row">
                            <Link to="/contact" data-testid="hero-cta-primary" className="btn-primary">
                                {h.ctaPrimary}
                                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <Link to="/services" data-testid="hero-cta-secondary" className="btn-secondary">
                                {h.ctaSecondary}
                            </Link>
                        </motion.div>
                    </div>

                    <div className="lg:col-span-5">
                        <Parallax range={44} className="relative">
                            <div className="frame-notch overflow-hidden rounded-3xl border border-slate-200/90 shadow-[0_20px_40px_-15px_rgba(15,23,42,0.06),0_0_1px_1px_rgba(15,23,42,0.05)]">
                                <img
                                    src={homeHeroImage}
                                    alt={h.heroCardTitle}
                                    className="h-[380px] w-full object-cover sm:h-[460px] lg:h-[540px]"
                                />
                            </div>
                            <motion.span
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 1, duration: 0.5 }}
                                className="absolute right-5 top-5 inline-flex items-center gap-2 rounded-full bg-ink/90 px-4 py-2 text-xs font-medium text-white backdrop-blur"
                                data-testid="hero-free-consultation-chip"
                            >
                                <Clock className="h-3.5 w-3.5 text-blue-300" aria-hidden="true" />
                                {h.heroChip}
                            </motion.span>
                            <motion.div
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 1.1, duration: 0.55 }}
                                className="soft-card absolute bottom-5 left-5 right-5 rounded-2xl p-5 sm:right-auto sm:max-w-xs"
                                data-testid="hero-card"
                            >
                                <p className="font-display text-base font-semibold text-ink">{h.heroCardTitle}</p>
                                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{h.heroCardSub}</p>
                            </motion.div>
                        </Parallax>
                    </div>
                </div>
            </section>

            {/* PROOF BAR */}
            <section className="border-y border-line bg-white" data-testid="proof-bar">
                <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-3 sm:px-8 lg:px-10">
                    {h.proof.map((item, i) => (
                        <Reveal key={item.title} delay={i * 0.08} className="border-l-2 border-cobalt pl-4">
                            <p className="font-display text-base font-semibold text-ink">{item.title}</p>
                            <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.sub}</p>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* MARQUEE */}
            <Marquee items={h.marquee ?? []} />

            {/* SERVICES BENTO */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28" data-testid="services-bento-section">
                <Reveal>
                    <SectionHead eyebrow={h.servicesEyebrow} title={h.servicesTitle} lead={h.servicesLead} />
                </Reveal>
                <div className="mt-12 grid gap-5 md:grid-cols-12 lg:gap-6">
                    {t.services.items.map((svc, i) => (
                        <Reveal
                            key={svc.id}
                            delay={i * 0.06}
                            className={i === 0 ? "md:col-span-8" : "md:col-span-4"}
                        >
                            <ServiceCard
                                svc={svc}
                                className="h-full"
                                dark={svc.id === "consulting"}
                                withImage={svc.id === "dashboards"}
                            />
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* FEATURED WORK */}
            <section className="border-t border-line bg-limestone/60" data-testid="featured-work-section">
                <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
                    <Reveal>
                        <SectionHead eyebrow={h.workEyebrow} title={h.workTitle} lead={h.workLead} />
                    </Reveal>
                    <div className="mt-4">
                        {CASE_STUDIES.slice(0, 3).map((study, i) => (
                            <HomeCaseCard key={study.id} study={study} index={i} />
                        ))}
                    </div>
                </div>
            </section>

            {/* PROCESS */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28" data-testid="process-section">
                <Reveal>
                    <SectionHead eyebrow={h.processEyebrow} title={h.processTitle} />
                </Reveal>
                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {h.processSteps.map((step, i) => (
                        <Reveal key={step.n} delay={i * 0.08}>
                            <div className="group h-full rounded-2xl border border-slate-200/90 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-blue-400">
                                <p className="font-mono text-sm font-semibold text-cobalt">{step.n}</p>
                                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
                                    {step.title}
                                </h3>
                                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{step.text}</p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* TESTIMONIALS */}
            <section className="border-t border-line bg-white" data-testid="testimonials-section">
                <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
                    <Reveal>
                        <SectionHead eyebrow={h.testimonialsEyebrow} title={h.testimonialsTitle} lead={h.testimonialsNote} />
                    </Reveal>
                    <div className="mt-12 grid gap-6 md:grid-cols-2">
                        {h.testimonials.map((tst, i) => (
                            <Reveal key={i} delay={i * 0.08}>
                                <figure className="soft-card flex h-full flex-col justify-between p-8">
                                    <div>
                                        <PlaceholderChip>{t.common.placeholder}</PlaceholderChip>
                                        <blockquote className="mt-5 font-display text-lg font-medium leading-relaxed text-ink sm:text-xl">
                                            “{tst.quote}”
                                        </blockquote>
                                    </div>
                                    <figcaption className="mt-6 border-t border-line pt-4">
                                        <p className="font-mono text-sm font-semibold text-ink">{tst.author}</p>
                                        <p className="text-sm text-slate-500">{tst.role}</p>
                                    </figcaption>
                                </figure>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            <CtaBanner />
        </Page>
    );
}
