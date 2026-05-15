"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    setLoading(false);

    if (!response.ok) {
      const body = await response.json();
      setError(body?.error || "Registration failed. / 注册失败。");
      return;
    }

    setSuccess("Registration successful. Redirecting to login... / 注册成功，正在跳转登录...");
    setTimeout(() => router.push("/login"), 1200);
  }

  return (
    <main className="container py-24">
      <section className="mx-auto max-w-xl rounded-[2rem] border border-slate-200 bg-white p-10 shadow-[0_30px_60px_rgba(15,23,42,0.08)]">
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">Create account</p>
          <h1 className="mt-4 text-4xl font-semibold text-slate-950">Register with UGift</h1>
          <p className="mt-4 text-slate-600">Start building beautiful gift boxes and manage orders in one place.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Name / 姓名</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-4 text-slate-950 outline-none transition focus:border-slate-900"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Email / 邮箱</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-4 text-slate-950 outline-none transition focus:border-slate-900"
              required
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Password / 密码</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-4 text-slate-950 outline-none transition focus:border-slate-900"
              required
              minLength={8}
            />
          </label>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          {success ? <p className="text-sm text-emerald-600">{success}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-slate-950 px-6 py-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            title="创建账户"
          >
            {loading ? "Registering... / 注册中..." : "Create account / 创建账户"}
          </button>
        </form>

        <p className="mt-8 text-sm text-slate-600">
          Already have an account? <Link href="/login" className="font-semibold text-slate-950 hover:text-slate-700">Login / 登录</Link>
        </p>
      </section>
    </main>
  );
}
