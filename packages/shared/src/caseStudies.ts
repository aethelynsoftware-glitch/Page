import { z } from "./validation.js";

export const CASE_STUDIES_PATH = "/api/case-studies";
export const CASE_STUDY_BRANCHES = ["presencia", "negocio", "custom"] as const;

const localizedText = z.object({
    es: z.string().min(1),
    en: z.string().min(1),
});

export const caseStudySchema = z.object({
    id: z.string().min(1),
    branch: z.enum(CASE_STUDY_BRANCHES),
    title: localizedText,
    sector: localizedText,
    challenge: localizedText,
    approach: localizedText,
    features: z.array(localizedText).min(1),
});

export const caseStudiesResponseSchema = z.object({
    cases: z.array(caseStudySchema),
});

export type CaseStudy = z.infer<typeof caseStudySchema>;
