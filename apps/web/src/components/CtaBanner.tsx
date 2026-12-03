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
                <div className="brand-stage relative mx-auto grid max-w-7xl items-center overflow-hidden rounded-[2rem] px-6 py-12 text-center sm:px-12 sm:py-16 xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-10 xl:px-16 xl:text-left">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cobalt/30 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cobalt-bright/20 blur-3xl"
                    />
                    <div className="relative">
                        <h2 className="mx-auto max-w-3xl font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl xl:mx-0" data-testid="cta-banner-title">
                            {t.cta.title}
                        </h2>
                        <p className="mx-auto mt-5 max-w-xl text-base text-blue-100 sm:text-lg xl:mx-0">{t.cta.sub}</p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center xl:justify-start">
                            <a href={whatsappLink(lang)} data-testid="cta-banner-whatsapp-link" className="btn-invert">
                                <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                                {t.contact.whatsappLabel}
                            </a>
                            <Link to="/contact" data-testid="cta-banner-button" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/60 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                                {t.cta.button}
                                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                            </Link>
                        </div>
                        <a href={CONTACT_TEL} data-testid="cta-banner-phone-link" className="mt-6 inline-flex items-center gap-2 font-medium text-blue-100 hover:text-white hover:underline">
                            <Phone className="size-4" aria-hidden="true" />
                            {CONTACT_PHONE}
                        </a>
                    </div>
                    <img
                        src="/brand/mascot-byte.webp"
                        alt=""
                        width={591}
                        height={710}
                        loading="lazy"
                        decoding="async"
                        className="brand-stage-mascot relative mx-auto hidden h-auto w-36 xl:block"
                    />
                </div>
            </Reveal>
        </section>
    );
}
