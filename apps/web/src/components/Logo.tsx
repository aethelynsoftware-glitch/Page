interface LogoProps {
    dark?: boolean;
}

export default function Logo({ dark = false }: LogoProps) {
    const wordmark = dark ? "wordmark-light.webp" : "wordmark-dark.webp";

    return (
        <img
            src={`/brand/${wordmark}`}
            alt="Aethelyn Software"
            width={1063}
            height={303}
            className="block h-auto w-32 sm:w-40"
            data-testid="brand-logo"
        />
    );
}
