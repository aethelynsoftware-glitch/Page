import defaultTheme from "tailwindcss/defaultTheme.js";

/** @type {import('tailwindcss').Config} */
export default {
    content: { relative: true, files: ["./index.html", "./src/**/*.{ts,tsx}"] },
    theme: {
        extend: {
            colors: {
                ink: "#0f172a",
                paper: "#fbfbf9",
                line: "#e2e2dc",
                limestone: "#f4f4f0",
                cobalt: { DEFAULT: "#1d4ed8", dark: "#1e40af", bright: "#2563eb" },
            },
            fontFamily: {
                display: ["Outfit", ...defaultTheme.fontFamily.sans],
                sans: ["IBM Plex Sans", ...defaultTheme.fontFamily.sans],
                mono: ["JetBrains Mono", ...defaultTheme.fontFamily.mono],
            },
            keyframes: {
                "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
                "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
            },
            animation: {
                "accordion-down": "accordion-down 200ms ease-out",
                "accordion-up": "accordion-up 200ms ease-out",
            },
        },
    },
};
