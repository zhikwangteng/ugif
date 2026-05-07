import Link from "next/link";

export default function HomePage() {
  return (
    <main className="container py-16">
      <section className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <h1 className="text-4xl font-semibold mb-4">UGift</h1>
        <p className="max-w-2xl leading-7 text-slate-600 mb-6">
          A modern custom gift box ordering platform. Choose a box, add items, and
          checkout with volume validation. / 一个高品质定制礼盒订购平台。选择礼盒，添加商品，然后结账。
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/giftboxes" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-700">
            Browse Gift Boxes / 浏览礼盒
          </Link>
          <Link href="/login" className="rounded-full border border-slate-300 px-5 py-3 text-sm font-medium text-slate-900 hover:bg-slate-50">
            Login / 登录
          </Link>
          <Link href="/register" className="rounded-full border border-slate-300 px-5 py-3 text-sm font-medium text-slate-900 hover:bg-slate-50">
            Register / 注册
          </Link>
        </div>
      </section>
    </main>
  );
}
