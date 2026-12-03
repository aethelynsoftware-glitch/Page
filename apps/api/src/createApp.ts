import { CASE_STUDIES_PATH, INQUIRIES_PATH, inquirySchema } from "@aethelyn/shared";
import type { InquiryResponse } from "@aethelyn/shared";
import express from "express";
import type { ErrorRequestHandler, Router } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import type { createAdminAuth } from "./admin/auth.js";
import type { CaseStudyRepository } from "./caseStudies/repository.js";
import type { InquiryRepository } from "./inquiries/repository.js";

interface AppDependencies {
    inquiries: InquiryRepository;
    caseStudies: CaseStudyRepository;
    checkReadiness(): Promise<void>;
    trustProxyHops?: number;
    corsOrigin?: string;
    adminAuth?: ReturnType<typeof createAdminAuth>;
    adminRouter?: Router;
}

const handleError: ErrorRequestHandler = (error: unknown, _request, response, next) => {
    if (response.headersSent) {
        next(error);
        return;
    }

    const type = error instanceof Error && "type" in error ? error.type : undefined;
    if (type === "entity.too.large") {
        response.status(413).json({ error: "payload_too_large" });
        return;
    }
    if (type === "entity.parse.failed" || type === "request.size.invalid") {
        response.status(400).json({ error: "invalid_json" });
        return;
    }
    if (type === "encoding.unsupported" || type === "charset.unsupported") {
        response.status(415).json({ error: "unsupported_media_type" });
        return;
    }

    console.error("API request failed", {
        name: error instanceof Error ? error.name : "UnknownError",
        code: error instanceof Error && "code" in error ? error.code : undefined,
    });
    response.status(500).json({ error: "internal_error" });
};

export function createApp({ inquiries, caseStudies, checkReadiness, trustProxyHops = 0, corsOrigin, adminAuth, adminRouter }: AppDependencies) {
    const app = express();
    app.disable("x-powered-by");
    app.set("trust proxy", trustProxyHops || false);
    app.use(helmet({ xFrameOptions: { action: "deny" } }));
    app.use("/api", (request, response, next) => {
        response.set("Cache-Control", "no-store");
        if (corsOrigin) {
            response.vary("Origin");
            if (request.get("Origin") === corsOrigin) {
                response.set("Access-Control-Allow-Origin", corsOrigin);
                if (request.method === "OPTIONS" && request.get("Access-Control-Request-Method")) {
                    response.set("Access-Control-Allow-Methods", "GET, HEAD, POST");
                    response.set("Access-Control-Allow-Headers", "Content-Type");
                    response.status(204).end();
                    return;
                }
            }
        }
        next();
    });

    if (adminAuth) app.use("/api/auth", adminAuth.router);
    if (adminRouter) app.use("/api/admin", adminRouter);

    app.get("/api/health", (_request, response) => {
        response.json({ status: "ok" });
    });
    app.get("/api/ready", async (_request, response) => {
        try {
            await checkReadiness();
            response.json({ status: "ok" });
        } catch {
            response.status(503).json({ status: "unavailable" });
        }
    });

    app.get(CASE_STUDIES_PATH, async (_request, response) => {
        response.json({ cases: await caseStudies.list() });
    });

    app.post(
        INQUIRIES_PATH,
        rateLimit({
            windowMs: 15 * 60_000,
            limit: 10,
            standardHeaders: "draft-8",
            legacyHeaders: false,
            message: { error: "rate_limited" },
        }),
        express.json({ limit: "32kb", inflate: false }),
        async (request, response) => {
            if (!request.is("application/json")) {
                response.status(415).json({ error: "unsupported_media_type" });
                return;
            }

            const result = inquirySchema.safeParse(request.body);
            if (!result.success) {
                response.status(400).json({ error: "invalid_inquiry" });
                return;
            }

            const id = await inquiries.create(result.data);
            const receipt: InquiryResponse = { id, confirmation_sent: false };
            response.status(201).json(receipt);
        },
    );

    app.use((_request, response) => {
        response.status(404).json({ error: "not_found" });
    });
    app.use(handleError);
    return app;
}
