"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-slate-900 text-white">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          🎁 UGift
        </Link>

        <div className="flex items-center gap-4">
          {session ? (
            <>
              <span className="text-sm text-slate-300">
                {session.user?.email}
                {session.user?.role === "ADMIN" && <span className="ml-2 bg-amber-500 px-2 py-1 rounded text-xs font-semibold">ADMIN</span>}
              </span>
              
              {session.user?.role === "ADMIN" && (
                <Link href="/admin" className="rounded-full bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600">
                  Admin / 管理后台
                </Link>
              )}
              
              {session.user?.role === "USER" && (
                <Link href="/orders" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
                  My Orders / 我的订单
                </Link>
              )}
              
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Sign out / 登出
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
                Sign in / 登录
              </Link>
              <Link href="/register" className="rounded-full bg-slate-700 px-4 py-2 text-sm font-medium text-white hover:bg-slate-600">
                Register / 注册
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
