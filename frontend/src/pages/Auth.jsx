import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Ticket, ArrowRight } from "lucide-react";
import api, { errorText } from "../services/api";
import { useAuth } from "../context/AuthContext";
export default function Auth({ register = false }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = register
        ? form
        : { email: form.email, password: form.password };
      const r = await api.post(
        register ? "/auth/register" : "/auth/login",
        data,
      );
      signIn(r.data.token, r.data.user);
      navigate("/");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto flex min-h-[72vh] max-w-md flex-col justify-center px-5 py-16">
      <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
        <Ticket />
      </div>
      <h1 className="text-4xl font-black">
        {register ? "Join the experience" : "Welcome back"}
      </h1>
      <p className="mt-2 text-slate-500">
        {register
          ? "Create an account and start discovering events."
          : "Log in to discover and book unforgettable events."}
      </p>
      <form onSubmit={submit} className="mt-8 space-y-5">
        {register && (
          <label className="block text-sm font-semibold">
            Full name
            <input
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3.5 outline-none focus:border-indigo-500"
              placeholder="Your name"
            />
          </label>
        )}
        <label className="block text-sm font-semibold">
          Email address
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3.5 outline-none focus:border-indigo-500"
            placeholder="you@example.com"
          />
        </label>
        <label className="block text-sm font-semibold">
          Password
          <input
            required
            type="password"
            minLength={register ? 8 : 1}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3.5 outline-none focus:border-indigo-500"
            placeholder="••••••••"
          />
        </label>
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {busy ? "Please wait..." : register ? "Create account" : "Log in"}
          <ArrowRight size={18} />
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        {register ? "Already have an account?" : "New to Gatherly?"}{" "}
        <Link
          className="font-bold text-indigo-600"
          to={register ? "/login" : "/register"}
        >
          {register ? "Log in" : "Create an account"}
        </Link>
      </p>
    </main>
  );
}
