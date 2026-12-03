import { Link } from "react-router-dom";
import { ArrowUpRight, Mail } from "lucide-react";
import Logo from "@/components/Logo";
import { useLang } from "@/context/LanguageContext";
import { PlaceholderChip } from "@/components/bits";

const SERVICE_KEYS = ["dashboards", "web", "mobile", "automation", "consulting"];

export default function Footer() {
    const { t } = useLang();
    const year = new Date().getFullYear();

    return (
        <footer className="bg-ink text-slate-300" data-testid="site-footer">
            <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:px-10 lg:py-20">
                <div className="lg:col-span-5">
                    <Logo dark />
                    <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">{t.footer.blurb}</p>
                    <a
                        href="mailto:aethelynsoftware@gmail.com"
                        data-testid="footer-email-link"
                        className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-blue-300"
                    >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        aethelynsoftware@gmail.com
                    </a>
                </div>

                <nav className="lg:col-span-2" aria-label={t.footer.navTitle} data-testid="footer-nav">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{t.footer.navTitle}</h3>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        {["home", "services", "work", "about", "contact"].map((k) => (
                            <li key={k}>
                                <Link
                                    to={k === "home" ? "/" : `/${k}`}
                                    data-testid={`footer-${k}-link`}
                                    className="transition-colors hover:text-white"
                                >
                                    {t.nav[k]}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="lg:col-span-3" data-testid="footer-services">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{t.footer.servicesTitle}</h3>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        {SERVICE_KEYS.map((k) => {
                            const svc = t.services.items.find((s) => s.id === k);
                            return (
                                <li key={k}>
                                    <Link to="/services" data-testid={`footer-service-${k}-link`} className="transition-colors hover:text-white">
                                        {svc.title}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className="lg:col-span-2" data-testid="footer-contact">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{t.footer.contactTitle}</h3>
                    <ul className="mt-4 space-y-3 text-sm">
                        {t.contact.channels.map((c) => (
                            <li key={c.label}>
                                <span className="block text-xs uppercase tracking-wider text-slate-500">{c.label}</span>
                                {c.href ? (
                                    <a href={c.href} className="transition-colors hover:text-white">{c.value}</a>
                                ) : (
                                    <PlaceholderChip>{c.value}</PlaceholderChip>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-8 lg:px-10">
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
