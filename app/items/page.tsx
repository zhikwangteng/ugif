"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import type { Item, GiftBox } from "@/types/models";
import { getTotalItemVolume, getBoxVolume, getUsagePercentage } from "@/lib/volume";

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [giftBoxes, setGiftBoxes] = useState<GiftBox[]>([]);
  const [loading, setLoading] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);
  const { cart, addItem, updateItemQuantity, removeItem } = useCart();

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const selectedCount = useMemo(() => cart.items.reduce((sum, item) => sum + item.quantity, 0), [cart.items]);
  const selectedGiftBox = useMemo(() => giftBoxes.find(box => box.id === cart.giftBoxId), [giftBoxes, cart.giftBoxId]);
  const totalItemVolume = useMemo(() => selectedGiftBox ? getTotalItemVolume(items, cart.items) : 0, [selectedGiftBox, items, cart.items]);
  const giftBoxVolume = useMemo(() => selectedGiftBox ? getBoxVolume(selectedGiftBox) : 0, [selectedGiftBox]);
  const usedPercentage = useMemo(() => selectedGiftBox ? getUsagePercentage(selectedGiftBox, items, cart.items) : 0, [selectedGiftBox, items, cart.items]);
  const isOverCapacity = useMemo(() => !!selectedGiftBox && totalItemVolume > giftBoxVolume, [selectedGiftBox, totalItemVolume, giftBoxVolume]);

  console.log('cart.giftBoxId:', cart.giftBoxId);
  console.log('giftBoxes:', giftBoxes);
  console.log('selectedGiftBox:', selectedGiftBox);

  const getItemQuantity = (itemId: string) => {
    const cartItem = cart.items.find(item => item.itemId === itemId);
    return cartItem?.quantity ?? 0;
  };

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

    async function fetchData() {
      try {
        const [itemsRes, giftBoxesRes] = await Promise.all([
          fetch("/api/items"),
          fetch("/api/giftboxes")
        ]);
        const [itemsData, giftBoxesData] = await Promise.all([
          parseJsonResponse(itemsRes),
          parseJsonResponse(giftBoxesRes)
        ]);
        setItems(itemsData);
        setGiftBoxes(giftBoxesData);
      } catch (error) {
        console.error("Failed to load items or gift boxes:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return (
    <main className="container py-20">
      <div className="mb-10 rounded-[2rem] bg-white/90 p-10 shadow-[0_35px_80px_rgba(15,23,42,0.08)]">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-500">Item catalog</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Curated items for premium gift boxes.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Add selected products to your box and instantly see whether the contents fit. The smarter way to create beautiful gifts.
            </p>
          </div>
          <div className="grid gap-4 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-6">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Selected box</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{selectedGiftBox?.name ?? "No box selected"}</p>
            </div>
            <div className="space-y-3">
              <div className="rounded-3xl bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">Capacity</p>
                <p className="mt-1 text-xl font-semibold text-slate-950">{selectedGiftBox ? `${giftBoxVolume} cm³` : "—"}</p>
              </div>
              <div className="rounded-3xl bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">Total items</p>
                <p className="mt-1 text-xl font-semibold text-slate-950">{selectedCount}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-slate-950">Available items</h2>
          <p className="text-sm text-slate-600">Add items to your box and watch capacity update in real time.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/giftboxes" className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50" title="更换礼盒">
            Change box
          </Link>
          <Link
            href="/checkout"
            className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
              !isHydrated || !selectedGiftBox || selectedCount === 0 || isOverCapacity
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed pointer-events-none'
                : 'bg-slate-950 text-white hover:bg-slate-800'
            }`}
            title="结账"
          >
            Checkout ({selectedCount})
          </Link>
        </div>
      </div>

      {isHydrated && selectedGiftBox && (
        <div className="mb-10 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Usage</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{totalItemVolume} / {giftBoxVolume} cm³</p>
            </div>
            <div className="w-full lg:w-1/2">
              <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                <div className={`h-full rounded-full ${isOverCapacity ? 'bg-rose-500' : 'bg-slate-950'}`} style={{ width: `${Math.min(usedPercentage, 100)}%` }} />
              </div>
              <p className={`mt-3 text-sm font-medium ${isOverCapacity ? 'text-rose-600' : 'text-slate-600'}`}>
                {usedPercentage}% used {isOverCapacity ? '(over capacity)' : ''}
              </p>
            </div>
          </div>
        </div>
      )}

      {isHydrated && isOverCapacity && (
        <div className="mb-8 rounded-[1.5rem] border border-rose-200 bg-rose-50 px-6 py-4 text-rose-700">
          ⚠️ Your chosen items exceed the selected box volume. Reduce quantity or choose a larger box.
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((index) => (
            <div key={index} className="h-80 rounded-[2rem] bg-slate-100 p-6" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="group rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_20px_45px_rgba(15,23,42,0.05)] transition hover:-translate-y-1 hover:shadow-[0_25px_80px_rgba(15,23,42,0.1)]">
              <div className="mb-5 overflow-hidden rounded-[1.75rem] bg-slate-100">
                {(item.imageData || item.imageUrl) ? (
                  <img src={item.imageData || item.imageUrl} alt={item.name} className="h-52 w-full object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  <div className="flex h-52 items-center justify-center text-slate-500">No image</div>
                )}
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-slate-950">{item.name}</h3>
                  <p className="text-sm text-slate-500">{item.width} × {item.height} × {item.length} cm</p>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <p className="text-2xl font-semibold text-slate-950">${item.price.toFixed(2)}</p>
                  <p className="text-sm text-slate-500">Stock: {item.stock}</p>
                </div>
                {getItemQuantity(item.id) > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateItemQuantity(item.id, getItemQuantity(item.id) - 1)}
                      className="rounded-full border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                      disabled={getItemQuantity(item.id) <= 0}
                      title="减少数量"
                    >
                      -
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-semibold text-slate-900">{getItemQuantity(item.id)}</span>
                    <button
                      type="button"
                      onClick={() => updateItemQuantity(item.id, getItemQuantity(item.id) + 1)}
                      className="rounded-full border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                      disabled={getItemQuantity(item.id) >= item.stock}
                      title="增加数量"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                      title="移除物品"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => addItem(item.id)}
                    className="w-full rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                    disabled={item.stock <= 0}
                    title="添加到礼盒"
                  >
                    {item.stock > 0 ? "Add to box" : "Out of stock"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
