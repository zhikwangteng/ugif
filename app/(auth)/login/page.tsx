"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const result = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    setLoading(false);

    if (!result?.ok) {
      setError("登录失败，请检查邮箱和密码 / Invalid email or password.");
      return;
    }

    router.push("/giftboxes");
  }

  return (
    <main className="container py-24">
      <section className="mx-auto max-w-xl rounded-[2rem] border border-slate-200 bg-white p-10 shadow-[0_30px_60px_rgba(15,23,42,0.08)]">
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">Welcome back</p>
          <h1 className="mt-4 text-4xl font-semibold text-slate-950">Sign in to UGift</h1>
          <p className="mt-4 text-slate-600">Access your custom gift boxes, order history, and checkout with confidence.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
            />
          </label>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-slate-950 px-6 py-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            title="登录"
          >
            {loading ? "Signing in... / 登录中..." : "Sign in / 登录"}
          </button>
        </form>

        <p className="mt-8 text-sm text-slate-600">
          New to UGift? <Link href="/register" className="font-semibold text-slate-950 hover:text-slate-700">Register / 注册</Link>
        </p>
      </section>
    </main>
  );
}
