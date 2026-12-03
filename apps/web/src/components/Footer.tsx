import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Logo from "@/components/Logo";
import { useLang } from "@/context/LanguageContext";

import { SITE_LINKS } from "@/config/navigation";
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE, CONTACT_TEL, whatsappLink } from "@/config/contact";

export default function Footer() {
    const { lang, t } = useLang();
    const channels = [
        { id: "email", label: t.contact.emailLabel, href: CONTACT_MAILTO, value: CONTACT_EMAIL },
        { id: "phone", label: t.contact.phoneLabel, href: CONTACT_TEL, value: CONTACT_PHONE },
        { id: "whatsapp", label: "WhatsApp", href: whatsappLink(lang), value: t.contact.whatsappLabel },
    ];
    const year = new Date().getFullYear();

    return (
        <footer className="bg-ink text-slate-300" data-testid="site-footer">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-5 gap-y-9 px-5 py-14 sm:gap-8 sm:px-8 lg:grid-cols-12 lg:px-10 lg:py-20">
                <div className="col-span-2 lg:col-span-4">
                    <Logo dark />
                    <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">{t.footer.blurb}</p>
                </div>

                <nav className="lg:col-span-2" aria-label={t.footer.navTitle} data-testid="footer-nav">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{t.footer.navTitle}</h3>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        {SITE_LINKS.map(({ key, to }) => (
                            <li key={key}>
                                <Link
                                    to={to}
                                    data-testid={`footer-${key}-link`}
                                    className="transition-colors hover:text-white"
                                >
                                    {t.nav[key]}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="lg:col-span-3" data-testid="footer-services">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{t.footer.servicesTitle}</h3>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        {t.services.items.map(({ id, title }) => (
                            <li key={id}>
                                <Link to="/services" data-testid={`footer-service-${id}-link`} className="transition-colors hover:text-white">
                                    {title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="col-span-2 lg:col-span-3" data-testid="footer-contact">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{t.footer.contactTitle}</h3>
                    <ul className="mt-4 space-y-3 text-sm">
                        {channels.map(({ id, label, href, value }) => (
                            <li key={id}>
                                <span className="block text-xs uppercase tracking-wider text-slate-400">{label}</span>
                                <a href={href} data-testid={`footer-${id}-link`} className="break-words transition-colors hover:text-white">{value}</a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 py-6 pl-5 pr-24 text-xs text-slate-400 sm:flex-row sm:items-center sm:pl-8 lg:px-10 2xl:pr-10">
                    <p data-testid="footer-copyright">
                        © {year} Aethelyn Software. {t.footer.rights}
                    </p>
                    <Link
                        to="/contact"
                        data-testid="footer-cta-link"
                        className="inline-flex items-center gap-1.5 font-medium text-slate-300 transition-colors hover:text-white"
                    >
                        {t.nav.cta}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </footer>
    );
}
