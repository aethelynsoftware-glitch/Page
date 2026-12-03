import { ShieldCheck } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { MaskedLines, Page, Reveal } from "@/components/motion";
import { Eyebrow, SectionHead, usePageMeta } from "@/components/bits";
import CtaBanner from "@/components/CtaBanner";


export default function About() {
    const { lang, t } = useLang();
    usePageMeta(t.meta.about);
    const a = t.about;

    return (
        <Page testid="about-page">
            {/* HERO */}
            <section className="relative overflow-hidden" data-testid="about-hero">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(37,99,235,0.07),transparent_55%)]"
                />
                <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 lg:px-10 lg:pb-20 lg:pt-16">
                    <Eyebrow>{a.eyebrow}</Eyebrow>
                    <MaskedLines
                        lines={a.titleLines}
                        delay={0.1}
                        className="mt-5 max-w-4xl font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl"
                    />
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">{a.lead}</p>
                </div>
            </section>

            {/* PHILOSOPHY */}
            <section className="border-t border-line" data-testid="philosophy-section">
                <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
                    <Reveal>
                        <SectionHead eyebrow={a.philosophyEyebrow} title={a.philosophyTitle} />
                    </Reveal>
                    <div className="mt-12 grid gap-5 sm:grid-cols-2">
                        {a.tenets.map((tenet, i) => (
                            <Reveal key={tenet.title} delay={i * 0.06}>
                                <div className="h-full rounded-2xl border border-slate-200/90 bg-white p-8">
                                    <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
                                        {tenet.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{tenet.text}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* DELIVERY */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28" data-testid="culture-section">
                <Reveal>
                    <SectionHead eyebrow={a.cultureEyebrow} title={a.cultureTitle} />
                </Reveal>
                <div className="mt-10 grid items-center gap-6 lg:grid-cols-[3fr_2fr] lg:gap-9">
                    <Reveal>
                        <img
                            src="/brand/brand-banner.webp"
                            alt={lang === "es" ? "Banner de Aethelyn Software con Bit y Byte" : "Aethelyn Software banner with Bit and Byte"}
                            width={1800}
                            height={1005}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[1800/1005] h-auto w-full rounded-2xl border border-line bg-blue-50 object-contain"
                            data-testid="about-brand-banner"
                        />
                    </Reveal>
                    <Reveal delay={0.08}>
                        <div className="soft-card p-7 lg:p-9" data-testid="commitments-card">
                            <h3 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                                {a.commitmentsTitle}
                            </h3>
                            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                {a.commitments.map((c) => (
                                    <li key={c} className="flex items-start gap-2.5 text-sm text-slate-700">
                                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                                        {c}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </Reveal>
                </div>
            </section>

            <CtaBanner />
        </Page>
    );
}
