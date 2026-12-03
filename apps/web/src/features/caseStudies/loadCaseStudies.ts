import { CASE_STUDIES_PATH, caseStudiesResponseSchema } from "@aethelyn/shared";

export async function loadCaseStudies(signal: AbortSignal) {
    const response = await fetch(CASE_STUDIES_PATH, { signal });
    if (!response.ok) throw new Error(`Portfolio API returned ${response.status}`);
    return caseStudiesResponseSchema.parse(await response.json()).cases;
}
