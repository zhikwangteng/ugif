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
  const { cart, addItem, updateItemQuantity, removeItem } = useCart();

  const selectedCount = useMemo(() => cart.items.reduce((sum, item) => sum + item.quantity, 0), [cart.items]);

  const selectedGiftBox = useMemo(() => giftBoxes.find(box => box.id === cart.giftBoxId), [giftBoxes, cart.giftBoxId]);

  const totalItemVolume = useMemo(() => selectedGiftBox ? getTotalItemVolume(items, cart.items) : 0, [selectedGiftBox, items, cart.items]);
  const giftBoxVolume = useMemo(() => selectedGiftBox ? getBoxVolume(selectedGiftBox) : 0, [selectedGiftBox]);
  const usedPercentage = useMemo(() => selectedGiftBox ? getUsagePercentage(selectedGiftBox, items, cart.items) : 0, [selectedGiftBox, items, cart.items]);
  const isOverCapacity = useMemo(() => !!selectedGiftBox && totalItemVolume > giftBoxVolume, [selectedGiftBox, totalItemVolume, giftBoxVolume]);

  const getItemQuantity = (itemId: string) => {
    const cartItem = cart.items.find(item => item.itemId === itemId);
    return cartItem?.quantity ?? 0;
  };

  useEffect(() => {
    async function fetchData() {
      const [itemsRes, giftBoxesRes] = await Promise.all([
        fetch("/api/items"),
        fetch("/api/giftboxes")
      ]);
      const [itemsData, giftBoxesData] = await Promise.all([
        itemsRes.json(),
        giftBoxesRes.json()
      ]);
      setItems(itemsData);
      setGiftBoxes(giftBoxesData);
      setLoading(false);
    }
    fetchData();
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
          {selectedGiftBox && (
            <div className="flex items-center gap-4 text-sm">
              <span className="text-slate-600">
                {selectedGiftBox.name} ({giftBoxVolume} cm³)
              </span>
              <span className={`font-medium ${isOverCapacity ? 'text-red-600' : 'text-green-600'}`}>
                {totalItemVolume} / {giftBoxVolume} cm³ ({usedPercentage}%)
              </span>
            </div>
          )}
          <Link
            href="/checkout"
            className={`rounded-full px-5 py-3 text-sm font-medium ${
              !selectedGiftBox || selectedCount === 0 || isOverCapacity
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed pointer-events-none'
                : 'bg-slate-900 text-white hover:bg-slate-700'
            }`}
          >
            Checkout ({selectedCount}) / 结账
          </Link>
        </div>

        {isOverCapacity && (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-4 text-red-800">
            ⚠️ Items exceed box capacity! Please reduce quantities or choose a larger box. / 商品超出礼盒容量！请减少数量或选择更大的礼盒。
          </div>
        )}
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
              {getItemQuantity(item.id) > 0 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateItemQuantity(item.id, getItemQuantity(item.id) - 1)}
                    className="rounded-2xl border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    disabled={getItemQuantity(item.id) <= 0}
                  >
                    -
                  </button>
                  <span className="px-3 py-2 text-sm font-medium">{getItemQuantity(item.id)}</span>
                  <button
                    type="button"
                    onClick={() => updateItemQuantity(item.id, getItemQuantity(item.id) + 1)}
                    className="rounded-2xl border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    disabled={getItemQuantity(item.id) >= item.stock}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="ml-2 rounded-2xl border border-red-500 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => addItem(item.id)}
                  className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-700"
                  disabled={item.stock <= 0}
                >
                  {item.stock > 0 ? "Add to box / 添加" : "Out of stock / 缺货"}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
