import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";
import { INQUIRY_LIMITS, inquirySchema } from "@aethelyn/shared";
import type { Inquiry } from "@aethelyn/shared";
import { CONTACT_PHONE, CONTACT_TEL, whatsappLink } from "@/config/contact";
import { useLang } from "@/context/LanguageContext";
import { InquiryRequestError, submitInquiry } from "./submitInquiry";

type ContactFields = Required<Inquiry>;

const emptyForm: ContactFields = {
    name: "", email: "", phone: "", company: "", service: "", budget: "", message: "",
};

const BUDGET_STATUSES = ["review", "defined", "discuss"] as const;

type InquiryField = keyof ContactFields;
type FieldErrors = Partial<Record<InquiryField, string>>;

export function ContactForm() {
    const { lang, t } = useLang();
    const c = t.contact;
    const f = c.form;
    const [values, setValues] = useState(emptyForm);
    const [invalidFields, setInvalidFields] = useState<InquiryField[]>([]);
    const [sending, setSending] = useState(false);

    const messages: FieldErrors = { name: f.required, email: f.invalidEmail, phone: f.invalidPhone, message: f.shortMessage };
    const errors: FieldErrors = {};
    for (const field of invalidFields) errors[field] = messages[field] ?? f.invalidInput;

    const set = (field: InquiryField) => (
        event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => {
        const { value } = event.currentTarget;
        setValues((previous) => ({ ...previous, [field]: value }));
        setInvalidFields((previous) => previous.filter((invalid) => invalid !== field));
    };

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (sending) return;

        const normalizedPhone = values.phone.trim().replace(/[\s().-]/g, "");
        const result = inquirySchema.safeParse({ ...values, phone: normalizedPhone || undefined });
        if (!result.success) {
            const fields = Object.keys(result.error.flatten().fieldErrors);
            setInvalidFields(fields.filter((field): field is InquiryField => Object.hasOwn(emptyForm, field)));
            return;
        }

        setSending(true);
        try {
            const receipt = await submitInquiry(result.data);
            toast.success(f.success, {
                description: receipt.confirmation_sent ? f.successDesc : f.successNoEmail,
            });
            setValues(emptyForm);
            setInvalidFields([]);
        } catch (error) {
            toast.error(error instanceof InquiryRequestError && error.status === 429 ? f.rateLimited : f.error);
        } finally {
            setSending(false);
        }
    }

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            aria-busy={sending}
            className="soft-card p-7 sm:p-9"
            data-testid="contact-form"
        >
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{c.formTitle}</h2>

            <div className="mt-7 space-y-5">
                <div>
                    <label htmlFor="cf-name" className="field-label">{f.name} *</label>
                    <input
                        id="cf-name"
                        required
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "cf-name-error" : undefined}
                        autoComplete="name"
                        maxLength={INQUIRY_LIMITS.name}
                        type="text"
                        value={values.name}
                        onChange={set("name")}
                        placeholder={f.namePh}
                        className="field-input"
                        data-testid="contact-form-name-input"
                    />
                    {errors.name && <p id="cf-name-error" className="field-error" role="alert" data-testid="contact-form-name-error">{errors.name}</p>}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="cf-email" className="field-label">{f.email} *</label>
                        <input
                            id="cf-email"
                            required
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? "cf-email-error" : undefined}
                            autoComplete="email"
                            maxLength={INQUIRY_LIMITS.email}
                            type="email"
                            value={values.email}
                            onChange={set("email")}
                            placeholder={f.emailPh}
                            className="field-input"
                            data-testid="contact-form-email-input"
                        />
                        {errors.email && <p id="cf-email-error" className="field-error" role="alert" data-testid="contact-form-email-error">{errors.email}</p>}
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="cf-phone" className="field-label">{f.phone}</label>
                        <input
                            id="cf-phone"
                            aria-invalid={Boolean(errors.phone)}
                            aria-describedby={errors.phone ? "cf-phone-error" : undefined}
                            autoComplete="tel"
                            maxLength={32}
                            type="tel"
                            value={values.phone}
                            onChange={set("phone")}
                            placeholder={f.phonePh}
                            className="field-input"
                        />
                        {errors.phone && <p id="cf-phone-error" className="field-error" role="alert">{errors.phone}</p>}
                    </div>
                    <div>
                        <label htmlFor="cf-company" className="field-label">{f.company}</label>
                        <input
                            id="cf-company"
                            aria-invalid={Boolean(errors.company)}
                            aria-describedby={errors.company ? "cf-company-error" : undefined}
                            autoComplete="organization"
                            maxLength={INQUIRY_LIMITS.company}
                            type="text"
                            value={values.company}
                            onChange={set("company")}
                            placeholder={f.companyPh}
                            className="field-input"
                            data-testid="contact-form-company-input"
                        />
                        {errors.company && <p id="cf-company-error" className="field-error" role="alert">{errors.company}</p>}
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="cf-service" className="field-label">{f.service}</label>
                        <select
                            id="cf-service"
                            aria-invalid={Boolean(errors.service)}
                            aria-describedby={errors.service ? "cf-service-error" : undefined}
                            value={values.service}
                            onChange={set("service")}
                            className="field-input appearance-none"
                            data-testid="contact-form-service-select"
                        >
                            <option value="">—</option>
                            {t.services.items.map(({ id, title }) => (
                                <option key={id} value={id}>{title}</option>
                            ))}
                        </select>
                        {errors.service && <p id="cf-service-error" className="field-error" role="alert">{errors.service}</p>}
                    </div>
                    <div>
                        <label htmlFor="cf-budget" className="field-label">{f.budget}</label>
                        <select
                            id="cf-budget"
                            aria-invalid={Boolean(errors.budget)}
                            aria-describedby={errors.budget ? "cf-budget-error" : undefined}
                            value={values.budget}
                            onChange={set("budget")}
                            className="field-input appearance-none"
                            data-testid="contact-form-budget-select"
                        >
                            <option value="">—</option>
                            {BUDGET_STATUSES.map((status) => (
                                <option key={status} value={status}>{f.budgetOptions[status]}</option>
                            ))}
                        </select>
                        {errors.budget && <p id="cf-budget-error" className="field-error" role="alert">{errors.budget}</p>}
                    </div>
                </div>

                <div>
                    <label htmlFor="cf-message" className="field-label">{f.message} *</label>
                    <textarea
                        id="cf-message"
                        required
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? "cf-message-error" : undefined}
                        maxLength={INQUIRY_LIMITS.message}
                        rows={5}
                        value={values.message}
                        onChange={set("message")}
                        placeholder={f.messagePh}
                        className="field-input resize-y"
                        data-testid="contact-form-message-textarea"
                    />
                    {errors.message && <p id="cf-message-error" className="field-error" role="alert" data-testid="contact-form-message-error">{errors.message}</p>}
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
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
                <a href={CONTACT_TEL} className="font-medium text-cobalt hover:underline">{CONTACT_PHONE}</a>
                <a href={whatsappLink(lang)} className="font-medium text-cobalt hover:underline">{c.whatsappLabel}</a>
            </div>
        </form>
    );
}
