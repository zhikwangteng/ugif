"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.user?.role === "ADMIN") {
      router.push("/admin");
    }
  }, [session?.user?.role, router]);

  return (
    <main className="container py-20">
      <section className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-10 shadow-[0_30px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600">
              Premium gifting, reimagined / 高端礼赠，焕然一新
            </div>
            <h1 className="mt-8 text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
              Build a refined gift experience with UGift. / 用 UGift 打造精致礼赠体验。
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Select a luxury gift box, fill it with curated items, and checkout with intelligent volume validation. Simple, elegant, and designed for modern gifting. / 选择高端礼盒，搭配精选礼品，智能容量验证后完成结账。简洁、优雅，为现代礼赠而生。
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/giftboxes" className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
                Shop gift boxes / 选购礼盒
              </Link>
              <Link href="/items" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50">
                Browse items / 浏览商品
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-slate-950 p-8 text-white shadow-lg shadow-slate-950/5">
            <div className="mb-8 rounded-[1.75rem] bg-gradient-to-br from-sky-500 to-indigo-600 p-8 shadow-lg shadow-sky-500/20">
              <p className="text-sm uppercase tracking-[0.25em] text-slate-100/80">Featured Gift Experience</p>
              <h2 className="mt-4 text-3xl font-semibold">Elegant boxes, curated items, effortless checkout</h2>
            </div>
            <div className="grid gap-5">
              <div className="rounded-3xl bg-slate-900/95 p-5">
                <p className="text-sm text-slate-400">Premium selection / 尊享精选</p>
                <p className="mt-2 text-xl font-semibold">Luxury boxes with tailored contents / 精品礼盒，专属搭配</p>
              </div>
              <div className="rounded-3xl bg-slate-900/95 p-5">
                <p className="text-sm text-slate-400">Volume intelligence / 容量智能</p>
                <p className="mt-2 text-xl font-semibold">Auto-validate item fit before checkout / 结账前自动校验容量是否可装</p>
              </div>
              <div className="rounded-3xl bg-slate-900/95 p-5">
                <p className="text-sm text-slate-400">Bilingual support / 双语支持</p>
                <p className="mt-2 text-xl font-semibold">English and Mandarin for global gifting / 英语与普通话，全球礼赠兼容</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
