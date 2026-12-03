import type { Language } from "@/context/LanguageContext";

export const SOLUTION_IDS = ["mobile", "web", "backend", "cloud", "data-ai", "automation", "consulting"] as const;
export type SolutionId = typeof SOLUTION_IDS[number];

interface Solution {
    title: string;
    summary: string;
    imageAlt: string;
    stack: readonly string[];
    deliverables: readonly string[];
    benefits: readonly string[];
    process: readonly string[];
}

export const servicePackageImageAlt = {
    es: {
        presencia: "Página de un negocio local adaptada a escritorio y móvil",
        negocio: "Catálogo de tienda en línea con fichas de productos y carrito",
        custom: "Sistema a medida con inventario y estados de pedidos",
    },
    en: {
        presencia: "Local business website shown on desktop and mobile",
        negocio: "Online store catalog with product listings and a shopping cart",
        custom: "Custom operations system showing inventory and order status",
    },
} as const;

export const packageSolutions = {
    presencia: "web",
    negocio: "web",
    custom: "backend",
} satisfies Record<keyof typeof servicePackageImageAlt.es, SolutionId>;

export function solutionPath(id: SolutionId) {
    return `/solutions/${id}`;
}

export function isSolutionId(value: string | undefined): value is SolutionId {
    return SOLUTION_IDS.some((id) => id === value);
}

const stacks = {
    mobile: ["Swift", "Kotlin", "React Native", "Expo", "SQLite"],
    web: ["React", "TypeScript", "Tailwind CSS", "Vite"],
    backend: ["Node.js", "Python", "FastAPI", "PostgreSQL", "MongoDB"],
    cloud: ["AWS", "Docker", "Kubernetes", "CI/CD"],
    "data-ai": ["PostgreSQL", "Kafka", "Document AI", "OpenAI API"],
    automation: ["Node.js", "Python", "REST APIs", "Webhooks"],
    consulting: ["C4", "OpenAPI", "CI/CD"],
} satisfies Record<SolutionId, readonly string[]>;

export const solutionsCatalog = {
    es: {
        mobile: {
            title: "Desarrollo móvil",
            summary: "Apps para iOS y Android, nativas cuando el caso lo exige o multiplataforma con una sola base de código. Diseñadas para clientes y equipos que trabajan en campo.",
            imageAlt: "Dos teléfonos con una app de trabajo en campo y sincronización de tareas",
            stack: stacks.mobile,
            deliverables: ["App para iOS y Android, según el alcance", "Almacenamiento local y sincronización cuando vuelve la señal", "Pruebas en dispositivos y acompañamiento para publicar en App Store y Google Play"],
            benefits: ["Registra tareas durante una visita, incluso sin conexión", "Facilita la adopción con flujos diseñados para pantallas pequeñas"],
            process: ["Validamos los recorridos con un prototipo en el dispositivo.", "Acordamos permisos, estados sin conexión y reglas de sincronización.", "Probamos en dispositivos objetivo y preparamos la distribución."],
        },
        web: {
            title: "Desarrollo web a medida",
            summary: "Aplicaciones web, tiendas, portales de clientes y paneles para equipos. Las interfaces se construyen alrededor de las tareas que más importan.",
            imageAlt: "Interfaz web de una aplicación con navegación, métricas y actividad reciente",
            stack: stacks.web,
            deliverables: ["Interfaz responsive y componentes reutilizables", "Integración con servicios y sistemas existentes", "Pruebas de flujos principales, accesibilidad y rendimiento"],
            benefits: ["Simplifica tareas de clientes y operadores", "Evoluciona el producto por módulos y con criterios de mantenimiento claros"],
            process: ["Priorizamos recorridos y prototipamos las interacciones críticas.", "Construimos módulos y conectamos las fuentes de datos.", "Verificamos los flujos en los dispositivos objetivo y documentamos la entrega."],
        },
        backend: {
            title: "Backend y sistemas empresariales",
            summary: "APIs y sistemas internos que reúnen las reglas y los datos de inventario, pedidos o atención para que los equipos trabajen sobre la misma información.",
            imageAlt: "Visualización de una API conectada a módulos operativos y a una base de datos",
            stack: stacks.backend,
            deliverables: ["API documentada y modelo de datos", "Roles, permisos y trazabilidad de operaciones", "Integración con ERP, CRM u otras herramientas cuando corresponda"],
            benefits: ["Comparte información consistente entre aplicaciones", "Facilita incorporar canales o integraciones conforme crece la operación"],
            process: ["Identificamos las reglas del negocio y las fuentes de datos.", "Definimos contratos, permisos y migraciones.", "Probamos integraciones y dejamos documentación operativa."],
        },
        cloud: {
            title: "Cloud y DevOps",
            summary: "Infraestructura y procesos de entrega para desplegar cambios de forma repetible, observar el servicio y recuperar versiones con un plan definido.",
            imageAlt: "Flujo de despliegue que conecta código, compilación y entornos en la nube",
            stack: stacks.cloud,
            deliverables: ["Entornos reproducibles y pipelines de despliegue", "Configuración de alertas y comprobaciones de salud", "Procedimientos de reversión y operación"],
            benefits: ["Reduce pasos manuales al publicar una versión", "Ayuda a detectar fallos y responder con una ruta de recuperación acordada"],
            process: ["Revisamos el entorno y los requisitos de operación.", "Automatizamos la construcción y el despliegue al entorno acordado.", "Verificamos alertas y ensayamos la reversión antes de la entrega."],
        },
        "data-ai": {
            title: "Datos e inteligencia artificial",
            summary: "Dashboards de KPIs e IA aplicada a tareas como entender documentos, clasificar solicitudes o consultar información con revisión humana.",
            imageAlt: "Dashboard de indicadores junto a una vista de documentos en revisión",
            stack: stacks["data-ai"],
            deliverables: ["Panel de métricas con fuentes y definiciones trazables", "Prototipo de IA con ejemplos de evaluación", "Controles de revisión para resultados inciertos"],
            benefits: ["Reúne indicadores relevantes por rol o área", "Prioriza el tiempo de revisión en registros que necesitan atención"],
            process: ["Acordamos indicadores, datos disponibles y criterios de calidad.", "Validamos un piloto con muestras representativas.", "Documentamos límites y acordamos el seguimiento con el equipo."],
        },
        automation: {
            title: "Automatización e integraciones",
            summary: "Flujos que conectan herramientas y ejecutan tareas repetitivas con validaciones, registro de operaciones y una ruta para las excepciones.",
            imageAlt: "Editor de flujos que conecta aplicaciones, validaciones y avisos",
            stack: stacks.automation,
            deliverables: ["Integraciones con sistemas y herramientas existentes", "Validaciones, avisos y recuperación de tareas fallidas", "Registro de operaciones y guía para resolver excepciones"],
            benefits: ["Reduce la captura repetida de los mismos datos", "Permite rastrear qué ocurrió cuando una tarea requiere atención"],
            process: ["Mapeamos la tarea manual y sus excepciones.", "Conectamos las herramientas y probamos reintentos controlados.", "Entregamos un flujo revisado con el equipo que lo operará."],
        },
        consulting: {
            title: "Consultoría técnica",
            summary: "Auditorías y diseño de arquitectura para decidir qué mejorar primero, cómo organizar la entrega y qué herramientas convienen al producto.",
            imageAlt: "Mesa de trabajo con un mapa de arquitectura y una hoja de ruta de producto",
            stack: stacks.consulting,
            deliverables: ["Diagnóstico de arquitectura y código", "Hoja de ruta priorizada con riesgos y dependencias", "Acompañamiento para decisiones de arquitectura y stack"],
            benefits: ["Identifica qué cambiar antes de invertir en desarrollo", "Alinea prioridades técnicas con los objetivos del negocio"],
            process: ["Entrevistamos al equipo y revisamos el sistema existente.", "Evaluamos alternativas y priorizamos hallazgos.", "Revisamos contigo un plan de trabajo accionable."],
        },
    },
    en: {
        mobile: {
            title: "Mobile development",
            summary: "Native or cross-platform apps for iOS and Android. We choose the approach around the needs of customers and teams working in the field.",
            imageAlt: "Two phones showing a field service app and task synchronization",
            stack: stacks.mobile,
            deliverables: ["iOS and Android app, according to scope", "Local storage and synchronization when connectivity returns", "Device testing and publishing support for the App Store and Google Play"],
            benefits: ["Record field tasks even without a connection", "Make adoption easier with flows built for small screens"],
            process: ["Validate key journeys with a prototype on the device.", "Agree on permissions, offline states, and sync rules.", "Test on target devices and prepare distribution."],
        },
        web: {
            title: "Custom web development",
            summary: "Web apps, online stores, customer portals, and team dashboards built around the tasks that matter most.",
            imageAlt: "Web application interface showing navigation, metrics, and recent activity",
            stack: stacks.web,
            deliverables: ["Responsive interface and reusable components", "Integration with existing services and systems", "Key workflow, accessibility, and performance testing"],
            benefits: ["Simplify tasks for customers and operators", "Extend the product in modules with clear maintenance practices"],
            process: ["Prioritize journeys and prototype critical interactions.", "Build modules and connect the data sources.", "Verify workflows on target devices and document the handover."],
        },
        backend: {
            title: "Backend and business systems",
            summary: "APIs and internal systems that centralize inventory, order, or support rules and data so teams can work from the same information.",
            imageAlt: "Diagram connecting an API to business modules and a database",
            stack: stacks.backend,
            deliverables: ["Documented API and data model", "Roles, permissions, and operation traceability", "ERP, CRM, or other tool integration where relevant"],
            benefits: ["Share consistent information across applications", "Make it easier to add channels or integrations as operations grow"],
            process: ["Identify the business rules and sources of data.", "Define contracts, permissions, and migrations.", "Test integrations and deliver operational documentation."],
        },
        cloud: {
            title: "Cloud and DevOps",
            summary: "Infrastructure and delivery workflows that make deployments repeatable, keep the service observable, and provide a clear recovery plan.",
            imageAlt: "Deployment workflow connecting code, builds, and cloud environments",
            stack: stacks.cloud,
            deliverables: ["Reproducible environments and deployment pipelines", "Alerting and health checks", "Rollback and operating procedures"],
            benefits: ["Reduce manual work when releasing changes", "Spot failures and respond with an agreed recovery process"],
            process: ["Review the environment and operational requirements.", "Automate builds and deployments to the agreed environment.", "Verify alerts and rehearse rollback before handover."],
        },
        "data-ai": {
            title: "Data and applied AI",
            summary: "KPI dashboards and AI for tasks such as understanding documents, classifying requests, or querying information with human review.",
            imageAlt: "Metrics dashboard beside a document review interface",
            stack: stacks["data-ai"],
            deliverables: ["Metrics dashboard with traceable sources and definitions", "AI prototype with evaluation examples", "Review controls for uncertain outputs"],
            benefits: ["Bring together the metrics that matter for each role or team", "Focus review time on records that need attention"],
            process: ["Agree on the metrics, available data, and quality criteria.", "Validate a pilot against representative samples.", "Document limits and agree on monitoring with the team."],
        },
        automation: {
            title: "Automation and integrations",
            summary: "Workflows that connect tools and handle repetitive tasks with validation, operation logs, and a path for exceptions.",
            imageAlt: "Workflow editor connecting software tools, validation steps, and alerts",
            stack: stacks.automation,
            deliverables: ["Integrations with existing systems and tools", "Validation, alerts, and recovery for failed tasks", "Operation log and guidance for handling exceptions"],
            benefits: ["Reduce the need to enter the same information repeatedly", "Trace what happened when a task needs attention"],
            process: ["Map the manual task and its exceptions.", "Connect the tools and test controlled retries.", "Hand over a workflow reviewed with the team that will run it."],
        },
        consulting: {
            title: "Technical consulting",
            summary: "Audits and architecture design to decide what to improve first, how to organize delivery, and which tools fit the product.",
            imageAlt: "Workspace displaying an architecture map and product roadmap",
            stack: stacks.consulting,
            deliverables: ["Architecture and code assessment", "Prioritized roadmap with risks and dependencies", "Guidance on architecture and stack choices"],
            benefits: ["Identify what to change before investing in development", "Align technical priorities with business goals"],
            process: ["Interview the team and review the existing system.", "Evaluate alternatives and prioritize findings.", "Review an actionable plan with you."],
        },
    },
} satisfies Record<Language, Record<SolutionId, Solution>>;
