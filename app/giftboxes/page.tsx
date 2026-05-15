"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import type { GiftBox } from "@/types/models";

export default function GiftBoxesPage() {
  const [giftBoxes, setGiftBoxes] = useState<GiftBox[]>([]);
  const [loading, setLoading] = useState(true);
  const { cart, setGiftBoxId } = useCart();
  const router = useRouter();

  useEffect(() => {
    async function parseJsonResponse(response: Response) {
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`Fetch failed (${response.status}): ${text || response.statusText}`);
      }
      if (!text) {
        throw new Error(`Empty JSON response from ${response.url}`);
      }
      try {
        return JSON.parse(text);
      } catch (error) {
        throw new Error(`Invalid JSON response from ${response.url}: ${text}`);
      }
    }

    async function fetchGiftBoxes() {
      try {
        const res = await fetch("/api/giftboxes");
        const data = await parseJsonResponse(res);
        setGiftBoxes(data);
      } catch (error) {
        console.error("Failed to load gift boxes:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchGiftBoxes();
  }, []);

  return (
    <main className="container py-20">
      <div className="mb-12 rounded-[2rem] bg-white/90 p-10 shadow-[0_35px_80px_rgba(15,23,42,0.08)]">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-500">Gift boxes</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Choose the perfect box for every celebration.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Each gift box is crafted to present your items beautifully. Select a size and proceed to add items with confidence.
            </p>
          </div>
          <div className="flex items-center justify-start lg:justify-end">
            <button
              onClick={() => router.push('/items')}
              className={`inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold text-white transition ${cart.giftBoxId ? 'bg-slate-950 hover:bg-slate-800' : 'bg-slate-400 cursor-not-allowed pointer-events-none'}`}
              title="继续选择物品"
              disabled={!cart.giftBoxId}
            >
              Continue to items
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((index) => (
            <div key={index} className="h-80 rounded-[2rem] bg-slate-100 p-6" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {giftBoxes.map((box) => {
            const selected = cart.giftBoxId === box.id;
            return (
              <article key={box.id} className="group rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] transition hover:-translate-y-1 hover:shadow-[0_25px_80px_rgba(15,23,42,0.12)]">
                <div className="relative mb-6 overflow-hidden rounded-[1.75rem] bg-slate-100 shadow-inner">
                  {(box.imageData || box.imageUrl) ? (
                    <img src={box.imageData || box.imageUrl} alt={box.name} className="h-52 w-full object-cover transition duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-52 items-center justify-center text-slate-500">No image</div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/70 to-transparent p-4 text-white">
                    <p className="text-sm">{selected ? "Selected" : "Available"}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-950">{box.name}</h2>
                    <p className="mt-2 text-sm uppercase tracking-[0.18em] text-slate-500">{box.width} × {box.height} × {box.length} cm</p>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-2xl font-semibold text-slate-950">${box.price.toFixed(2)}</p>
                    <button
                      type="button"
                      onClick={() => setGiftBoxId(box.id)}
                      className={`rounded-full px-5 py-3 text-sm font-semibold transition ${selected ? "bg-slate-950 text-white" : "border border-slate-300 bg-white text-slate-900 hover:bg-slate-100"}`}
                      title={selected ? "已选择" : "选择"}
                    >
                      {selected ? "Selected" : "Select"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
