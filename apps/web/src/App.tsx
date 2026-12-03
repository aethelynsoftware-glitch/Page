import { Component, Suspense, lazy, useEffect, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import "@/App.css";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";
import { MotionPreferences, useMotionPreference } from "@/components/motion";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import Home from "@/pages/Home";
const Services = lazy(() => import("@/pages/Services"));
const Solutions = lazy(() => import("@/pages/Solutions"));
const Work = lazy(() => import("@/pages/Work"));
const About = lazy(() => import("@/pages/About"));
const Contact = lazy(() => import("@/pages/Contact"));
const AdminApp = lazy(() => import("@/features/admin/AdminApp"));
const PublicToaster = lazy(() => import("sonner").then(({ Toaster }) => ({ default: Toaster })));

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
    state: { error: Error | null } = { error: null };

    static getDerivedStateFromError(error: Error) {
        return { error };
    }
    render() {
        if (this.state.error) {
            return (
                <div className="flex min-h-screen items-center justify-center bg-paper p-8" data-testid="error-boundary">
                    <div className="max-w-md text-center">
                        <p className="font-display text-2xl font-bold text-ink">Aethelyn Software</p>
                        <p className="mt-3 text-sm text-slate-600">
                            Something went wrong. / Algo salió mal.
                        </p>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

function pagePath(pathname: string) {
    return pathname.startsWith("/solutions/") ? "/solutions" : pathname;
}

function ScrollManager({ lenisRef }: { lenisRef: RefObject<Lenis | null> }) {
    const { pathname } = useLocation();
    const page = pagePath(pathname);
    useEffect(() => {
        if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);
    }, [page, lenisRef]);
    return null;
}

function AnimatedRoutes() {
    const location = useLocation();
    return (
        <AnimatePresence mode="wait" initial={false}>
            <Routes location={location} key={pagePath(location.pathname)}>
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<Services />} />
                <Route path="/solutions/:slug?" element={<Solutions />} />
                <Route path="/work" element={<Work />} />
                <Route path="/case-studies" element={<Navigate to="/work" replace />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </AnimatePresence>
    );
}

function Shell() {
    const lenisRef = useRef<Lenis | null>(null);
    const reduced = useMotionPreference();

    useEffect(() => {
        if (reduced) return;
        const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
        lenisRef.current = lenis;
        let rafId: number;
        const loop = (time: number) => {
            lenis.raf(time);
            rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [reduced]);

    return (
        <div className="grain flex min-h-screen flex-col">
            <ScrollManager lenisRef={lenisRef} />
            <Navbar />
            <div className="flex-1">
                <Suspense fallback={null}>
                    <AnimatedRoutes />
                </Suspense>
            </div>
            <Footer />
            <FloatingWhatsApp />
            <Suspense fallback={null}>
                <PublicToaster position="bottom-left" mobileOffset={{ bottom: "5.75rem" }} richColors />
            </Suspense>
        </div>
    );
}

export default function App() {
    return (
        <ErrorBoundary>
            <LanguageProvider>
                <MotionPreferences>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/admin/*" element={<Suspense fallback={<p className="p-6" role="status">Cargando…</p>}>
                                <AdminApp />
                            </Suspense>} />
                            <Route path="*" element={<Shell />} />
                        </Routes>
                    </BrowserRouter>
                </MotionPreferences>
            </LanguageProvider>
        </ErrorBoundary>
    );
}
