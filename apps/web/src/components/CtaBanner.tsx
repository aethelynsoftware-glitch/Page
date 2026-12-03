import { Link } from "react-router-dom";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { CONTACT_PHONE, CONTACT_TEL, whatsappLink } from "@/config/contact";
import { Reveal } from "@/components/motion";

export default function CtaBanner() {
    const { lang, t } = useLang();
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
                        <a href={whatsappLink(lang)} data-testid="cta-banner-whatsapp-link" className="btn-invert">
                            <MessageCircle className="size-4" aria-hidden="true" />
                            {t.contact.whatsappLabel}
                        </a>
                        <Link to="/contact" data-testid="cta-banner-button" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                            {t.cta.button}
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </div>
                    <a href={CONTACT_TEL} data-testid="cta-banner-phone-link" className="relative mt-6 inline-flex items-center gap-2 font-medium text-slate-200 hover:text-white hover:underline">
                        <Phone className="size-4" aria-hidden="true" />
                        {CONTACT_PHONE}
                    </a>
                </div>
            </Reveal>
        </section>
    );
}
