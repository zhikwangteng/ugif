"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (!session || session.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <main className="container py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          <p className="text-slate-600">Loading / 加载中...</p>
        </div>
      </main>
    );
  }

  if (!session || session.user?.role !== "ADMIN") {
    return null;
  }

  return (
    <main className="container py-16">
      <section className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <h1 className="text-3xl font-semibold mb-4">Admin Dashboard / 管理后台</h1>
        <p className="mb-6 text-slate-600">管理礼盒、商品和订单。Admin can manage gift boxes, items, and orders from this dashboard.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Link href="/admin/giftboxes" className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-6 text-center text-slate-900 shadow-sm hover:bg-slate-100">
            Gift Boxes / 礼盒管理
          </Link>
          <Link href="/admin/items" className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-6 text-center text-slate-900 shadow-sm hover:bg-slate-100">
            Items / 商品管理
          </Link>
          <Link href="/admin/orders" className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-6 text-center text-slate-900 shadow-sm hover:bg-slate-100">
            Orders / 订单管理
          </Link>
        </div>
        <p className="mt-6 text-sm text-slate-600">Back to <Link href="/" className="text-slate-900 underline">home / 首页</Link>.</p>
      </section>
    </main>
  );
}
