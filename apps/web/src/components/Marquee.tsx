export default function Marquee({ items }: { items: readonly string[] }) {
    const row = (hidden: boolean) => (
        <ul
            aria-hidden={hidden || undefined}
            className="flex shrink-0 items-center"
        >
            {items.map((item, i) => (
                <li
                    key={i}
                    className="flex items-center whitespace-nowrap font-mono text-xs font-medium uppercase tracking-[0.2em] text-slate-600"
                >
                    <span className="px-6">{item}</span>
                    <span className="text-cobalt" aria-hidden="true">◆</span>
                </li>
            ))}
        </ul>
    );
    return (
        <div
            className="marquee-hover overflow-hidden border-y border-line bg-limestone py-5"
            data-testid="editorial-marquee"
        >
            <div className="animate-marquee flex w-max">
                {row(false)}
                {row(true)}
            </div>
        </div>
    );
}
