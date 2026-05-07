import Link from "next/link";

export default function AdminPage() {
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
