import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

export function MaskedLines({ lines, as: Tag = "h1", className = "", lineClassName = "", delay = 0, animateOnView = false }) {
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

export function Reveal({ children, delay = 0, y = 26, className = "", once = true }) {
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

export function Page({ children, testid }) {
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

export function Parallax({ children, className = "", range = 50 }) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
    const y = useTransform(scrollYProgress, [0, 1], [-range / 2, range / 2]);
    return (
        <div ref={ref} className={className}>
            <motion.div style={{ y }} className="will-change-transform">
                {children}
            </motion.div>
        </div>
    );
}
