import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { LayoutDashboard, LogOut, ShieldCheck, Users, PanelsTopLeft } from "lucide-react";
import { Link, Navigate, NavLink, Outlet, Route, Routes } from "react-router-dom";
import Logo from "@/components/Logo";
import { adminErrorMessage, AdminApiError } from "./api";
import { AdminSessionProvider, useAdminSession } from "./session";
import { Dashboard } from "./Dashboard";
import { Inquiries } from "./Inquiries";
import { Portfolio } from "./Portfolio";
import { Security } from "./Security";
import { buttonClass, inputClass, Notice, secondaryClass, sectionClass } from "./ui";

const links = [
    { to: "/admin", label: "Resumen", icon: LayoutDashboard },
    { to: "/admin/inquiries", label: "Consultas", icon: Users },
    { to: "/admin/case-studies", label: "Portafolio", icon: PanelsTopLeft },
    { to: "/admin/security", label: "Seguridad", icon: ShieldCheck },
];

function AdminLogin() {
    const { session, login } = useAdminSession();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [code, setCode] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    if (session) return <Navigate to="/admin" replace />;

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        try {
            await login(email, password, code || undefined);
        } catch (error) {
            setError(error instanceof AdminApiError && error.status === 401
                ? "Revisa el correo, la contraseña y el código de verificación si corresponde."
                : adminErrorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-10">
            <a href="/" aria-label="Inicio de Aethelyn Software" className="mb-8 self-start"><Logo /></a>
            <section className={sectionClass}>
                <h1 className="text-3xl font-semibold tracking-tight">Iniciar sesión</h1>
                <form onSubmit={(event) => void submit(event)} className="mt-6 grid gap-5" aria-busy={busy}>
                    <label className="field-label">Correo electrónico
                        <input type="email" name="email" autoComplete="username" required maxLength={254}
                            className={inputClass} value={email} onChange={(event) => setEmail(event.target.value)} />
                    </label>
                    <label className="field-label">Contraseña
                        <input type="password" name="password" autoComplete="current-password" required maxLength={72}
                            className={inputClass} value={password} onChange={(event) => setPassword(event.target.value)} />
                    </label>
                    <label className="field-label">Código de verificación (si está configurado)
                        <input name="totpCode" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}"
                            maxLength={6} className={inputClass} value={code}
                            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} />
                    </label>
                    <Notice message={error} error />
                    <button type="submit" className={buttonClass} disabled={busy}>Entrar</button>
                </form>
            </section>
        </main>
    );
}

function AdminAuthGuard() {
    const { session } = useAdminSession();
    return session ? <Outlet /> : <Navigate to="/admin/login" replace />;
}

function AdminLayout() {
    const { session, logout } = useAdminSession();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function signOut() {
        setBusy(true);
        setError("");
        try {
            await logout();
        } catch (error) {
            setError(adminErrorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
            <aside className="border-b border-line bg-white px-4 py-5 sm:px-6 lg:border-b-0 lg:border-r">
                <div className="flex flex-wrap items-center justify-between gap-3 lg:flex-col lg:items-start">
                    <Link to="/admin" className="block"><Logo /></Link>
                    <span className="max-w-full break-all text-xs text-slate-600">{session?.admin.email}</span>
                </div>
                <nav aria-label="Administración" className="my-4 flex flex-wrap gap-1 lg:mt-9 lg:flex-col">
                    {links.map(({ to, label, icon: Icon }) => (
                        <NavLink key={to} to={to} end={to === "/admin"}
                            className={({ isActive }) => `inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-cobalt ${isActive ? "bg-blue-50 text-cobalt" : "text-slate-700 hover:bg-slate-50"}`}>
                            <Icon aria-hidden="true" size={17} />{label}
                        </NavLink>
                    ))}
                </nav>
                <button type="button" className={secondaryClass} disabled={busy} onClick={() => void signOut()}>
                    <LogOut aria-hidden="true" size={17} /> Cerrar sesión
                </button>
                <div className="mt-3"><Notice message={error} error /></div>
            </aside>
            <main className="mx-auto w-full min-w-0 max-w-7xl p-4 sm:p-7 lg:p-10">
                <Outlet />
            </main>
        </div>
    );
}

function AdminRoutes() {
    const { status, retry } = useAdminSession();
    if (status === "loading") return <p className="p-6" role="status">Comprobando sesión…</p>;
    if (status === "failed") return (
        <main className="mx-auto max-w-md space-y-4 p-6">
            <Notice message="No se pudo comprobar la sesión." error />
            <button className={secondaryClass} onClick={retry}>Reintentar</button>
        </main>
    );
    return (
        <Routes>
            <Route path="login" element={<AdminLogin />} />
            <Route element={<AdminAuthGuard />}>
                <Route element={<AdminLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="inquiries" element={<Inquiries />} />
                    <Route path="case-studies" element={<Portfolio />} />
                    <Route path="security" element={<Security />} />
                </Route>
            </Route>
            <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
    );
}

export default function AdminApp() {
    useEffect(() => {
        const robots = document.createElement("meta");
        robots.name = "robots";
        robots.content = "noindex, nofollow";
        document.head.append(robots);
        const title = document.title;
        document.title = "Administración | Aethelyn Software";
        return () => {
            robots.remove();
            document.title = title;
        };
    }, []);

    return <div lang="es"><AdminSessionProvider><AdminRoutes /></AdminSessionProvider></div>;
}
