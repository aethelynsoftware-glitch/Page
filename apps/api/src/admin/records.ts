import type {
    AdminAuditEntry, AdminCaseStudy, AdminCaseStudyCreate, AdminCaseStudyPatch, AdminInquiry,
    AdminInquiryFilters, AdminInquiryPatch, AdminStats,
} from "@aethelyn/shared";
import type { PoolClient } from "pg";

const inquiryColumns = "id, name, email, company, service, budget, message, status, priority, notes, phone, created_at, updated_at";
const caseColumns = "id, branch, title, sector, challenge, approach, features, is_published, display_order";
const filteredInquiries = `
    FROM inquiries
    WHERE ($1::text IS NULL OR strpos(lower(concat_ws(' ', name, email, company, service, phone, message)), lower($1)) > 0)
        AND ($2::text IS NULL OR status = $2)
        AND ($3::text IS NULL OR priority = $3)
`;

function filterParameters(filters: AdminInquiryFilters) {
    return [filters.q ?? null, filters.status ?? null, filters.priority ?? null];
}

export async function getStats(client: PoolClient) {
    const { rows } = await client.query<AdminStats>(`
        WITH totals AS (
            SELECT count(*)::int AS "totalInquiries", count(*) FILTER (WHERE status = 'new')::int AS "newInquiries"
            FROM inquiries
        ), services AS (
            SELECT service, count(*)::int AS count FROM inquiries GROUP BY service
        ), recent AS (
            SELECT id, name, service, status, created_at, updated_at FROM inquiries
            ORDER BY updated_at DESC, id LIMIT 10
        )
        SELECT totals.*, (SELECT count(*)::int FROM case_studies WHERE is_published) AS "publishedProjects",
            coalesce((SELECT jsonb_agg(services ORDER BY count DESC, service) FROM services), '[]') AS "byService",
            coalesce((SELECT jsonb_agg(recent ORDER BY updated_at DESC, id) FROM recent), '[]') AS "recentInquiries"
        FROM totals
    `);
    return rows[0];
}

export async function getInquiries(client: PoolClient, filters: AdminInquiryFilters, limit: number, offset: number) {
    const { rows } = await client.query<{ inquiries: AdminInquiry[]; total: number }>(`
        WITH matching AS (SELECT ${inquiryColumns} ${filteredInquiries}), page AS (
            SELECT * FROM matching ORDER BY created_at DESC, id LIMIT $4 OFFSET $5
        )
        SELECT (SELECT count(*)::int FROM matching) AS total,
            coalesce((SELECT jsonb_agg(page ORDER BY created_at DESC, id) FROM page), '[]') AS inquiries
    `, [...filterParameters(filters), limit, offset]);
    return rows[0];
}

export async function getInquiryExportRows(client: PoolClient, filters: AdminInquiryFilters, limit: number) {
    const { rows } = await client.query<{ inquiry: AdminInquiry }>(`
        SELECT to_jsonb(matching) AS inquiry FROM (
            SELECT ${inquiryColumns} ${filteredInquiries} ORDER BY created_at DESC, id LIMIT $4
        ) matching
    `, [...filterParameters(filters), limit]);
    return rows.map(({ inquiry }) => inquiry);
}

export async function patchInquiry(client: PoolClient, id: string, patch: AdminInquiryPatch) {
    const { rows } = await client.query<{ inquiry: AdminInquiry }>(`
        WITH updated AS (
            UPDATE inquiries SET status = coalesce($2, status), priority = coalesce($3, priority),
                notes = coalesce($4, notes), phone = CASE WHEN $5::boolean THEN $6::text ELSE phone END,
                updated_at = statement_timestamp()
            WHERE id = $1 RETURNING ${inquiryColumns}
        ) SELECT to_jsonb(updated) AS inquiry FROM updated
    `, [id, patch.status ?? null, patch.priority ?? null, patch.notes ?? null, patch.phone !== undefined, patch.phone ?? null]);
    return rows[0];
}

export async function deleteInquiry(client: PoolClient, id: string) {
    const result = await client.query("DELETE FROM inquiries WHERE id = $1", [id]);
    return result.rowCount === 1;
}

export async function getCaseStudies(client: PoolClient) {
    const { rows } = await client.query<AdminCaseStudy>(`SELECT ${caseColumns} FROM case_studies ORDER BY display_order, id`);
    return rows;
}

export async function createCaseStudy(client: PoolClient, study: AdminCaseStudyCreate) {
    const { rows } = await client.query<AdminCaseStudy>(`
        INSERT INTO case_studies (${caseColumns}) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (id) DO NOTHING RETURNING ${caseColumns}
    `, [study.id, study.branch, JSON.stringify(study.title), JSON.stringify(study.sector), JSON.stringify(study.challenge),
        JSON.stringify(study.approach), JSON.stringify(study.features), study.is_published ?? false, study.display_order ?? 0]);
    return rows[0];
}

function optionalJson(value: unknown) {
    return value === undefined ? null : JSON.stringify(value);
}

export async function patchCaseStudy(client: PoolClient, id: string, patch: AdminCaseStudyPatch) {
    const { rows } = await client.query<AdminCaseStudy>(`
        UPDATE case_studies SET branch = coalesce($2, branch), title = coalesce($3, title),
            sector = coalesce($4, sector), challenge = coalesce($5, challenge), approach = coalesce($6, approach),
            features = coalesce($7, features), is_published = coalesce($8, is_published),
            display_order = coalesce($9, display_order)
        WHERE id = $1 RETURNING ${caseColumns}
    `, [id, patch.branch ?? null, optionalJson(patch.title), optionalJson(patch.sector), optionalJson(patch.challenge),
        optionalJson(patch.approach), optionalJson(patch.features), patch.is_published ?? null, patch.display_order ?? null]);
    return rows[0];
}

export async function deleteCaseStudy(client: PoolClient, id: string) {
    const result = await client.query("DELETE FROM case_studies WHERE id = $1", [id]);
    return result.rowCount === 1;
}

export async function getAuditPage(client: PoolClient, limit: number, before: string | undefined) {
    const { rows } = await client.query<AdminAuditEntry>(`
        SELECT log.id::text AS id, log.admin_id, users.email AS admin_email, log.action, log.ip_hash,
            to_jsonb(log.created_at) AS created_at
        FROM admin_audit_logs log LEFT JOIN admin_users users ON users.id = log.admin_id
        WHERE ($1::bigint IS NULL OR log.id < $1)
        ORDER BY log.id DESC LIMIT $2
    `, [before ?? null, limit + 1]);
    const entries = rows.slice(0, limit);
    return { entries, nextBefore: rows.length > limit ? entries.at(-1)?.id ?? null : null };
}
