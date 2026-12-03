import dashboardImage from "@/assets/images/dashboard.webp";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    ArrowUpRight,
    Check,
    Globe,
    Store,
    Workflow,
} from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { MaskedLines, Page, Parallax, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { SectionHead, usePageMeta } from "@/components/bits";
import CtaBanner from "@/components/CtaBanner";
import type { translations } from "@/data/translations";

const ICONS = { globe: Globe, store: Store, workflow: Workflow };
const MASCOTS = [
    { name: "Bit", image: "/brand/mascot-bit.webp", width: 586 },
    { name: "Byte", image: "/brand/mascot-byte.webp", width: 591 },
] as const;

interface ServiceCardProps {
    svc: (typeof translations)[keyof typeof translations]["services"]["items"][number];
    className?: string;
    dark?: boolean;
}

function ServiceCard({ svc, className = "", dark = false }: ServiceCardProps) {
    const Icon = ICONS[svc.icon];
    return (
        <Link
            to="/services"
            data-testid={`service-card-${svc.id}`}
            className={`interactive-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt sm:p-8 lg:p-9 ${
                dark
                    ? "border-ink bg-ink text-white"
                    : "border-slate-200/90 bg-white"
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
            <ArrowUpRight
                className={`absolute right-6 top-6 h-5 w-5 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:md:opacity-75 ${
                    dark ? "text-blue-300" : "text-cobalt"
                }`}
                aria-hidden="true"
            />
        </Link>
    );
}

export default function Home() {
    const { lang, t } = useLang();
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
                <div className="relative mx-auto grid max-w-7xl gap-9 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-10 lg:pb-24 lg:pt-16">
                    <div className="lg:col-span-7">
                        <p className="eyebrow" data-testid="hero-free-consultation-chip">{h.eyebrow}</p>
                        <MaskedLines
                            lines={h.titleLines}
                            as="h1"
                            delay={0.12}
                            className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl xl:text-7xl"
                        />
                        <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
                            {h.lead}
                        </p>
                        <div className="mt-8 flex flex-col gap-3.5 sm:flex-row">
                            <Link to="/contact" data-testid="hero-cta-primary" className="btn-primary">
                                {h.ctaPrimary}
                                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <Link to="/services" data-testid="hero-cta-secondary" className="btn-secondary">
                                {h.ctaSecondary}
                            </Link>
                        </div>
                    </div>

                    <Parallax range={20} className="min-w-0 sm:mx-auto sm:w-full sm:max-w-2xl lg:col-span-5">
                        <div className="brand-stage relative overflow-hidden rounded-[1.75rem] px-5 pb-6 pt-7 text-white sm:px-8 sm:pb-8 sm:pt-9" data-testid="hero-card">
                            <div
                                className="relative mx-auto grid max-w-md grid-cols-2 gap-3 sm:gap-6"
                                role="group"
                                aria-label={lang === "es" ? "Mascotas de Aethelyn" : "Aethelyn mascots"}
                            >
                                {MASCOTS.map((mascot) => (
                                    <figure key={mascot.name} className="flex min-w-0 flex-col items-center">
                                        <img
                                            src={mascot.image}
                                            alt=""
                                            width={mascot.width}
                                            height={710}
                                            decoding="async"
                                            className="brand-stage-mascot h-auto w-full max-w-[11rem]"
                                        />
                                        <figcaption className="mt-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-blue-100">
                                            {mascot.name}
                                        </figcaption>
                                    </figure>
                                ))}
                            </div>
                            <div className="relative mt-6 border-t border-white/20 pt-5">
                                <p className="font-display text-lg font-semibold">{h.heroCardTitle}</p>
                                <p className="mt-1.5 text-sm leading-relaxed text-blue-100">{h.heroCardSub}</p>
                            </div>
                        </div>
                    </Parallax>
                </div>
            </section>

            {/* SERVICE OUTCOMES */}
            <section className="border-y border-line bg-white" data-testid="service-outcomes">
                <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-3 sm:px-8 lg:px-10">
                    {h.proof.map((item, i) => (
                        <Reveal key={item.title} delay={i * 0.08} className="border-l-2 border-cobalt pl-4">
                            <p className="font-display text-base font-semibold text-ink">{item.title}</p>
                            <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.sub}</p>
                        </Reveal>
                    ))}
                </div>
            </section>

            <ul className="flex flex-wrap justify-center gap-x-7 gap-y-3 border-b border-line bg-limestone px-5 py-5" data-testid="editorial-marquee">
                {h.sectors.map((sector) => (
                    <li key={sector} className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-slate-700">
                        <span className="size-1.5 rounded-sm bg-cobalt" aria-hidden="true" />
                        {sector}
                    </li>
                ))}
            </ul>

            {/* SERVICES BENTO */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28" data-testid="services-bento-section">
                <Reveal>
                    <SectionHead eyebrow={h.servicesEyebrow} title={h.servicesTitle} lead={h.servicesLead} />
                </Reveal>
                <RevealGroup className="mt-12 grid gap-5 md:grid-cols-3 lg:gap-6">
                    {t.services.items.map((svc) => (
                        <RevealItem key={svc.id}>
                            <ServiceCard
                                svc={svc}
                                className="h-full"
                                dark={svc.id === "custom"}
                            />
                        </RevealItem>
                    ))}
                </RevealGroup>
            </section>

            {/* FEATURED WORK */}
            <section className="border-t border-line bg-limestone/60" data-testid="featured-work-section">
                <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:px-10 lg:py-28">
                    <Reveal>
                        <SectionHead eyebrow={h.workEyebrow} title={h.workTitle} lead={h.workLead} />
                        <Link to="/work" data-testid="home-portfolio-link" className="btn-secondary mt-7">
                            {h.workCta}
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    </Reveal>
                    <Reveal delay={0.08}>
                        <figure>
                            <img
                                src={dashboardImage}
                                alt={lang === "es" ? "Pantalla con gráficos de analítica web" : "Screen showing web analytics charts"}
                                width={1600}
                                height={1067}
                                loading="lazy"
                                decoding="async"
                                className="aspect-[16/10] w-full rounded-2xl border border-line object-cover"
                            />
                            <figcaption className="mt-3 text-sm text-slate-600">
                                {lang === "es" ? "Fotografía ilustrativa" : "Illustrative photograph"}
                            </figcaption>
                        </figure>
                    </Reveal>
                </div>
            </section>

            {/* PROCESS */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28" data-testid="process-section">
                <Reveal>
                    <SectionHead eyebrow={h.processEyebrow} title={h.processTitle} />
                </Reveal>
                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {h.processSteps.map((step, i) => (
                        <Reveal key={step.title} delay={i * 0.08}>
                            <div className="h-full rounded-2xl border border-slate-200/90 bg-white p-7">
                                <h3 className="font-display text-lg font-semibold tracking-tight text-ink">
                                    {step.title}
                                </h3>
                                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{step.text}</p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>

            <CtaBanner />
        </Page>
    );
}
