import { z } from "./validation.js";
import { internationalPhoneSchema } from "./admin.js";

export const INQUIRIES_PATH = "/api/inquiries";

export const INQUIRY_LIMITS = {
    name: 120,
    email: 254,
    company: 160,
    service: 120,
    budget: 80,
    message: 4000,
} as const;

const text = () => z.string().trim().refine(
    (value) => !value.includes("\0"),
    "Text contains a null character",
);

export const inquirySchema = z.strictObject({
    name: text().min(2).max(INQUIRY_LIMITS.name),
    email: text().max(INQUIRY_LIMITS.email).pipe(z.email()),
    company: text().max(INQUIRY_LIMITS.company).optional(),
    service: text().max(INQUIRY_LIMITS.service).optional(),
    budget: text().max(INQUIRY_LIMITS.budget).optional(),
    message: text().min(10).max(INQUIRY_LIMITS.message),
    phone: internationalPhoneSchema.optional(),
});

export const inquiryResponseSchema = z.object({
    id: z.uuid(),
    confirmation_sent: z.boolean(),
});

export type Inquiry = z.infer<typeof inquirySchema>;
export type InquiryResponse = z.infer<typeof inquiryResponseSchema>;

export { CASE_STUDIES_PATH, CASE_STUDY_BRANCHES, caseStudiesResponseSchema } from "./caseStudies.js";
export type { CaseStudy } from "./caseStudies.js";
export * from "./admin.js";
