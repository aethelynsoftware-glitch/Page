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
import { Atmosphere, MaskedLines, Page, Parallax, Reveal, RevealGroup, RevealItem } from "@/components/motion";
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
    featured: boolean;
}

function ServiceCard({ svc, featured }: ServiceCardProps) {
    const Icon = ICONS[svc.icon];

    return (
        <Link
            to="/services"
            data-testid={`service-card-${svc.id}`}
            className={`interactive-card group relative grid h-full overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt ${
                featured ? "content-start lg:grid-rows-[auto_1fr]" : "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
            }`}
        >
            <div className={`overflow-hidden bg-slate-100 ${featured ? "" : "lg:order-2 lg:m-3 lg:ml-0 lg:rounded-2xl"}`}>
                <img
                    src={`/images/services/${svc.id}.webp`}
                    alt=""
                    width={1200}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    className="showcase-card-image aspect-[3/2] size-full object-cover"
                />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-8">
                <div className="flex items-center justify-between gap-5">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-blue-50 text-cobalt">
                        <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <ArrowUpRight className="size-5 text-cobalt motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{svc.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{svc.text}</p>
                <ul className="mt-5 space-y-2">
                    {svc.deliverables.slice(0, featured ? 3 : 2).map((deliverable) => (
                        <li key={deliverable} className="flex items-start gap-2 text-sm text-slate-600">
                            <Check className="mt-0.5 size-4 shrink-0 text-cobalt" aria-hidden="true" />
                            {deliverable}
                        </li>
                    ))}
                </ul>
            </div>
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
            <Atmosphere testid="hero-section">
                <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.94fr)] lg:items-center lg:gap-12 lg:px-10 lg:py-24 xl:py-28">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200" data-testid="hero-free-consultation-chip">
                            {h.eyebrow}
                        </p>
                        <MaskedLines
                            lines={h.titleLines}
                            as="h1"
                            className="showcase-headline mt-5 font-display text-[clamp(2.6rem,5.15vw,4.8rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-white"
                        />
                        <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300 sm:text-xl">
                            {h.lead}
                        </p>
                        <div className="mt-8 flex flex-col gap-3.5 sm:flex-row">
                            <Link to="/contact" data-testid="hero-cta-primary" className="btn-invert showcase-action">
                                {h.ctaPrimary}
                                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <Link
                                to="/services"
                                data-testid="hero-cta-secondary"
                                className="showcase-action inline-flex items-center justify-center gap-2 rounded-full border border-blue-200/35 bg-white/5 px-6 py-3.5 text-sm font-medium text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                            >
                                {h.ctaSecondary}
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>

                    <Parallax range={18} className="min-w-0 sm:mx-auto sm:w-full sm:max-w-2xl">
                        <div className="brand-stage relative overflow-hidden rounded-[1.75rem] border border-blue-200/25 bg-ink p-4 text-white shadow-2xl shadow-black/30 sm:p-6" data-testid="hero-card">
                            <div
                                className="relative mx-auto grid grid-cols-2 gap-2 sm:gap-3"
                                role="group"
                                aria-label={lang === "es" ? "Mascotas de Aethelyn" : "Aethelyn mascots"}
                            >
                                {MASCOTS.map((mascot) => (
                                    <figure key={mascot.name} className="group flex min-w-0 flex-col items-center justify-end rounded-[1.15rem] border border-blue-200/20 bg-[#09152e]/60 px-2 pb-3 pt-5 sm:px-4 sm:pb-4 sm:pt-6">
                                        <img
                                            src={mascot.image}
                                            alt=""
                                            width={mascot.width}
                                            height={710}
                                            decoding="async"
                                            className="brand-stage-mascot h-auto w-full max-w-[9.5rem]"
                                        />
                                        <figcaption className="mt-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">
                                            <span aria-hidden="true" className="size-1.5 rounded-full bg-cyan-300" />
                                            {mascot.name}
                                        </figcaption>
                                    </figure>
                                ))}
                            </div>
                            <div className="relative mt-4 flex flex-col rounded-[1.15rem] bg-[#071329]/75 p-4 sm:mt-5 sm:p-5">
                                <p className="font-display text-lg font-semibold">{h.heroCardTitle}</p>
                                <p className="mt-1.5 text-sm leading-relaxed text-blue-100">{h.heroCardSub}</p>
                            </div>
                        </div>
                    </Parallax>
                </div>
            </Atmosphere>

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
                <RevealGroup className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
                    {t.services.items.map((svc) => (
                        <RevealItem
                            key={svc.id}
                            className={svc.id === "presencia" ? "md:col-span-2 lg:col-span-5 lg:row-span-2" : "lg:col-span-7"}
                        >
                            <ServiceCard svc={svc} featured={svc.id === "presencia"} />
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
                                src="/images/portfolio/restaurant-qr-menu.webp"
                                alt={lang === "es" ? "Ilustración de una carta digital para restaurante" : "Illustration of a digital restaurant menu"}
                                width={1200}
                                height={800}
                                loading="lazy"
                                decoding="async"
                                className="aspect-[3/2] w-full rounded-2xl border border-line object-cover"
                            />
                            <figcaption className="mt-3 text-sm text-slate-600">
                                {lang === "es" ? "Concepto de carta digital" : "Digital menu concept"}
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
