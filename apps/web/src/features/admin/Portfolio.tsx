import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Plus } from "lucide-react";
import { adminCaseStudyCreateSchema, adminCaseStudyPatchSchema, CASE_STUDY_BRANCHES } from "@aethelyn/shared";
import type { AdminCaseStudy, AdminCaseStudyCreate } from "@aethelyn/shared";
import { adminErrorMessage } from "./api";
import { useAdminSession } from "./session";
import { buttonClass, dangerClass, inputClass, Notice, PanelTitle, ResultState, secondaryClass, sectionClass, useAdminData } from "./ui";

const branches: Record<AdminCaseStudy["branch"], string> = {
    presencia: "Presencia digital", negocio: "Negocio digital", custom: "A medida",
};

type EditableStudy = Required<AdminCaseStudyCreate>;
type CountryText = { es: string; en: string };

function emptyStudy(order: number): EditableStudy {
    return {
        id: "", branch: "presencia", title: { es: "", en: "" }, sector: { es: "", en: "" },
        challenge: { es: "", en: "" }, approach: { es: "", en: "" },
        features: [{ es: "", en: "" }], is_published: false, display_order: order,
    };
}

function BilingualField({ label, value, onChange, multiline = false, maxLength }: {
    label: string;
    value: CountryText;
    onChange: (value: CountryText) => void;
    multiline?: boolean;
    maxLength: number;
}) {
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {(["es", "en"] as const).map((language) => (
                <label className="field-label" key={language}>
                    {label} ({language.toUpperCase()})
                    {multiline ? (
                        <textarea className={inputClass} required rows={3} maxLength={maxLength} value={value[language]}
                            onChange={(event) => onChange({ ...value, [language]: event.target.value })} />
                    ) : (
                        <input className={inputClass} required maxLength={maxLength} value={value[language]}
                            onChange={(event) => onChange({ ...value, [language]: event.target.value })} />
                    )}
                </label>
            ))}
        </div>
    );
}

function CaseEditor({ selected, nextOrder, onSave, onClose }: {
    selected?: AdminCaseStudy;
    nextOrder: number;
    onSave: () => void;
    onClose: () => void;
}) {
    const { request } = useAdminSession();
    const [values, setValues] = useState<EditableStudy>(() => selected ?? emptyStudy(nextOrder));
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const headingRef = useRef<HTMLHeadingElement>(null);
    useEffect(() => headingRef.current?.focus(), []);
    const set = <K extends keyof EditableStudy,>(key: K, value: EditableStudy[K]) => {
        setValues((current) => ({ ...current, [key]: value }));
    };

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;
        const { id: _id, ...fields } = values;
        const result = selected ? adminCaseStudyPatchSchema.safeParse(fields) : adminCaseStudyCreateSchema.safeParse(values);
        if (!result.success) {
            setError("Revisa el identificador, el orden y los campos requeridos en ambos idiomas.");
            return;
        }
        setPending(true);
        setError("");
        try {
            await request(selected ? `/admin/case-studies/${encodeURIComponent(selected.id)}` : "/admin/case-studies", {
                method: selected ? "PATCH" : "POST", body: JSON.stringify(result.data),
            });
            onSave();
        } catch (error) {
            setError(adminErrorMessage(error));
        } finally {
            setPending(false);
        }
    }

    return (
        <section className={sectionClass} aria-labelledby="project-form-heading">
            <h2 id="project-form-heading" ref={headingRef} tabIndex={-1} className="text-xl font-semibold">{selected ? "Editar proyecto" : "Crear proyecto"}</h2>
            <form className="mt-4 grid gap-5" onSubmit={(event) => void save(event)} aria-busy={pending}>
                <div className="grid gap-4 sm:grid-cols-3">
                    <label className="field-label">Identificador
                        <input required disabled={Boolean(selected)} className={inputClass} value={values.id}
                            pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="nombre-del-proyecto" maxLength={100}
                            onChange={(event) => set("id", event.target.value)} />
                    </label>
                    <label className="field-label">Categoría
                        <select className={inputClass} value={values.branch}
                            onChange={(event) => set("branch", event.target.value as EditableStudy["branch"])}>
                            {CASE_STUDY_BRANCHES.map((branch) => <option key={branch} value={branch}>{branches[branch]}</option>)}
                        </select>
                    </label>
                    <label className="field-label">Orden (menor primero)
                        <input required className={inputClass} type="number" min={0} max={2_147_483_647}
                            value={Number.isNaN(values.display_order) ? "" : values.display_order}
                            onChange={(event) => set("display_order", event.target.valueAsNumber)} />
                    </label>
                </div>
                <BilingualField label="Título" maxLength={180} value={values.title} onChange={(value) => set("title", value)} />
                <BilingualField label="Sector" maxLength={180} value={values.sector} onChange={(value) => set("sector", value)} />
                <BilingualField label="Desafío" maxLength={4_000} value={values.challenge}
                    onChange={(value) => set("challenge", value)} multiline />
                <BilingualField label="Solución" maxLength={4_000} value={values.approach}
                    onChange={(value) => set("approach", value)} multiline />

                <fieldset className="grid gap-3 rounded-xl border border-line p-4">
                    <legend className="px-2 font-semibold">Características</legend>
                    {values.features.map((feature, index) => (
                        <div key={index} className="grid items-end gap-2 md:grid-cols-[1fr_auto]">
                            <BilingualField label={`Característica ${index + 1}`} maxLength={500} value={feature}
                                onChange={(value) => set("features", values.features.map((item, i) => i === index ? value : item))} />
                            <button type="button" className={dangerClass} disabled={values.features.length === 1}
                                aria-label={`Quitar característica ${index + 1}`}
                                onClick={() => set("features", values.features.filter((_, i) => i !== index))}>Quitar</button>
                        </div>
                    ))}
                    <button type="button" className={`justify-self-start ${secondaryClass}`} disabled={values.features.length >= 20}
                        onClick={() => set("features", [...values.features, { es: "", en: "" }])}>Añadir característica</button>
                </fieldset>

                <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={values.is_published} onChange={(event) => set("is_published", event.target.checked)} />
                    Publicar en el portafolio
                </label>
                <Notice message={error} error />
                <div className="flex flex-wrap gap-2">
                    <button type="submit" className={buttonClass} disabled={pending}>Guardar proyecto</button>
                    <button type="button" className={secondaryClass} onClick={onClose} disabled={pending}>Cancelar</button>
                </div>
            </form>
        </section>
    );
}

export function Portfolio() {
    const { request } = useAdminSession();
    const result = useAdminData<{ cases: AdminCaseStudy[] }>("/admin/case-studies");
    const [selected, setSelected] = useState<AdminCaseStudy | "new" | null>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const cases = result.data?.cases ?? [];
    const nextOrder = Math.min(2_147_483_647, (cases.at(-1)?.display_order ?? 0) + 10);

    async function change(study: AdminCaseStudy, remove: boolean) {
        if (pending || (remove && !window.confirm(`¿Eliminar «${study.title.es}» del portafolio?`))) return;
        setPending(true);
        setError("");
        try {
            await request(`/admin/case-studies/${encodeURIComponent(study.id)}`, remove
                ? { method: "DELETE" }
                : { method: "PATCH", body: JSON.stringify({ is_published: !study.is_published }) });
            if (selected && selected !== "new" && selected.id === study.id) setSelected(null);
            result.reload();
        } catch (error) {
            setError(adminErrorMessage(error));
        } finally {
            setPending(false);
        }
    }

    return (
        <>
            <PanelTitle actions={
                <button type="button" className={buttonClass} onClick={() => setSelected("new")}>
                    <Plus aria-hidden="true" size={17} /> Nuevo proyecto
                </button>
            }>Portafolio</PanelTitle>
            <div className="grid gap-5">
                {selected && (
                    <CaseEditor key={selected === "new" ? "new" : selected.id}
                        selected={selected === "new" ? undefined : selected} nextOrder={nextOrder} onClose={() => setSelected(null)}
                        onSave={() => { setSelected(null); result.reload(); }} />
                )}
                <Notice message={error} error />
                <section className={sectionClass} aria-label="Proyectos del portafolio" aria-busy={result.pending}>
                    <ResultState pending={result.pending} error={result.error} retry={result.reload} />
                    {result.data && !result.pending && (cases.length ? (
                        <ul className="divide-y divide-line">
                            {cases.map((study) => (
                                <li key={study.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                                    <div className="min-w-0 max-w-full break-words">
                                        <h2 className="font-semibold">{study.title.es}</h2>
                                        <p className="mt-1 text-sm text-slate-600">
                                            {branches[study.branch]} · Orden {study.display_order} · {study.is_published ? "Publicado" : "Oculto"}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <button type="button" className={secondaryClass} disabled={pending}
                                            aria-label={`Editar ${study.title.es}`} onClick={() => setSelected(study)}>Editar</button>
                                        <button type="button" className={secondaryClass} disabled={pending}
                                            aria-label={`${study.is_published ? "Ocultar" : "Publicar"} ${study.title.es}`}
                                            onClick={() => void change(study, false)}>{study.is_published ? "Ocultar" : "Publicar"}</button>
                                        <button type="button" className={dangerClass} disabled={pending}
                                            aria-label={`Eliminar ${study.title.es}`} onClick={() => void change(study, true)}>Eliminar</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="text-sm text-slate-600">Aún no hay proyectos.</p>)}
                </section>
            </div>
        </>
    );
}
