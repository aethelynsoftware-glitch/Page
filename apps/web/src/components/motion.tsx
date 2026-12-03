import { createContext, useContext, useRef, useSyncExternalStore } from "react";
import type { PointerEvent, ReactNode } from "react";
import { MotionConfig, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";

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

function usePointerVector() {
    const reduced = useMotionPreference();
    const targetX = useMotionValue(0);
    const targetY = useMotionValue(0);
    const x = useSpring(targetX, { stiffness: 150, damping: 25 });
    const y = useSpring(targetY, { stiffness: 150, damping: 25 });

    function follow(event: PointerEvent<HTMLElement>) {
        if (reduced || event.pointerType !== "mouse" || !window.matchMedia("(any-pointer: fine) and (any-hover: hover)").matches) {
            return;
        }
        const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
        const normalize = (value: number, size: number) => Math.max(-1, Math.min(1, value / size * 2 - 1));
        targetX.set(normalize(event.clientX - left, width));
        targetY.set(normalize(event.clientY - top, height));
    }

    function reset() {
        targetX.set(0);
        targetY.set(0);
    }

    return { x, y, reduced, follow, reset };
}

export function Atmosphere({ children, testid }: { children: ReactNode; testid: string }) {
    const ref = useRef<HTMLElement>(null);
    const visible = useInView(ref);
    const { x, y, reduced, follow, reset } = usePointerVector();
    const spotlightX = useTransform(x, [-1, 1], [-105, 105]);
    const spotlightY = useTransform(y, [-1, 1], [-68, 68]);

    return (
        <section
            ref={ref}
            className="showcase-atmosphere"
            data-testid={testid}
            onPointerMove={follow}
            onPointerLeave={reset}
            onPointerCancel={reset}
        >
            <div aria-hidden="true" className="showcase-grid" />
            <div aria-hidden="true" className="showcase-mesh" data-moving={visible && !reduced} />
            <motion.div
                aria-hidden="true"
                className="showcase-spotlight"
                style={{ x: reduced ? 0 : spotlightX, y: reduced ? 0 : spotlightY }}
            />
            {children}
        </section>
    );
}

export function TiltSurface({ children, className }: { children: ReactNode; className?: string }) {
    const { x, y, reduced, follow, reset } = usePointerVector();
    const rotateX = useTransform(y, [-1, 1], [2.5, -2.5]);
    const rotateY = useTransform(x, [-1, 1], [-2.5, 2.5]);
    const lift = useTransform([x, y], ([horizontal, vertical]: number[]) => -Math.min(Math.hypot(horizontal ?? 0, vertical ?? 0), 1) * 3);

    return (
        <div
            className="showcase-tilt"
            onPointerMove={follow}
            onPointerLeave={reset}
            onPointerCancel={reset}
        >
            <motion.div
                className={className}
                style={reduced ? undefined : { rotateX, rotateY, y: lift }}
            >
                {children}
            </motion.div>
        </div>
    );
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
