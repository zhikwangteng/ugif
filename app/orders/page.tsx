"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import type { Order } from "@/types/models";

export default function OrdersPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    async function fetchOrders() {
      const res = await fetch("/api/orders");
      if (!res.ok) {
        setOrders([]);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setOrders(data);
      setLoading(false);
    }
    fetchOrders();
  }, [session]);

  if (!session) {
    return (
      <main className="container py-24">
        <section className="mx-auto max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-10 shadow-[0_30px_60px_rgba(15,23,42,0.08)]">
          <h1 className="text-4xl font-semibold mb-4 text-slate-950">Order History / 订单历史</h1>
          <p className="mb-6 text-slate-600">Please sign in to view your order history. / 请登录以查看订单历史。</p>
          <button onClick={() => signIn()} className="rounded-full bg-slate-950 px-6 py-4 text-sm font-semibold text-white transition hover:bg-slate-800" title="登录">
            Sign in / 登录
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="container py-24">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-[0_30px_60px_rgba(15,23,42,0.08)]">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-500">Your orders</p>
          <h1 className="mt-4 text-4xl font-semibold text-slate-950">Order History / 订单历史</h1>
          <p className="mt-4 text-slate-600">Review completed purchases, box details, and shipment status.</p>
        </div>

        {loading ? (
          <p className="text-slate-600">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-8 text-slate-600">
            <p>You have no orders yet. / 您还没有订单。</p>
            <Link href="/giftboxes" className="mt-4 inline-flex rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50" title="购买礼盒">
              Shop gift boxes
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <article key={order.id} className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-6 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-950">Order #{order.id}</h2>
                    <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm">{order.status}</div>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                    <p className="text-sm text-slate-500">Gift box</p>
                    <p className="mt-2 font-semibold text-slate-950">{order.giftBox.name}</p>
                  </div>
                  <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                    <p className="text-sm text-slate-500">Total price</p>
                    <p className="mt-2 font-semibold text-slate-950">{order.totalPrice.toFixed(2)} USD</p>
                  </div>
                </div>
                <div className="mt-6 grid gap-6 rounded-[1.5rem] border border-slate-200 bg-white p-4">
                  <div>
                    <p className="text-sm text-slate-500">Recipient</p>
                    <p className="mt-2 text-slate-950">{order.recipientName}</p>
                    <p className="text-sm text-slate-500">{order.recipientPhone}</p>
                    <p className="mt-2 text-slate-600">{order.recipientAddress}</p>
                  </div>
                  {order.message ? (
                    <div>
                      <p className="text-sm text-slate-500">Message</p>
                      <p className="mt-2 text-slate-700">{order.message}</p>
                    </div>
                  ) : null}
                </div>
                <div className="mt-6 space-y-3">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Items</p>
                  <div className="grid gap-3">
                    {order.items.map((orderItem) => (
                      <div key={orderItem.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                        <p className="font-semibold text-slate-950">{orderItem.item.name}</p>
                        <p className="text-sm text-slate-500">Qty: {orderItem.quantity}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
