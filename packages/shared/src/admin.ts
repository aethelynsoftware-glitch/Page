import { CASE_STUDY_BRANCHES } from "./caseStudies.js";
import type { CaseStudy } from "./caseStudies.js";
import { z } from "./validation.js";

export const INQUIRY_STATUSES = ["new", "contacted", "quoting", "won", "discarded"] as const;
export const INQUIRY_PRIORITIES = ["low", "normal", "high"] as const;

const text = (max: number) => z.string().trim().max(max).refine((value) => !value.includes("\0"));
const nonEmptyText = (max: number) => text(max).min(1);
const localized = (max: number) => z.strictObject({ es: nonEmptyText(max), en: nonEmptyText(max) });
const pageSize = z.string().regex(/^[1-9]\d{0,2}$/).transform(Number).pipe(z.number().int().max(100));
const pageOffset = z.string().regex(/^(0|[1-9]\d{0,6})$/).transform(Number).pipe(z.number().int().max(1_000_000));

export const internationalPhoneSchema = z.string().trim().regex(/^\+[1-9]\d{6,14}$/);
export const caseStudyIdSchema = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const adminInquiryFiltersSchema = z.strictObject({
    q: nonEmptyText(200).optional(),
    status: z.enum(INQUIRY_STATUSES).optional(),
    priority: z.enum(INQUIRY_PRIORITIES).optional(),
});

export const adminInquiryPageSchema = adminInquiryFiltersSchema.extend({
    limit: pageSize.default(25),
    offset: pageOffset.default(0),
});

export const adminInquiryPatchSchema = z.strictObject({
    status: z.enum(INQUIRY_STATUSES).optional(),
    priority: z.enum(INQUIRY_PRIORITIES).optional(),
    notes: text(12_000).optional(),
    phone: internationalPhoneSchema.nullable().optional(),
}).refine((value) => Object.keys(value).length > 0);

export const adminCaseStudyCreateSchema = z.strictObject({
    id: caseStudyIdSchema,
    branch: z.enum(CASE_STUDY_BRANCHES),
    title: localized(180),
    sector: localized(180),
    challenge: localized(4_000),
    approach: localized(4_000),
    features: z.array(localized(500)).min(1).max(20),
    is_published: z.boolean().optional(),
    display_order: z.number().int().min(0).max(2_147_483_647).optional(),
});

export const adminCaseStudyPatchSchema = adminCaseStudyCreateSchema.omit({ id: true })
    .partial().refine((value) => Object.keys(value).length > 0);

export const adminAuditPageSchema = z.strictObject({
    limit: pageSize.default(25),
    before: z.string().regex(/^[1-9]\d{0,18}$/).refine((value) => value.length < 19 || value <= "9223372036854775807").optional(),
});

export type InquiryStatus = typeof INQUIRY_STATUSES[number];
export type InquiryPriority = typeof INQUIRY_PRIORITIES[number];
export type AdminInquiryFilters = z.output<typeof adminInquiryFiltersSchema>;
export type AdminInquiryPatch = z.input<typeof adminInquiryPatchSchema>;
export type AdminCaseStudyCreate = z.input<typeof adminCaseStudyCreateSchema>;
export type AdminCaseStudyPatch = z.input<typeof adminCaseStudyPatchSchema>;

export interface AdminInquiry {
    id: string;
    name: string;
    email: string;
    company: string | null;
    service: string | null;
    budget: string | null;
    message: string;
    status: InquiryStatus;
    priority: InquiryPriority;
    notes: string;
    phone: string | null;
    created_at: string;
    updated_at: string;
}

export interface AdminStats {
    totalInquiries: number;
    newInquiries: number;
    publishedProjects: number;
    byService: { service: string | null; count: number }[];
    recentInquiries: Pick<AdminInquiry, "id" | "name" | "service" | "status" | "created_at" | "updated_at">[];
}

export interface AdminCaseStudy extends CaseStudy {
    is_published: boolean;
    display_order: number;
}

export interface AdminAuditEntry {
    id: string;
    admin_id: string | null;
    admin_email: string | null;
    action: string;
    ip_hash: string;
    created_at: string;
}
