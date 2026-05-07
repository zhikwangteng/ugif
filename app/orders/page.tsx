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
      <main className="container py-16">
        <section className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          <h1 className="text-3xl font-semibold mb-4">Order History / 订单历史</h1>
          <p className="mb-4 text-slate-600">Please sign in to view your order history. / 请登录以查看订单历史。</p>
          <button onClick={() => signIn()} className="rounded-full bg-slate-900 px-5 py-3 text-white hover:bg-slate-700">
            Sign in / 登录
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="container py-16">
      <section className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <h1 className="text-3xl font-semibold mb-4">Order History / 订单历史</h1>
        <p className="mb-6 text-slate-600">View your past orders and shipment status. / 查看您过去的订单和发货状态。</p>

        {loading ? (
          <p className="text-slate-600">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="text-slate-600">You have no orders yet. / 您还没有订单。</p>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <article key={order.id} className="rounded-3xl border border-slate-200 p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Order #{order.id}</h2>
                    <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-900">{order.status}</div>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-500">Gift box</p>
                    <p className="font-semibold">{order.giftBox.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Total price</p>
                    <p className="font-semibold">{order.totalPrice.toFixed(2)} USD</p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-slate-500">Recipient</p>
                  <p>{order.recipientName} / {order.recipientPhone}</p>
                  <p>{order.recipientAddress}</p>
                  {order.message ? <p className="mt-2 text-slate-600">Message: {order.message}</p> : null}
                </div>
                <div className="mt-4 space-y-2">
                  <p className="text-sm text-slate-500">Items</p>
                  {order.items.map((orderItem) => (
                    <div key={orderItem.id} className="rounded-2xl border border-slate-200 p-3">
                      <p className="font-semibold">{orderItem.item.name}</p>
                      <p className="text-sm text-slate-500">Qty: {orderItem.quantity}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
