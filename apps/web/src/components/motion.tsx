import { createContext, useContext, useRef, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { MotionConfig, motion, useScroll, useTransform } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const MotionPreference = createContext(true);

function subscribeToMotionPreference(onChange: () => void) {
    const query = window.matchMedia(REDUCED_MOTION);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
    return window.matchMedia(REDUCED_MOTION).matches;
}

export function MotionPreferences({ children }: { children: ReactNode }) {
    const reduced = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, () => true);
    return (
        <MotionPreference.Provider value={reduced}>
            <MotionConfig reducedMotion={reduced ? "always" : "never"}>{children}</MotionConfig>
        </MotionPreference.Provider>
    );
}

export function useMotionPreference() {
    return useContext(MotionPreference);
}

interface MaskedLinesProps {
    lines: readonly string[];
    as?: "h1" | "h2" | "h3";
    className?: string;
    lineClassName?: string;
    delay?: number;
    animateOnView?: boolean;
}

interface RevealProps {
    children: ReactNode;
    delay?: number;
    y?: number;
    className?: string;
    once?: boolean;
}

export function MaskedLines({ lines, as: Tag = "h1", className = "", lineClassName = "", delay = 0, animateOnView = false }: MaskedLinesProps) {
    const reduced = useMotionPreference();
    const motionProps = animateOnView && !reduced
        ? { whileInView: { y: "0%" }, viewport: { once: true, amount: 0.4 } }
        : { animate: { y: "0%" } };
    return (
        <Tag className={className}>
            {lines.map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                    <motion.span
                        className={`block ${lineClassName}`}
                        initial={reduced ? false : { y: "112%" }}
                        {...motionProps}
                        transition={reduced ? { duration: 0 } : { duration: 0.58, ease: EASE, delay: delay + i * 0.08 }}
                    >
                        {line}
                    </motion.span>
                </span>
            ))}
        </Tag>
    );
}

export function Reveal({ children, delay = 0, y = 16, className = "", once = true }: RevealProps) {
    const reduced = useMotionPreference();
    return (
        <motion.div
            className={className}
            initial={reduced ? false : { opacity: 0, y }}
            animate={reduced ? { opacity: 1, y: 0 } : undefined}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once, amount: 0.15 }}
            transition={reduced ? { duration: 0 } : { duration: 0.52, ease: EASE, delay }}
        >
            {children}
        </motion.div>
    );
}

const groupVariants = {
    visible: { transition: { staggerChildren: 0.075 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
    still: { opacity: 1, y: 0, transition: { duration: 0 } },
};

export function RevealGroup({ children, className }: { children: ReactNode; className?: string }) {
    const reduced = useMotionPreference();
    return (
        <motion.div
            className={className}
            initial={reduced ? false : "hidden"}
            animate={reduced ? "still" : undefined}
            whileInView={reduced ? undefined : "visible"}
            viewport={{ once: true, amount: 0.12 }}
            variants={groupVariants}
        >
            {children}
        </motion.div>
    );
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
    return <motion.div className={className} variants={itemVariants}>{children}</motion.div>;
}

export function Page({ children, testid }: { children: ReactNode; testid: string }) {
    const reduced = useMotionPreference();
    return (
        <motion.main
            data-testid={testid}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: reduced ? 0 : 0.22, ease: "easeOut" }}
        >
            {children}
        </motion.main>
    );
}

export function Parallax({ children, className = "", range = 50 }: { children: ReactNode; className?: string; range?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const reduceMotion = useMotionPreference();
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
    const y = useTransform(scrollYProgress, [0, 1], [-range / 2, range / 2]);
    return (
        <div ref={ref} className={className}>
            <motion.div style={{ y: reduceMotion ? 0 : y }}>
                {children}
            </motion.div>
        </div>
    );
}
