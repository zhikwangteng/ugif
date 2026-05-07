"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import type { Item } from "@/types/models";
import { getTotalItemVolume } from "@/lib/volume";

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const { cart, addItem } = useCart();

  const selectedCount = useMemo(() => cart.items.reduce((sum, item) => sum + item.quantity, 0), [cart.items]);

  useEffect(() => {
    async function fetchItems() {
      const res = await fetch("/api/items");
      const data = await res.json();
      setItems(data);
      setLoading(false);
    }
    fetchItems();
  }, []);

  return (
    <main className="container py-16">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Item Catalog / 商品目录</h1>
          <p className="mt-2 text-slate-600">Add items to your chosen gift box and validate volume before checkout. / 将商品添加到已选择的礼盒，并在结账前验证体积。</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/giftboxes" className="rounded-full border border-slate-300 px-5 py-3 text-sm font-medium text-slate-900 hover:bg-slate-50">Change box / 更改礼盒</Link>
          <Link href="/checkout" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-700">Checkout ({selectedCount}) / 结账</Link>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((index) => (
            <div key={index} className="h-72 rounded-3xl border bg-slate-100 p-6" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 h-48 overflow-hidden rounded-3xl bg-slate-100">
                {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-slate-500">No image</div>}
              </div>
              <h2 className="text-xl font-semibold mb-2">{item.name}</h2>
              <p className="text-slate-600 mb-2">{item.width} × {item.height} × {item.length}</p>
              <p className="text-slate-900 font-semibold mb-4">{item.price.toFixed(2)} USD</p>
              <p className="mb-4 text-sm text-slate-500">Stock: {item.stock}</p>
              <button
                type="button"
                onClick={() => addItem(item.id)}
                className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-700"
                disabled={item.stock <= 0}
              >
                {item.stock > 0 ? "Add to box / 添加" : "Out of stock / 缺货"}
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
