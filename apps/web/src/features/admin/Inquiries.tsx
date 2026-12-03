import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Download, MessageCircle, Search } from "lucide-react";
import { adminInquiryPatchSchema, internationalPhoneSchema, INQUIRY_PRIORITIES, INQUIRY_STATUSES } from "@aethelyn/shared";
import type { AdminInquiry, InquiryPriority, InquiryStatus } from "@aethelyn/shared";
import { translations } from "@/data/translations";
import { adminErrorMessage } from "./api";
import { useAdminSession } from "./session";
import {
    buttonClass, dangerClass, formatDate, inputClass, Notice, PanelTitle, priorityLabels, ResultState,
    secondaryClass, sectionClass, statusLabels, useAdminData,
} from "./ui";

const pageSize = 25;

interface Filters {
    q: string;
    status: "" | InquiryStatus;
    priority: "" | InquiryPriority;
}

const emptyFilters: Filters = { q: "", status: "", priority: "" };

function serviceLabel(key: string | null) {
    return translations.es.services.items.find(({ id }) => id === key)?.title ?? key;
}

function budgetLabel(key: string) {
    const options = translations.es.contact.form.budgetOptions;
    return Object.hasOwn(options, key) ? options[key as keyof typeof options] : key;
}

function followUpLink(inquiry: AdminInquiry) {
    const parsed = internationalPhoneSchema.safeParse(inquiry.phone);
    if (!parsed.success) return null;
    const service = serviceLabel(inquiry.service);
    const topic = service ? `tu consulta sobre ${service}` : "tu consulta";
    const message = `Hola, ${inquiry.name}. Te escribimos de Aethelyn Software para dar seguimiento a ${topic}. ¿Cuándo podemos conversar?`;
    return `https://wa.me/${parsed.data.slice(1)}?text=${encodeURIComponent(message)}`;
}

function InquiryEditor({ inquiry, onSave, onClose }: { inquiry: AdminInquiry; onSave: () => void; onClose: () => void }) {
    const { request } = useAdminSession();
    const [status, setStatus] = useState(inquiry.status);
    const [priority, setPriority] = useState(inquiry.priority);
    const [notes, setNotes] = useState(inquiry.notes);
    const [phone, setPhone] = useState(inquiry.phone ?? "");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const headingRef = useRef<HTMLHeadingElement>(null);
    useEffect(() => headingRef.current?.focus(), []);
    const path = `/admin/inquiries/${encodeURIComponent(inquiry.id)}` as const;
    const whatsApp = followUpLink(inquiry);

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;
        const result = adminInquiryPatchSchema.safeParse({ status, priority, notes, phone: phone.trim() || null });
        if (!result.success) {
            setError("Revisa los datos. Si indicas un teléfono, usa el código de país con el signo +, sin espacios.");
            return;
        }
        setPending(true);
        setError("");
        try {
            await request(path, { method: "PATCH", body: JSON.stringify(result.data) });
            onSave();
        } catch (error) {
            setError(adminErrorMessage(error));
        } finally {
            setPending(false);
        }
    }

    async function remove() {
        if (pending || !window.confirm(`¿Eliminar la consulta de ${inquiry.name}?`)) return;
        setPending(true);
        setError("");
        try {
            await request(path, { method: "DELETE" });
            onSave();
        } catch (error) {
            setError(adminErrorMessage(error));
        } finally {
            setPending(false);
        }
    }

    return (
        <section className={sectionClass} aria-labelledby="inquiry-detail-heading">
            <h2 id="inquiry-detail-heading" ref={headingRef} tabIndex={-1} className="break-words text-xl font-semibold">{inquiry.name}</h2>
            <p className="mt-1 break-all text-sm text-slate-600">{inquiry.email}</p>
            {(inquiry.company || inquiry.budget) && (
                <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                    {inquiry.company && <div><dt className="font-semibold">Empresa</dt><dd>{inquiry.company}</dd></div>}
                    {inquiry.budget && <div><dt className="font-semibold">Presupuesto</dt><dd>{budgetLabel(inquiry.budget)}</dd></div>}
                </dl>
            )}
            <p className="mt-4 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-sm">{inquiry.message}</p>
            {whatsApp && (
                <a href={whatsApp} target="_blank" rel="noopener noreferrer" className={`mt-4 ${secondaryClass}`}>
                    <MessageCircle aria-hidden="true" size={17} /> WhatsApp
                </a>
            )}
            <form className="mt-5 grid gap-4" onSubmit={(event) => void save(event)} aria-busy={pending}>
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="field-label">Estado
                        <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as InquiryStatus)}>
                            {INQUIRY_STATUSES.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
                        </select>
                    </label>
                    <label className="field-label">Prioridad
                        <select className={inputClass} value={priority} onChange={(event) => setPriority(event.target.value as InquiryPriority)}>
                            {INQUIRY_PRIORITIES.map((value) => <option key={value} value={value}>{priorityLabels[value]}</option>)}
                        </select>
                    </label>
                </div>
                <label className="field-label">Teléfono con código de país
                    <input className={inputClass} type="tel" placeholder="+591…" maxLength={16}
                        value={phone} onChange={(event) => setPhone(event.target.value)} />
                </label>
                <label className="field-label">Notas internas
                    <textarea className={inputClass} rows={4} maxLength={12_000} value={notes}
                        onChange={(event) => setNotes(event.target.value)} />
                </label>
                <Notice message={error} error />
                <div className="flex flex-wrap gap-2">
                    <button className={buttonClass} type="submit" disabled={pending}>Guardar consulta</button>
                    <button className={secondaryClass} type="button" onClick={onClose} disabled={pending}>Cerrar</button>
                    <button className={dangerClass} type="button" onClick={() => void remove()} disabled={pending}>Eliminar</button>
                </div>
            </form>
        </section>
    );
}

export function Inquiries() {
    const { request } = useAdminSession();
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState<Filters>(emptyFilters);
    const [offset, setOffset] = useState(0);
    const [editing, setEditing] = useState<AdminInquiry | null>(null);
    const [exporting, setExporting] = useState(false);
    const [exportError, setExportError] = useState("");
    const query = new URLSearchParams();
    if (filters.q) query.set("q", filters.q);
    if (filters.status) query.set("status", filters.status);
    if (filters.priority) query.set("priority", filters.priority);
    const listing = new URLSearchParams(query);
    listing.set("limit", String(pageSize));
    listing.set("offset", String(offset));
    const result = useAdminData<{ inquiries: AdminInquiry[]; total: number }>(`/admin/inquiries?${listing}`);
    const data = result.data;

    function applyFilters(updated: Partial<Filters>) {
        setFilters((current) => ({ ...current, ...updated }));
        setOffset(0);
        setEditing(null);
    }

    async function download() {
        setExportError("");
        setExporting(true);
        try {
            const response = await request(`/admin/inquiries/export.csv?${query}`);
            const url = URL.createObjectURL(await response.blob());
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = "consultas.csv";
            anchor.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
        } catch (error) {
            setExportError(adminErrorMessage(error));
        } finally {
            setExporting(false);
        }
    }

    return (
        <>
            <PanelTitle actions={
                <button className={secondaryClass} type="button" onClick={() => void download()} disabled={exporting}>
                    <Download aria-hidden="true" size={17} /> {exporting ? "Exportando…" : "Exportar CSV"}
                </button>
            }>Consultas</PanelTitle>
            <div className="mb-4"><Notice message={exportError} error /></div>
            <section className={sectionClass} aria-label="Filtros de consultas">
                <form className="grid items-end gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
                    onSubmit={(event) => { event.preventDefault(); applyFilters({ q: search.trim() }); }}>
                    <label className="field-label">Buscar consultas
                        <input type="search" className={inputClass} value={search} maxLength={200}
                            placeholder="Nombre, correo o mensaje" onChange={(event) => setSearch(event.target.value)} />
                    </label>
                    <label className="field-label">Estado
                        <select className={inputClass} value={filters.status}
                            onChange={(event) => applyFilters({ status: event.target.value as Filters["status"] })}>
                            <option value="">Todos</option>
                            {INQUIRY_STATUSES.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
                        </select>
                    </label>
                    <label className="field-label">Prioridad
                        <select className={inputClass} value={filters.priority}
                            onChange={(event) => applyFilters({ priority: event.target.value as Filters["priority"] })}>
                            <option value="">Todas</option>
                            {INQUIRY_PRIORITIES.map((value) => <option key={value} value={value}>{priorityLabels[value]}</option>)}
                        </select>
                    </label>
                    <button className={secondaryClass} type="submit"><Search aria-hidden="true" size={17} /> Buscar</button>
                </form>
            </section>
            <div className="mt-5 grid gap-5">
                {editing && <InquiryEditor key={editing.id} inquiry={editing} onClose={() => setEditing(null)} onSave={() => {
                    setEditing(null);
                    result.reload();
                }} />}
                <section className={sectionClass} aria-label="Lista de consultas" aria-busy={result.pending}>
                    <ResultState pending={result.pending} error={result.error} retry={result.reload} />
                    {data && !result.pending && (
                        <>
                            {data.inquiries.length === 0 ? <p className="text-sm text-slate-600">No hay consultas para estos filtros.</p> : (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[39rem] text-left text-sm">
                                        <thead className="bg-slate-50 text-slate-700">
                                            <tr>
                                                <th scope="col" className="p-3">Contacto</th>
                                                <th scope="col" className="p-3">Servicio</th>
                                                <th scope="col" className="p-3">Estado</th>
                                                <th scope="col" className="p-3">Prioridad</th>
                                                <th scope="col" className="p-3">Fecha</th>
                                                <th scope="col" className="p-3"><span className="sr-only">Acciones</span></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-line">
                                            {data.inquiries.map((row) => {
                                                const whatsApp = followUpLink(row);
                                                return (
                                                    <tr key={row.id}>
                                                        <th scope="row" className="max-w-56 break-words p-3 font-medium">
                                                            {row.name}<span className="block break-all text-xs font-normal text-slate-600">{row.email}</span>
                                                        </th>
                                                        <td className="p-3">{serviceLabel(row.service) ?? "—"}</td>
                                                        <td className="p-3">{statusLabels[row.status]}</td>
                                                        <td className="p-3">{priorityLabels[row.priority]}</td>
                                                        <td className="p-3"><time dateTime={row.created_at}>{formatDate(row.created_at)}</time></td>
                                                        <td className="p-3">
                                                            <div className="flex flex-wrap gap-2">
                                                                <button type="button" className={secondaryClass} aria-label={`Editar consulta de ${row.name}`}
                                                                    onClick={() => setEditing(row)}>Editar</button>
                                                                {whatsApp && (
                                                                    <a href={whatsApp} target="_blank" rel="noopener noreferrer"
                                                                        className={secondaryClass} aria-label={`WhatsApp a ${row.name}`}>
                                                                        <MessageCircle aria-hidden="true" size={17} />
                                                                    </a>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                            {(data.total > pageSize || offset > 0) && (
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-sm text-slate-600">{data.total} consultas</span>
                                    <div className="flex gap-2">
                                        <button type="button" className={secondaryClass} disabled={offset === 0}
                                            onClick={() => setOffset((value) => Math.max(0, value - pageSize))}>Anterior</button>
                                        <button type="button" className={secondaryClass} disabled={offset + pageSize >= data.total}
                                            onClick={() => setOffset((value) => value + pageSize)}>Siguiente</button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>
        </>
    );
}
