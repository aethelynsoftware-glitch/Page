import { caseStudiesResponseSchema } from "@aethelyn/shared";
import type { CaseStudy } from "@aethelyn/shared";
import type { Pool } from "pg";

export interface CaseStudyRepository {
    list(): Promise<CaseStudy[]>;
}

export function postgresCaseStudies(pool: Pool): CaseStudyRepository {
    return {
        async list() {
            const { rows } = await pool.query(`
                SELECT id, branch, title, sector, challenge, approach, features
                FROM case_studies
                WHERE is_published = true
                ORDER BY display_order, id
            `);
            return caseStudiesResponseSchema.parse({ cases: rows }).cases;
        },
    };
}
