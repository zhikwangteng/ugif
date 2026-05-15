"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="backdrop-blur-xl border-b border-slate-200 bg-white/90 text-slate-900 shadow-sm">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight opacity-90 hover:opacity-100">
          UGift
        </Link>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link href="/giftboxes" className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-100" title="礼盒">
            Gift Boxes
          </Link>
          <Link href="/items" className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-100" title="商品">
            Items
          </Link>
          {session ? (
            <>
              {session.user?.role === "ADMIN" && (
                <Link href="/admin" className="rounded-full bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-800" title="管理员">
                  Admin
                </Link>
              )}
              {session.user?.role === "USER" && (
                <Link href="/orders" className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-900 transition hover:bg-slate-50" title="我的订单">
                  My Orders
                </Link>
              )}
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-900 transition hover:bg-slate-50"
                title="登出"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-900 transition hover:bg-slate-50" title="登录">
                Sign in
              </Link>
              <Link href="/register" className="rounded-full bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-800" title="注册">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
