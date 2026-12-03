import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, MessageCircle, Phone, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useMotionPreference } from "@/components/motion";
import { LANGUAGES, useLang } from "@/context/LanguageContext";

import { SITE_LINKS } from "@/config/navigation";
import { CONTACT_PHONE, CONTACT_TEL, whatsappLink } from "@/config/contact";

function LangToggle() {
    const { lang, setLang, t } = useLang();
    const reduced = useMotionPreference();
    return (
        <div
            className="flex items-center rounded-full border border-line bg-white p-0.5"
            role="group"
            data-testid="language-toggle"
            aria-label={t.nav.langLabel}
        >
            {LANGUAGES.map((l) => (
                <button
                    key={l}
                    type="button"
                    data-testid={`lang-${l}-btn`}
                    onClick={() => setLang(l)}
                    aria-pressed={lang === l}
                    className={`relative rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest transition-colors duration-200 ${
                        lang === l ? "text-white" : "text-slate-500 hover:text-ink"
                    }`}
                >
                    {lang === l && (
                        <motion.span
                            layoutId={reduced ? undefined : "lang-pill"}
                            className="absolute inset-0 rounded-full bg-cobalt"
                            transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        />
                    )}
                    <span className="relative z-10">{l}</span>
                </button>
            ))}
        </div>
    );
}

export default function Navbar() {
    const { lang, t } = useLang();
    const reduced = useMotionPreference();
    const [open, setOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        setOpen(false);
    }, [location.pathname]);

    return (
        <header
            className="sticky top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-md"
            data-testid="site-navbar"
        >
            <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8 lg:px-10">
                <Link to="/" data-testid="nav-home-logo" aria-label="Aethelyn Software" className="shrink-0">
                    <Logo />
                </Link>

                <nav className="hidden items-center gap-3 lg:flex xl:gap-5" data-testid="nav-desktop-links">
                    {SITE_LINKS.map((l) => (
                        <NavLink
                            key={l.key}
                            to={l.to}
                            end={l.to === "/"}
                            data-testid={`nav-${l.key}-link`}
                            className="link-slide text-sm font-medium"
                        >
                            {t.nav[l.key]}
                        </NavLink>
                    ))}
                </nav>

                <div className="flex items-center gap-2 sm:gap-3">
                    <a
                        href={CONTACT_TEL}
                        data-testid="nav-phone-link"
                        aria-label={`${t.contact.phoneLabel} ${CONTACT_PHONE}`}
                        className="hidden min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full text-sm font-medium text-ink transition-colors hover:text-cobalt lg:inline-flex"
                    >
                        <Phone className="size-4" aria-hidden="true" />
                        <span className="hidden xl:inline">{CONTACT_PHONE}</span>
                    </a>
                    <a
                        href={whatsappLink(lang)}
                        data-testid="nav-whatsapp-link"
                        aria-label={t.contact.whatsappLabel}
                        title={t.contact.whatsappLabel}
                        className="hidden size-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-emerald-800 transition-colors hover:bg-emerald-50 lg:inline-flex"
                    >
                        <MessageCircle className="size-5" aria-hidden="true" />
                    </a>
                    <LangToggle />
                    <Link
                        to="/contact"
                        data-testid="nav-cta-button"
                        className="!hidden md:!inline-flex btn-primary !px-5 !py-2.5"
                    >
                        {t.nav.cta}
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <button
                        type="button"
                        data-testid="mobile-menu-button"
                        onClick={() => setOpen((v) => !v)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink lg:hidden"
                        aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
                        aria-expanded={open}
                    >
                        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {open && (
                    <motion.nav
                        initial={reduced ? false : { opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? undefined : { opacity: 0, y: -8 }}
                        transition={{ duration: reduced ? 0 : 0.18 }}
                        className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-paper px-5 pb-8 pt-4 lg:hidden"
                        data-testid="mobile-menu"
                    >
                        <ul className="flex flex-col gap-1">
                            {SITE_LINKS.map((l) => (
                                <li key={l.key}>
                                    <NavLink
                                        to={l.to}
                                        end={l.to === "/"}
                                        data-testid={`mobile-nav-${l.key}-link`}
                                        className={({ isActive }) =>
                                            `block rounded-xl px-4 py-3 font-display text-2xl font-semibold tracking-tight transition-colors ${
                                                isActive ? "bg-white text-ink" : "text-slate-500 hover:text-ink"
                                            }`
                                        }
                                    >
                                        {t.nav[l.key]}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-5 grid gap-2 min-[360px]:grid-cols-2">
                            <a href={CONTACT_TEL} data-testid="mobile-nav-phone-link" className="btn-secondary !px-3">
                                <Phone className="size-4 shrink-0" aria-hidden="true" />
                                {CONTACT_PHONE}
                            </a>
                            <a href={whatsappLink(lang)} aria-label={t.contact.whatsappLabel} data-testid="mobile-nav-whatsapp-link" className="btn-secondary !px-3">
                                <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                                WhatsApp
                            </a>
                        </div>
                        <Link to="/contact" data-testid="mobile-nav-cta-button" className="btn-primary mt-3 w-full">
                            {t.nav.cta}
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
}
