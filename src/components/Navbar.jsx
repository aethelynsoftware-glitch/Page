import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useLang } from "@/context/LanguageContext";

const LINKS = [
    { to: "/", key: "home" },
    { to: "/services", key: "services" },
    { to: "/work", key: "work" },
    { to: "/about", key: "about" },
    { to: "/contact", key: "contact" },
];

function LangToggle({ dark = false }) {
    const { lang, setLang, t } = useLang();
    return (
        <div
            className={`flex items-center rounded-full border p-0.5 ${
                dark ? "border-white/20" : "border-line bg-white"
            }`}
            data-testid="language-toggle"
            aria-label={t.nav.langLabel}
        >
            {["es", "en"].map((l) => (
                <button
                    key={l}
                    type="button"
                    data-testid={`lang-${l}-btn`}
                    onClick={() => setLang(l)}
                    className={`relative rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest transition-colors duration-200 ${
                        lang === l ? "text-white" : dark ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-ink"
                    }`}
                >
                    {lang === l && (
                        <motion.span
                            layoutId="lang-pill"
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
    const { t } = useLang();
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
            <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
                <Link to="/" data-testid="nav-home-logo" aria-label="Aethelyn Software" className="shrink-0">
                    <Logo />
                </Link>

                <nav className="hidden items-center gap-7 lg:flex" data-testid="nav-desktop-links">
                    {LINKS.map((l) => (
                        <NavLink
                            key={l.key}
                            to={l.to}
                            end={l.to === "/"}
                            data-testid={`nav-${l.key}-link`}
                            className="link-slide text-sm font-medium"
                        >
                            {({ isActive }) => (
                                <span data-active={isActive ? "true" : "false"}>{t.nav[l.key]}</span>
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="flex items-center gap-3">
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
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="border-t border-line bg-paper px-5 pb-8 pt-4 lg:hidden"
                        data-testid="mobile-menu"
                    >
                        <ul className="flex flex-col gap-1">
                            {LINKS.map((l) => (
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
                        <Link to="/contact" data-testid="mobile-nav-cta-button" className="btn-primary mt-5 w-full">
                            {t.nav.cta}
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
}
