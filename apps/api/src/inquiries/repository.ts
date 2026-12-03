import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import type { Inquiry } from "@aethelyn/shared";

export interface InquiryRepository {
    create(inquiry: Inquiry): Promise<string>;
}

export function postgresInquiries(pool: Pool): InquiryRepository {
    return {
        async create(inquiry) {
            const id = randomUUID();
            const { name, email, company, service, budget, message, phone } = inquiry;
            await pool.query(
                `INSERT INTO inquiries (id, name, email, company, service, budget, message, phone)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                [id, name, email, company || null, service || null, budget || null, message, phone ?? null],
            );
            return id;
        },
    };
}
