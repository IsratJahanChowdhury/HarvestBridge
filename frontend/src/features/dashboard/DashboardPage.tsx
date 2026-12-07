import { useAuth } from "../auth/auth-context.tsx";

export function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div>
            <p className="font-bold text-emerald-800">HarvestBridge</p>
            <p className="text-xs text-stone-500">{user?.email}</p>
          </div>
          <button className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold" onClick={() => void logout()}>
            Sign out
          </button>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <p className="text-sm font-semibold text-emerald-700">Role workspace</p>
        <h1 className="mt-2 text-3xl font-bold">Welcome, {user?.displayName}</h1>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(user?.roles ?? []).map((role) => (
            <article key={role} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Permission role</p>
              <h2 className="mt-2 font-semibold">{role.replaceAll("_", " ")}</h2>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
