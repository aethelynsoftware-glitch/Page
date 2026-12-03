import { useState } from "react";
import type { FormEvent } from "react";
import type { AdminAuditEntry } from "@aethelyn/shared";
import { adminErrorMessage } from "./api";
import { useAdminSession } from "./session";
import { buttonClass, dangerClass, formatDate, inputClass, Notice, PanelTitle, ResultState, secondaryClass, sectionClass, useAdminData } from "./ui";

const actions: Partial<Record<string, string>> = {
    "auth.login_succeeded": "Inicio de sesión",
    "auth.login_failed": "Inicio de sesión rechazado",
    "auth.login_rate_limited": "Límite de intentos por IP",
    "auth.login_account_locked": "Cuenta temporalmente bloqueada",
    "auth.refresh_rotated": "Sesión renovada",
    "auth.refresh_reuse": "Reutilización de credencial de sesión",
    "auth.logout": "Cierre de sesión",
    "admin.stats.read": "Lectura de métricas",
    "admin.inquiries.list": "Listado de consultas",
    "admin.inquiries.update": "Actualización de consulta",
    "admin.inquiries.delete": "Eliminación de consulta",
    "admin.inquiries.export": "Exportación de consultas CSV",
    "admin.case_studies.list": "Listado de portafolio",
    "admin.case_studies.create": "Creación de proyecto",
    "admin.case_studies.update": "Actualización de proyecto",
    "admin.case_studies.delete": "Eliminación de proyecto",
    "admin.audit_logs.read": "Lectura de auditoría",
    "admin.password.change": "Cambio de contraseña",
    "admin.password.rejected": "Cambio de contraseña rechazado",
    "admin.password.rate_limited": "Límite de intentos de cambio de contraseña",
    "admin.sessions.revoke_all": "Revocación global de sesiones",
};

function AuditLog() {
    const [history, setHistory] = useState<string[]>([]);
    const cursor = history.at(-1);
    const query = cursor ? `?before=${encodeURIComponent(cursor)}` : "";
    const result = useAdminData<{ entries: AdminAuditEntry[]; nextBefore: string | null }>(`/admin/audit-logs${query}`);
    const entries = result.data?.entries ?? [];
    const next = result.data?.nextBefore;

    return (
        <section className={sectionClass} aria-labelledby="audit-heading" aria-busy={result.pending}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 id="audit-heading" className="text-xl font-semibold">Registro de auditoría</h2>
                <button type="button" className={secondaryClass} onClick={result.reload} disabled={result.pending}>Actualizar</button>
            </div>
            <ResultState pending={result.pending} error={result.error} retry={result.reload} />
            {result.data && !result.pending && (
                <>
                    {entries.length ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[38rem] text-left text-sm">
                                <thead className="bg-slate-50 text-slate-700">
                                    <tr>
                                        <th scope="col" className="p-3">Fecha</th>
                                        <th scope="col" className="p-3">Acción</th>
                                        <th scope="col" className="p-3">Administrador</th>
                                        <th scope="col" className="p-3">Hash de IP</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {entries.map((entry) => (
                                        <tr key={entry.id}>
                                            <td className="p-3"><time dateTime={entry.created_at}>{formatDate(entry.created_at)}</time></td>
                                            <td className="p-3">{Object.hasOwn(actions, entry.action) ? actions[entry.action] : entry.action}</td>
                                            <td className="break-all p-3">{entry.admin_email ?? "—"}</td>
                                            <td className="break-all p-3 font-mono text-xs">{entry.ip_hash}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <p className="text-sm text-slate-600">No hay eventos para mostrar.</p>}
                    {(history.length > 0 || next) && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            <button type="button" className={secondaryClass} disabled={!history.length}
                                onClick={() => setHistory((current) => current.slice(0, -1))}>Anterior</button>
                            <button type="button" className={secondaryClass} disabled={!next}
                                onClick={() => { if (next) setHistory((current) => [...current, next]); }}>Siguiente</button>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}

export function Security() {
    const { request, finishSession } = useAdminSession();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    async function changePassword(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;
        if (newPassword !== confirmation || newPassword === currentPassword ||
            [...newPassword].length < 12 || new TextEncoder().encode(newPassword).length > 72) {
            setError("Usa una contraseña nueva de al menos 12 caracteres y hasta 72 bytes, y comprueba que la confirmación coincida.");
            return;
        }
        setPending(true);
        setError("");
        try {
            await request("/admin/password", { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) });
            finishSession();
        } catch (error) {
            setError(adminErrorMessage(error));
        } finally {
            setPending(false);
        }
    }

    async function revokeAll() {
        if (pending || !window.confirm("¿Cerrar todas las sesiones administrativas, incluida esta?")) return;
        setPending(true);
        setError("");
        try {
            await request("/admin/sessions", { method: "DELETE" });
            finishSession();
        } catch (error) {
            setError(adminErrorMessage(error));
        } finally {
            setPending(false);
        }
    }

    return (
        <>
            <PanelTitle>Seguridad</PanelTitle>
            <div className="grid gap-5">
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <section className={sectionClass} aria-labelledby="password-heading">
                        <h2 id="password-heading" className="text-xl font-semibold">Cambiar contraseña</h2>
                        <p className="mt-1 text-sm text-slate-600">El cambio cierra las sesiones de tu cuenta.</p>
                        <form className="mt-4 grid gap-4" onSubmit={(event) => void changePassword(event)} aria-busy={pending}>
                            <label className="field-label">Contraseña actual
                                <input className={inputClass} type="password" autoComplete="current-password" required maxLength={72}
                                    value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
                            </label>
                            <label className="field-label">Nueva contraseña
                                <input className={inputClass} type="password" autoComplete="new-password" required minLength={12} maxLength={72}
                                    value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
                            </label>
                            <label className="field-label">Confirmar contraseña
                                <input className={inputClass} type="password" autoComplete="new-password" required minLength={12} maxLength={72}
                                    value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
                            </label>
                            <button className={`justify-self-start ${buttonClass}`} type="submit" disabled={pending}>Actualizar contraseña</button>
                        </form>
                    </section>
                    <section className={sectionClass} aria-labelledby="sessions-heading">
                        <h2 id="sessions-heading" className="text-xl font-semibold">Sesiones activas</h2>
                        <p className="mt-1 text-sm text-slate-600">Revoca el acceso de todas las cuentas administrativas.</p>
                        <button type="button" className={`mt-3 ${dangerClass}`} disabled={pending}
                            onClick={() => void revokeAll()}>Cerrar todas las sesiones</button>
                    </section>
                </div>
                <Notice message={error} error />
                <AuditLog />
            </div>
        </>
    );
}
