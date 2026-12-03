import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { InquiryPriority, InquiryStatus } from "@aethelyn/shared";
import { adminErrorMessage } from "./api";
import { useAdminSession } from "./session";

export const statusLabels: Record<InquiryStatus, string> = {
    new: "Nuevo", contacted: "Contactado", quoting: "En Cotización", won: "Ganado", discarded: "Descartado",
};

export const priorityLabels: Record<InquiryPriority, string> = {
    low: "Baja", normal: "Normal", high: "Alta",
};

export const sectionClass = "min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6";
export const inputClass = "field-input min-w-0";
export const buttonClass = "btn-primary disabled:cursor-not-allowed disabled:opacity-60";
export const secondaryClass = "btn-secondary disabled:cursor-not-allowed disabled:opacity-60";
export const dangerClass = "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700 disabled:opacity-60";

const dateFormat = new Intl.DateTimeFormat("es-BO", { dateStyle: "medium", timeStyle: "short" });

export function formatDate(date: string) {
    return dateFormat.format(new Date(date));
}

export function Notice({ message, error = false }: { message: string; error?: boolean }) {
    if (!message) return null;
    return (
        <p role={error ? "alert" : "status"} className={error ? "rounded-lg bg-red-50 p-3 text-sm text-red-800" : "rounded-lg bg-blue-50 p-3 text-sm text-blue-900"}>
            {message}
        </p>
    );
}

export function PanelTitle({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
    return (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{children}</h1>
            {actions}
        </div>
    );
}

type View<T> = { data?: T; error?: string; pending: boolean };

export function useAdminData<T>(path: `/admin/${string}`) {
    const { request } = useAdminSession();
    const [attempt, setAttempt] = useState(0);
    const [view, setView] = useState<View<T>>({ pending: true });

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        setView((current) => ({ data: current.data, pending: true }));
        void request(path, { signal }).then((response) => response.json() as Promise<T>).then((data) => {
            if (!signal.aborted) setView({ data, pending: false });
        }, (error: unknown) => {
            if (!signal.aborted) setView({ pending: false, error: adminErrorMessage(error) });
        });
        return () => controller.abort();
    }, [path, request, attempt]);

    return { ...view, reload: () => setAttempt((current) => current + 1) };
}

export function ResultState({ pending, error, retry }: { pending: boolean; error?: string; retry: () => void }) {
    if (pending) return <p role="status" className="text-sm text-slate-600">Cargando…</p>;
    if (!error) return null;
    return (
        <div className="flex flex-wrap items-center gap-3">
            <Notice message={error} error />
            <button className={secondaryClass} onClick={retry}>Reintentar</button>
        </div>
    );
}
