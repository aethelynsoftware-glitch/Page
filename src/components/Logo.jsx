export default function Logo({ dark = false, compact = false }) {
    return (
        <span className="inline-flex items-center gap-2.5" data-testid="brand-logo">
            <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 shrink-0" aria-hidden="true">
                <rect width="40" height="40" rx="8" fill="#0F172A" />
                <path d="M20 7L29 33H23.5L21.2 25.5H14.8L13 33H7.5L16.5 7H20ZM16 21H20L18.2 13.5L16 21Z" fill="#F8FAFC" />
                <circle cx="29" cy="11" r="3" fill="#2563EB" />
            </svg>
            {!compact && (
                <span className={`font-display text-lg font-bold tracking-tight ${dark ? "text-white" : "text-ink"}`}>
                    Aethelyn<span className={dark ? "text-blue-400" : "text-cobalt"}> Software</span>
                </span>
            )}
        </span>
    );
}
