import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AdminApiError, apiError, authFetch, recoverSession, withSessionLock } from "./api";
import type { AdminRequest, AdminSession } from "./api";

type SessionStatus = "loading" | "ready" | "failed";

interface SessionContext {
    session: AdminSession | null;
    status: SessionStatus;
    retry: () => void;
    login: (email: string, password: string, totpCode?: string) => Promise<void>;
    logout: () => Promise<void>;
    finishSession: () => void;
    request: AdminRequest;
}

const Context = createContext<SessionContext | null>(null);

export function AdminSessionProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<AdminSession | null>(null);
    const [status, setStatus] = useState<SessionStatus>("loading");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;
        void recoverSession().then((value) => {
            if (active) {
                setSession(value);
                setStatus("ready");
            }
        }, () => {
            if (active) setStatus("failed");
        });
        return () => { active = false; };
    }, [attempt]);

    const retry = () => {
        setStatus("loading");
        setAttempt((current) => current + 1);
    };

    const login = (email: string, password: string, totpCode?: string) => withSessionLock(async () => {
        const response = await authFetch("/auth/login", {
            method: "POST", body: JSON.stringify({ email, password, totpCode }),
        });
        if (!response.ok) throw await apiError(response);
        setSession(await response.json() as AdminSession);
    });

    const logout = () => withSessionLock(async () => {
        if (!session) return;
        const response = await authFetch("/auth/logout", { method: "POST" }, session.csrfToken);
        if (!response.ok && response.status !== 401) throw await apiError(response);
        setSession(null);
    });

    const request = useCallback<AdminRequest>(async (path, init = {}) => {
        if (!session) throw new AdminApiError(401);
        const response = await authFetch(path, init, session.csrfToken);
        if (response.status !== 401) {
            if (!response.ok) throw await apiError(response);
            return response;
        }

        if (init.signal?.aborted) throw new DOMException("Request aborted", "AbortError");
        const recovered = await recoverSession(session.csrfToken);
        setSession((current) => current?.csrfToken !== session.csrfToken || recovered?.csrfToken === current.csrfToken
            ? current : recovered);
        if (!recovered || recovered.csrfToken !== session.csrfToken) throw new AdminApiError(401);

        // The authentication guard rejects the first request before its handler runs.
        const retryResponse = await authFetch(path, init, recovered.csrfToken);
        if (retryResponse.status === 401) setSession((current) => current?.csrfToken === session.csrfToken ? null : current);
        if (!retryResponse.ok) throw await apiError(retryResponse);
        return retryResponse;
    }, [session]);

    return (
        <Context.Provider value={{ session, status, retry, login, logout, request, finishSession: () => setSession(null) }}>
            {children}
        </Context.Provider>
    );
}

export function useAdminSession() {
    const context = useContext(Context);
    if (!context) throw new Error("AdminSessionProvider is missing");
    return context;
}
