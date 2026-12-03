// Curated project scenarios — ALL bracketed fields are clearly-marked placeholders.
// No real client names, results or credentials are claimed anywhere.
export const CASE_STUDIES = [
    {
        id: "kpi-telemetry-portal",
        category: "dashboards",
        image:
            "https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=srgb&fm=jpg&q=85&auto=format",
        client: "[Nombre del cliente]",
        title: {
            es: "Plataforma unificada de telemetría y operaciones",
            en: "Unified operations & KPI telemetry platform",
        },
        industry: {
            es: "Cadena de suministro y logística",
            en: "Supply chain & logistics",
        },
        timeframe: { es: "14 semanas", en: "14 weeks" },
        problem: {
            es: "Tres sistemas heredados aislados generaban desfases de inventario de 36 horas y reportes manuales en hojas de cálculo.",
            en: "Three siloed legacy systems caused 36-hour inventory reconciliation delays and manual spreadsheet overhead.",
        },
        solution: {
            es: "Desarrollo de un motor de eventos en tiempo real con dashboards ejecutivos personalizables y sincronización bi-direccional.",
            en: "Engineered real-time event pipeline with role-based KPI dashboards and bi-directional ERP syncing.",
        },
        metrics: [
            { value: "[+42%]", label: { es: "Eficiencia en despacho", en: "Dispatch speed improvement" } },
            { value: "[18 h/sem]", label: { es: "Ahorro por analista", en: "Saved per operations lead" } },
            { value: "[99.98%]", label: { es: "Disponibilidad verificada", en: "Uptime SLA achieved" } },
        ],
        tags: ["React", "FastAPI", "PostgreSQL", "Kafka"],
    },
    {
        id: "b2b-workflow-engine",
        category: "automation",
        image:
            "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?crop=entropy&cs=srgb&fm=jpg&q=85&auto=format",
        client: "[Nombre del cliente]",
        title: {
            es: "Motor de evaluación de crédito comercial B2B",
            en: "B2B merchant underwriting & workflow engine",
        },
        industry: {
            es: "Servicios financieros B2B",
            en: "B2B financial services",
        },
        timeframe: { es: "18 semanas", en: "18 weeks" },
        problem: {
            es: "Procesamiento manual de carpetas tributarias que demoraba hasta 8 días hábiles por solicitud.",
            en: "Manual PDF tax filing reviews delayed credit decisioning by up to 8 business days per applicant.",
        },
        solution: {
            es: "Automatización integral de ingesta OCR, validación antifraude y portal interactivo de autogestión para solicitantes.",
            en: "Automated OCR document ingestion, deterministic risk rules engine, and a self-service applicant portal.",
        },
        metrics: [
            { value: "[3.5x]", label: { es: "Volumen de aprobaciones", en: "Underwriting throughput" } },
            { value: "[-78%]", label: { es: "Tiempo de respuesta inicial", en: "Turnaround time reduction" } },
            { value: "[0]", label: { es: "Falsos positivos de cumplimiento", en: "Compliance false positives" } },
        ],
        tags: ["Python", "React", "AWS Lambda", "Document AI"],
    },
    {
        id: "field-service-mobile-app",
        category: "mobile",
        image:
            "https://images.unsplash.com/photo-1603201667141-5a2d4c673378?crop=entropy&cs=srgb&fm=jpg&q=85&auto=format",
        client: "[Nombre del cliente]",
        title: {
            es: "Ecosistema móvil offline-first para técnicos en terreno",
            en: "Offline-first mobile ecosystem for field engineers",
        },
        industry: {
            es: "Infraestructura y mantenimiento industrial",
            en: "Industrial infrastructure & energy",
        },
        timeframe: { es: "12 semanas", en: "12 weeks" },
        problem: {
            es: "Zonas remotas sin señal celular provocaban pérdida de partes de trabajo y doble facturación.",
            en: "Zero-connectivity field sites led to lost work orders and delayed invoicing.",
        },
        solution: {
            es: "Aplicación móvil con sincronización local SQLite, geolocalización auditada y firma digital presencial.",
            en: "Cross-platform mobile application with SQLite delta sync, audited geo-tracking and on-site digital signoff.",
        },
        metrics: [
            { value: "[100%]", label: { es: "Captura de datos en zonas aisladas", en: "Data retention in zero-signal areas" } },
            { value: "[<2 s]", label: { es: "Sincronización al reconectar", en: "Sync time on reconnect" } },
            { value: "[-65%]", label: { es: "Ciclo de facturación", en: "Invoice release cycle speedup" } },
        ],
        tags: ["React Native", "Expo", "SQLite", "Node.js"],
    },
];
