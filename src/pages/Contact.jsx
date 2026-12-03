import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Clock, Mail } from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { useLang } from "@/context/LanguageContext";
import { MaskedLines, Page, Reveal } from "@/components/motion";
import { Eyebrow, PlaceholderChip, usePageMeta } from "@/components/bits";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ChannelList() {
    const { t } = useLang();
    return (
        <ul className="mt-6 space-y-4" data-testid="contact-channels">
            {t.contact.channels.map((c) => (
                <li key={c.label} className="rounded-2xl border border-slate-200/90 bg-white p-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">{c.label}</p>
                    {c.href ? (
                        <a
                            href={c.href}
                            data-testid={`contact-channel-${c.label.toLowerCase()}-link`}
                            className="mt-1.5 inline-flex items-center gap-2 text-base font-medium text-ink transition-colors hover:text-cobalt"
                        >
                            {c.label.toLowerCase() === "correo" || c.label.toLowerCase() === "email" ? (
                                <Mail className="h-4 w-4 text-cobalt" aria-hidden="true" />
                            ) : null}
                            {c.value}
                        </a>
                    ) : (
                        <span className="mt-2 block">
                            <PlaceholderChip>{c.value}</PlaceholderChip>
                        </span>
                    )}
                </li>
            ))}
        </ul>
    );
}

export default function Contact() {
    const { lang, t } = useLang();
    usePageMeta(t.meta.contact, lang);
    const c = t.contact;
    const f = c.form;
    const empty = { name: "", email: "", company: "", service: "", budget: "", message: "" };
    const [values, setValues] = useState(empty);
    const [errors, setErrors] = useState({});
    const [sending, setSending] = useState(false);

    const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

    const validate = () => {
        const errs = {};
        if (values.name.trim().length < 2) errs.name = f.required;
        if (!EMAIL_RE.test(values.email)) errs.email = f.invalidEmail;
        if (values.message.trim().length < 10) errs.message = f.shortMessage;
        return errs;
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        setErrors(errs);
        if (Object.keys(errs).length > 0) return;
        setSending(true);
        try {
            const { data } = await axios.post(`${API}/inquiries`, values);
            if (data.confirmation_sent) {
                toast.success(f.success, { description: f.successDesc, dataTestId: "contact-success-toast" });
            } else {
                toast.success(f.success, { description: f.successNoEmail, dataTestId: "contact-success-toast" });
            }
            setValues(empty);
            setErrors({});
        } catch (err) {
            if (err?.response?.status === 429) toast.error(f.rateLimited);
            else toast.error(f.error);
        } finally {
            setSending(false);
        }
    };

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
                    <span
                        className="mt-7 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-cobalt"
                        data-testid="contact-sla-badge"
                    >
                        <Clock className="h-4 w-4" aria-hidden="true" />
                        {c.slaBadge}
                    </span>
                </div>
            </section>

            <section className="border-t border-line" data-testid="contact-main-section">
                <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:px-10 lg:py-24">
                    {/* LEFT — channels + FAQ */}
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

                    {/* RIGHT — form */}
                    <Reveal delay={0.05}>
                        <form
                            onSubmit={onSubmit}
                            noValidate
                            className="soft-card p-7 sm:p-9"
                            data-testid="contact-form"
                        >
                            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{c.formTitle}</h2>

                            <div className="mt-7 space-y-5">
                                <div>
                                    <label htmlFor="cf-name" className="field-label">{f.name} *</label>
                                    <input
                                        id="cf-name"
                                        type="text"
                                        value={values.name}
                                        onChange={set("name")}
                                        placeholder={f.namePh}
                                        className="field-input"
                                        data-testid="contact-form-name-input"
                                    />
                                    {errors.name && <p className="field-error" data-testid="contact-form-name-error">{errors.name}</p>}
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="cf-email" className="field-label">{f.email} *</label>
                                        <input
                                            id="cf-email"
                                            type="email"
                                            value={values.email}
                                            onChange={set("email")}
                                            placeholder={f.emailPh}
                                            className="field-input"
                                            data-testid="contact-form-email-input"
                                        />
                                        {errors.email && <p className="field-error" data-testid="contact-form-email-error">{errors.email}</p>}
                                    </div>
                                    <div>
                                        <label htmlFor="cf-company" className="field-label">{f.company}</label>
                                        <input
                                            id="cf-company"
                                            type="text"
                                            value={values.company}
                                            onChange={set("company")}
                                            placeholder={f.companyPh}
                                            className="field-input"
                                            data-testid="contact-form-company-input"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="cf-service" className="field-label">{f.service}</label>
                                        <select
                                            id="cf-service"
                                            value={values.service}
                                            onChange={set("service")}
                                            className="field-input appearance-none"
                                            data-testid="contact-form-service-select"
                                        >
                                            <option value="">—</option>
                                            {f.serviceOptions.map((o) => (
                                                <option key={o} value={o}>{o}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="cf-budget" className="field-label">{f.budget}</label>
                                        <select
                                            id="cf-budget"
                                            value={values.budget}
                                            onChange={set("budget")}
                                            className="field-input appearance-none"
                                            data-testid="contact-form-budget-select"
                                        >
                                            <option value="">—</option>
                                            {f.budgetOptions.map((o) => (
                                                <option key={o} value={o}>{o}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="cf-message" className="field-label">{f.message} *</label>
                                    <textarea
                                        id="cf-message"
                                        rows={5}
                                        value={values.message}
                                        onChange={set("message")}
                                        placeholder={f.messagePh}
                                        className="field-input resize-y"
                                        data-testid="contact-form-message-textarea"
                                    />
                                    {errors.message && <p className="field-error" data-testid="contact-form-message-error">{errors.message}</p>}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={sending}
                                data-testid="contact-form-submit-button"
                                className="btn-primary mt-8 w-full disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {sending ? f.sending : f.submit}
                            </button>
                        </form>
                    </Reveal>
                </div>
            </section>
        </Page>
    );
}
