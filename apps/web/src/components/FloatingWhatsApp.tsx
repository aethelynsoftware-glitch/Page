import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/contact";
import { useLang } from "@/context/LanguageContext";

export default function FloatingWhatsApp() {
    const { lang, t } = useLang();

    return (
        <a
            href={whatsappLink(lang)}
            title={t.contact.whatsappLabel}
            aria-label={t.contact.whatsappLabel}
            data-testid="floating-whatsapp-link"
            className="fixed bottom-5 right-5 z-40 inline-flex size-14 items-center justify-center rounded-full bg-emerald-800 text-white shadow-lg transition-colors hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 sm:bottom-7 sm:right-7"
        >
            <MessageCircle className="size-6" aria-hidden="true" />
        </a>
    );
}
