import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { Reveal } from "@/components/motion";

export default function CtaBanner() {
    const { t } = useLang();
    return (
        <section className="px-5 pb-20 sm:px-8 lg:px-10 lg:pb-28" data-testid="cta-banner-section">
            <Reveal>
                <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-ink px-6 py-16 text-center sm:px-12 lg:py-24">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cobalt/30 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cobalt-bright/20 blur-3xl"
                    />
                    <h2 className="relative mx-auto max-w-3xl font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl" data-testid="cta-banner-title">
                        {t.cta.title}
                    </h2>
                    <p className="relative mx-auto mt-5 max-w-xl text-base text-slate-300 sm:text-lg">{t.cta.sub}</p>
                    <div className="relative mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
                        <Link to="/contact" data-testid="cta-banner-button" className="btn-invert">
                            {t.cta.button}
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </div>
                    <p className="relative mt-6 font-mono text-xs uppercase tracking-[0.2em] text-slate-400">{t.cta.note}</p>
                </div>
            </Reveal>
        </section>
    );
}
