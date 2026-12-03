import { ContactForm } from "@/features/contact/ContactForm";
import { Mail, MessageCircle, Phone } from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { useLang } from "@/context/LanguageContext";
import { MaskedLines, Page, Reveal } from "@/components/motion";
import { Eyebrow, usePageMeta } from "@/components/bits";
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE, CONTACT_TEL, whatsappLink } from "@/config/contact";

function ChannelList() {
    const { lang, t } = useLang();
    const c = t.contact;
    const channels = [
        { id: "email", label: c.emailLabel, href: CONTACT_MAILTO, text: CONTACT_EMAIL, icon: Mail },
        { id: "phone", label: c.phoneLabel, href: CONTACT_TEL, text: CONTACT_PHONE, icon: Phone },
        { id: "whatsapp", label: "WhatsApp", href: whatsappLink(lang), text: c.whatsappLabel, icon: MessageCircle },
    ];

    return (
        <ul className="mt-6 space-y-4" data-testid="contact-channels">
            {channels.map(({ id, label, href, text, icon: Icon }) => (
                <li key={id} className="rounded-2xl border border-slate-200/90 bg-white p-5">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-600">{label}</p>
                    <a
                        href={href}
                        data-testid={`contact-channel-${id}-link`}
                        className="mt-1.5 inline-flex max-w-full items-center gap-2 text-base font-medium text-ink transition-colors hover:text-cobalt [overflow-wrap:anywhere]"
                    >
                        <Icon className="size-4 shrink-0 text-cobalt" aria-hidden="true" />
                        {text}
                    </a>
                </li>
            ))}
        </ul>
    );
}

export default function Contact() {
    const { t } = useLang();
    usePageMeta(t.meta.contact);
    const c = t.contact;

    return (
        <Page testid="contact-page">
            <section className="relative overflow-hidden" data-testid="contact-hero">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.07),transparent_55%)]"
                />
                <div className="relative mx-auto max-w-7xl px-5 pb-14 pt-12 sm:px-8 lg:px-10 lg:pb-20 lg:pt-16">
                    <Eyebrow>{c.eyebrow}</Eyebrow>
                    <MaskedLines
                        lines={c.titleLines}
                        delay={0.1}
                        className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl"
                    />
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">{c.lead}</p>
                </div>
            </section>

            <section className="border-t border-line" data-testid="contact-main-section">
                <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:px-10 lg:py-24">
                    <div>
                        <Reveal>
                            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{c.channelsTitle}</h2>
                            <ChannelList />
                            <p className="mt-5 text-sm leading-relaxed text-slate-600">{c.channelsNote}</p>
                        </Reveal>

                        <Reveal delay={0.1}>
                            <h2 className="mt-14 font-display text-2xl font-bold tracking-tight text-ink">{c.faqTitle}</h2>
                            <Accordion type="single" collapsible className="mt-6" data-testid="contact-faq">
                                {c.faqs.map((faq, i) => (
                                    <AccordionItem key={i} value={`faq-${i}`}>
                                        <AccordionTrigger data-testid={`faq-trigger-${i}`} className="text-left font-display text-base font-semibold text-ink">
                                            {faq.q}
                                        </AccordionTrigger>
                                        <AccordionContent className="text-sm leading-relaxed text-slate-600">
                                            {faq.a}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </Reveal>
                    </div>

                    <Reveal delay={0.05}>
                        <ContactForm />
                    </Reveal>
                </div>
            </section>
        </Page>
    );
}
