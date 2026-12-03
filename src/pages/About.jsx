import { ShieldCheck, User } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { MaskedLines, Page, Reveal } from "@/components/motion";
import { Eyebrow, PlaceholderChip, SectionHead, usePageMeta } from "@/components/bits";
import CtaBanner from "@/components/CtaBanner";

const TEAM_IMG =
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?crop=entropy&cs=srgb&fm=jpg&q=85&auto=format";
const SKYLIGHT_IMG =
    "https://images.unsplash.com/photo-1762532559987-5d2cf370eaac?crop=entropy&cs=srgb&fm=jpg&q=85&auto=format";

export default function About() {
    const { lang, t } = useLang();
    usePageMeta(t.meta.about, lang);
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
                                <div className="group h-full rounded-2xl border border-slate-200/90 bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-blue-400">
                                    <p className="font-mono text-sm font-semibold text-cobalt">0{i + 1}</p>
                                    <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
                                        {tenet.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{tenet.text}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* TEAM */}
            <section className="bg-limestone/60" data-testid="team-section">
                <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
                    <Reveal>
                        <SectionHead eyebrow={a.teamEyebrow} title={a.teamTitle} lead={a.teamNote} />
                    </Reveal>
                    <div className="mt-12 grid gap-6 md:grid-cols-3">
                        {a.team.map((member, i) => (
                            <Reveal key={member.role} delay={i * 0.08}>
                                <div className="h-full rounded-2xl border border-slate-200/90 bg-white p-8 text-center">
                                    <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-limestone text-slate-400 ring-1 ring-line">
                                        <User className="h-9 w-9" aria-hidden="true" />
                                    </span>
                                    <div className="mt-5">
                                        <PlaceholderChip>{member.name}</PlaceholderChip>
                                    </div>
                                    <h3 className="mt-4 font-display text-lg font-semibold text-ink">{member.role}</h3>
                                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{member.bio}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* CULTURE GALLERY */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28" data-testid="culture-section">
                <Reveal>
                    <SectionHead eyebrow={a.cultureEyebrow} title={a.cultureTitle} />
                </Reveal>
                <div className="mt-12 grid gap-6 lg:grid-cols-12">
                    {[
                        { src: TEAM_IMG, caption: a.captions[0], span: "lg:col-span-7" },
                        { src: SKYLIGHT_IMG, caption: a.captions[1], span: "lg:col-span-5" },
                    ].map((img, i) => (
                        <Reveal key={img.src} delay={i * 0.08} className={img.span}>
                            <figure>
                                <div className="frame-notch overflow-hidden rounded-2xl border border-slate-200/90">
                                    <img
                                        src={img.src}
                                        alt={img.caption}
                                        loading="lazy"
                                        className="h-64 w-full object-cover sm:h-80"
                                    />
                                </div>
                                <figcaption className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-slate-500">
                                    {img.caption}
                                </figcaption>
                            </figure>
                        </Reveal>
                    ))}
                </div>

                {/* COMMITMENTS */}
                <Reveal delay={0.1}>
                    <div className="soft-card mt-14 p-8 lg:p-10" data-testid="commitments-card">
                        <h3 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                            {a.commitmentsTitle}
                        </h3>
                        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                            {a.commitments.map((c) => (
                                <li key={c} className="flex items-start gap-2.5 text-sm text-slate-700">
                                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                                    {c}
                                </li>
                            ))}
                        </ul>
                    </div>
                </Reveal>
            </section>

            <CtaBanner />
        </Page>
    );
}
