import type { Language } from "@/context/LanguageContext";

export const CONTACT_PHONE = "+591 77897724";
export const CONTACT_TEL = "tel:+59177897724";
export const CONTACT_EMAIL = "aethelynsoftware@gmail.com";
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}`;

const whatsappMessages: Record<Language, string> = {
    es: "Hola, Aethelyn Software. Me gustaría conversar sobre un proyecto para mi negocio.",
    en: "Hello, Aethelyn Software. I would like to discuss a project for my business.",
};

export function whatsappLink(language: Language, message = whatsappMessages[language]) {
    return `https://wa.me/59177897724?text=${encodeURIComponent(message)}`;
}
