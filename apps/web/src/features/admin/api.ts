export interface AdminSession {
    admin: { id: string; email: string };
    csrfToken: string;
}

export class AdminApiError extends Error {
    constructor(readonly status: number, readonly code?: string) {
        super(code ?? "admin_request_failed");
    }
}

export function adminErrorMessage(error: unknown) {
    if (error instanceof AdminApiError) {
        if (error.code === "export_limit_exceeded") return "Filtra la lista a un máximo de 2.000 consultas para descargar el CSV.";
        if (error.code === "case_study_exists") return "Ya existe un proyecto con ese identificador.";
        if (error.code === "invalid_current_password") return "La contraseña actual no es correcta.";
        if (error.status === 400) return "Revisa el formato de los datos e inténtalo de nuevo.";
        if (error.status === 403) return "La solicitud fue rechazada. Vuelve a iniciar sesión si el problema continúa.";
        if (error.status === 404) return "El registro ya no está disponible.";
        if (error.status === 429) return "Demasiados intentos. Espera unos minutos para volver a intentarlo.";
        if (error.status === 401) return "La sesión ha terminado.";
    }
    return "No se pudo completar la operación. Vuelve a intentarlo.";
}

type ApiPath = `/admin/${string}` | `/auth/${string}`;

export function authFetch(path: ApiPath, init: RequestInit = {}, csrfToken?: string) {
    const headers = new Headers(init.headers);
    if (init.body) headers.set("Content-Type", "application/json");
    if (csrfToken) headers.set("X-CSRF-Token", csrfToken);
    return fetch(`/api${path}`, { ...init, headers, credentials: "include", cache: "no-store" });
}

export async function apiError(response: Response) {
    const data: unknown = await response.json().catch(() => null);
    const code = data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : undefined;
    return new AdminApiError(response.status, code);
}

// All cookie rotation and replacement use the same origin-wide lock.
export async function withSessionLock<T>(action: () => Promise<T>): Promise<T> {
    return navigator.locks
        ? await navigator.locks.request("aethelyn-admin-session", action)
        : action();
}

let recovery: Promise<AdminSession | null> | undefined;

export function recoverSession(csrfToken?: string) {
    recovery ??= withSessionLock(async () => {
        const current = await authFetch("/auth/me", {}, csrfToken);
        if (current.ok) return current.json() as Promise<AdminSession>;
        if (current.status !== 401) throw await apiError(current);
        const { csrfToken: refreshCsrf } = await current.json() as { csrfToken?: string };
        // Rotation needs a cross-tab lock; browsers without Web Locks can sign in again.
        if (!refreshCsrf || !navigator.locks) return null;
        const refreshed = await authFetch("/auth/refresh", { method: "POST" }, refreshCsrf);
        if (refreshed.status === 401) return null;
        if (!refreshed.ok) throw await apiError(refreshed);
        return refreshed.json() as Promise<AdminSession>;
    }).finally(() => { recovery = undefined; });
    return recovery;
}

export type AdminRequest = (path: `/admin/${string}`, init?: RequestInit) => Promise<Response>;
