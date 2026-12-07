import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../../lib/api.ts";
import { useAuth, type RoleName } from "./auth-context.tsx";

function AuthError({ error }: { error: unknown }) {
  if (!error) return null;
  const message = error instanceof ApiError ? error.message : "The request could not be completed";
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {message}
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<unknown>();
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(undefined);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (caught) {
      setError(caught);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-emerald-950 px-4 py-10 sm:flex sm:items-center sm:justify-center">
      <div className="mx-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <p className="text-sm font-semibold text-emerald-700">HarvestBridge</p>
        <h1 className="mt-2 text-3xl font-bold text-stone-900">Welcome back</h1>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          <AuthError error={error} />
          <label className="block text-sm font-medium text-stone-700">
            Email
            <input className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Password
            <input className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          <button className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-60" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          New to HarvestBridge? <Link className="font-semibold text-emerald-700" to="/register">Create an account</Link>
        </p>
      </div>
    </main>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RoleName>("FARMER");
  const [error, setError] = useState<unknown>();
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(undefined);
    try {
      await register({ displayName, email, password, role });
      navigate("/dashboard");
    } catch (caught) {
      setError(caught);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-emerald-950 px-4 py-10 sm:flex sm:items-center sm:justify-center">
      <div className="mx-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <p className="text-sm font-semibold text-emerald-700">HarvestBridge</p>
        <h1 className="mt-2 text-3xl font-bold text-stone-900">Create account</h1>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          <AuthError error={error} />
          <label className="block text-sm font-medium text-stone-700">
            Display name
            <input className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Email
            <input className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Password
            <input className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <span className="mt-1 block text-xs text-stone-500">12+ characters, with uppercase, lowercase, and a number.</span>
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Role
            <select className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5" value={role} onChange={(event) => setRole(event.target.value as RoleName)}>
              <option value="FARMER">Farmer</option>
              <option value="BUYER">Buyer</option>
              <option value="COOPERATIVE">Cooperative</option>
              <option value="COORDINATOR">Coordinator</option>
              <option value="TRANSPORT_OPERATOR">Transport operator</option>
              <option value="DRIVER">Driver</option>
              <option value="STORAGE_OPERATOR">Storage operator</option>
            </select>
          </label>
          <button className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-60" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account? <Link className="font-semibold text-emerald-700" to="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
