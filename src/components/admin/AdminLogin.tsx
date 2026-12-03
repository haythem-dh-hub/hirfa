"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Could not sign in.");
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="neon-card w-full max-w-sm rounded-md border border-line bg-panel p-8">
        <span className="neon-glow" />
        <span className="neon-edge" />
        <span className="font-mono text-xs uppercase tracking-widest text-muted">Hirfa / admin</span>
        <h1 className="mb-6 mt-2 font-display text-3xl font-bold">Sign in</h1>
        <label htmlFor="pw" className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">Password</label>
        <input
          id="pw"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-line bg-bg px-3 py-2.5 outline-none focus:border-neon"
        />
        {error && <p role="alert" className="mt-3 font-mono text-xs uppercase tracking-wide text-copper">{error}</p>}
        <button
          disabled={busy}
          className="chamfer mt-6 flex w-full justify-center border border-neon bg-neon/10 px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-neon transition hover:bg-neon hover:text-[#021311] disabled:opacity-50"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
