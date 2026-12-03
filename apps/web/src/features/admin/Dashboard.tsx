import type { AdminStats } from "@aethelyn/shared";
import { Link } from "react-router-dom";
import { formatDate, PanelTitle, ResultState, sectionClass, secondaryClass, statusLabels, useAdminData } from "./ui";
import { translations } from "@/data/translations";

export function Dashboard() {
    const result = useAdminData<AdminStats>("/admin/stats");
    const data = result.data;
    const serviceLabel = (key: string | null) => translations.es.services.items.find(({ id }) => id === key)?.title ?? key ?? "Sin servicio";

    return (
        <>
            <PanelTitle>Resumen</PanelTitle>
            <ResultState pending={result.pending} error={result.error} retry={result.reload} />
            {data && (
                <div className="grid gap-5">
                    <dl className="grid gap-4 sm:grid-cols-3">
                        {[
                            ["Consultas totales", data.totalInquiries],
                            ["Nuevas sin atender", data.newInquiries],
                            ["Proyectos publicados", data.publishedProjects],
                        ].map(([name, number]) => (
                            <div key={name} className={sectionClass}>
                                <dt className="text-sm font-medium text-slate-600">{name}</dt>
                                <dd className="mt-2 text-4xl font-semibold tabular-nums text-cobalt">{number}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                        <section className={sectionClass}>
                            <h2 className="text-lg font-semibold">Consultas por servicio</h2>
                            {data.byService.length === 0 && <p className="mt-3 text-sm text-slate-600">Aún no hay consultas.</p>}
                            <ul className="mt-4 grid gap-4">
                                {data.byService.map(({ service, count }) => (
                                    <li key={service ?? ""}>
                                        <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                                            <span>{serviceLabel(service)}</span><span className="tabular-nums text-slate-600">{count}</span>
                                        </div>
                                        <progress className="h-2 w-full accent-cobalt" aria-label={serviceLabel(service)}
                                            value={count} max={Math.max(1, data.totalInquiries)} />
                                    </li>
                                ))}
                            </ul>
                        </section>
                        <section className={sectionClass}>
                            <h2 className="text-lg font-semibold">Actividad reciente</h2>
                            {data.recentInquiries.length === 0 && <p className="mt-3 text-sm text-slate-600">Aún no hay actividad.</p>}
                            <ul className="mt-2 divide-y divide-line">
                                {data.recentInquiries.map((inquiry) => (
                                    <li key={inquiry.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                                        <div className="min-w-0 break-words">
                                            <p className="font-medium">{inquiry.name}</p>
                                            <p className="text-slate-600">{serviceLabel(inquiry.service)} · {statusLabels[inquiry.status]}</p>
                                        </div>
                                        <time dateTime={inquiry.updated_at} className="text-slate-600">{formatDate(inquiry.updated_at)}</time>
                                    </li>
                                ))}
                            </ul>
                            <Link to="/admin/inquiries" className={`mt-3 ${secondaryClass}`}>Ver consultas</Link>
                        </section>
                    </div>
                </div>
            )}
        </>
    );
}
