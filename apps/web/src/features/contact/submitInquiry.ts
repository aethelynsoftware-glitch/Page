import { INQUIRIES_PATH, inquiryResponseSchema } from "@aethelyn/shared";
import type { Inquiry } from "@aethelyn/shared";

export class InquiryRequestError extends Error {
    constructor(readonly status: number) {
        super(`Inquiry request failed (${status})`);
    }
}

export async function submitInquiry(inquiry: Inquiry) {
    const response = await fetch(INQUIRIES_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(inquiry),
        signal: AbortSignal.timeout(18_000),
    });

    if (!response.ok) throw new InquiryRequestError(response.status);
    return inquiryResponseSchema.parse(await response.json());
}
