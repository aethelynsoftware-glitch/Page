import { useRef } from "react";
import type { ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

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
    const motionProps = animateOnView
        ? { whileInView: { y: "0%" }, viewport: { once: true, amount: 0.4 } }
        : { animate: { y: "0%" } };
    return (
        <Tag className={className}>
            {lines.map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                    <motion.span
                        className={`block will-change-transform ${lineClassName}`}
                        initial={{ y: "112%" }}
                        {...motionProps}
                        transition={{ duration: 0.85, ease: EASE, delay: delay + i * 0.13 }}
                    >
                        {line}
                    </motion.span>
                </span>
            ))}
        </Tag>
    );
}

export function Reveal({ children, delay = 0, y = 26, className = "", once = true }: RevealProps) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once, amount: 0.15 }}
            transition={{ duration: 0.7, ease: EASE, delay }}
        >
            {children}
        </motion.div>
    );
}

export function Page({ children, testid }: { children: ReactNode; testid: string }) {
    return (
        <motion.main
            data-testid={testid}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
        >
            {children}
        </motion.main>
    );
}

export function Parallax({ children, className = "", range = 50 }: { children: ReactNode; className?: string; range?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
    const y = useTransform(scrollYProgress, [0, 1], [-range / 2, range / 2]);
    return (
        <div ref={ref} className={className}>
            <motion.div style={{ y: reduceMotion ? 0 : y }} className="will-change-transform">
                {children}
            </motion.div>
        </div>
    );
}
