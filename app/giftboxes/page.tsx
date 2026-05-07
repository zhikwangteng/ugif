"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import type { GiftBox } from "@/types/models";

export default function GiftBoxesPage() {
  const [giftBoxes, setGiftBoxes] = useState<GiftBox[]>([]);
  const [loading, setLoading] = useState(true);
  const { cart, setGiftBoxId } = useCart();

  useEffect(() => {
    async function fetchGiftBoxes() {
      const res = await fetch("/api/giftboxes");
      const data = await res.json();
      setGiftBoxes(data);
      setLoading(false);
    }
    fetchGiftBoxes();
  }, []);

  return (
    <main className="container py-16">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Gift Boxes / 礼盒目录</h1>
          <p className="mt-2 text-slate-600">Select a gift box before adding items to your order. / 先选择礼盒，再添加礼品。</p>
        </div>
        <Link href="/items" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-700">
          Continue to items / 继续选商品
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((index) => (
            <div key={index} className="h-72 rounded-3xl border bg-slate-100 p-6" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {giftBoxes.map((box) => {
            const selected = cart.giftBoxId === box.id;
            return (
              <article key={box.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 h-48 overflow-hidden rounded-3xl bg-slate-100">
                  {box.imageUrl ? <img src={box.imageUrl} alt={box.name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-slate-500">No image</div>}
                </div>
                <h2 className="text-xl font-semibold mb-2">{box.name}</h2>
                <p className="text-slate-600 mb-3">{box.width} × {box.height} × {box.length}</p>
                <p className="text-slate-900 font-semibold mb-4">{box.price.toFixed(2)} USD</p>
                <button
                  type="button"
                  onClick={() => setGiftBoxId(box.id)}
                  className={`w-full rounded-2xl px-4 py-3 text-sm font-medium ${selected ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-900 hover:bg-slate-200"}`}
                >
                  {selected ? "Selected / 已选择" : "Select box / 选择礼盒"}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
