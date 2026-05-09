"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { Order } from "@/types/models";

const statuses = ["PENDING", "PAID", "PACKING", "SHIPPED", "COMPLETED"] as const;

export default function AdminOrdersPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStatus === "loading") return;
    if (!session || session.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [session, sessionStatus, router]);

  useEffect(() => {
    async function fetchOrders() {
      const res = await fetch("/api/orders");
      if (!res.ok) {
        setError("Unable to load orders.");
        setLoading(false);
        return;
      }
      const data = await res.json();
      setOrders(data);
      setLoading(false);
    }
    fetchOrders();
  }, []);

  async function updateStatus(orderId: string, status: string) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setError("Failed to update order status.");
      return;
    }
    const updated = await res.json();
    setOrders((current) => current.map((order) => (order.id === updated.id ? updated : order)));
  }

  if (sessionStatus === "loading" || !session || session.user?.role !== "ADMIN") {
    return null;
  }

  return (
    <main className="container py-16">
      <section className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">Order Management / 订单管理</h1>
            <p className="text-slate-600">View and manage order statuses from the admin dashboard. / 从后台查看并管理订单状态。</p>
          </div>
          <Link href="/admin" className="rounded-full border border-slate-300 bg-slate-50 px-5 py-3 text-sm font-medium text-slate-900 hover:bg-slate-100">Back to admin / 返回管理页</Link>
        </div>

        {error ? <div className="mb-4 rounded-3xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">{error}</div> : null}
        {loading ? (
          <p className="text-slate-600">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="text-slate-600">No orders found. / 当前无订单。</p>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <article key={order.id} className="rounded-3xl border border-slate-200 p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Order #{order.id}</h2>
                    <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
                    <p className="text-sm text-slate-500">Customer: {order.recipientName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-3xl bg-slate-100 px-4 py-2 text-sm font-semibold">{order.status}</span>
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>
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
