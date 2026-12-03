import React, { useEffect, useRef } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import "@/App.css";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Toaster } from "@/components/ui/sonner";
import Home from "@/pages/Home";
import Services from "@/pages/Services";
import Work from "@/pages/Work";
import About from "@/pages/About";
import Contact from "@/pages/Contact";

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }
    static getDerivedStateFromError(error) {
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

function ScrollManager({ lenisRef }) {
    const { pathname } = useLocation();
    useEffect(() => {
        if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);
    }, [pathname, lenisRef]);
    return null;
}

function AnimatedRoutes() {
    const location = useLocation();
    return (
        <AnimatePresence mode="wait" initial={false}>
            <Routes location={location} key={location.pathname}>
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<Services />} />
                <Route path="/work" element={<Work />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </AnimatePresence>
    );
}

function Shell() {
    const lenisRef = useRef(null);

    useEffect(() => {
        const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
        lenisRef.current = lenis;
        let rafId;
        const loop = (time) => {
            lenis.raf(time);
            rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    return (
        <div className="grain flex min-h-screen flex-col">
            <ScrollManager lenisRef={lenisRef} />
            <Navbar />
            <div className="flex-1">
                <AnimatedRoutes />
            </div>
            <Footer />
        </div>
    );
}

export default function App() {
    return (
        <ErrorBoundary>
            <LanguageProvider>
                <BrowserRouter>
                    <Shell />
                </BrowserRouter>
                <Toaster position="bottom-right" richColors />
            </LanguageProvider>
        </ErrorBoundary>
    );
}
