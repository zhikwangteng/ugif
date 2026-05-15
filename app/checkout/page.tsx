"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import { useCart } from "@/hooks/useCart";
import { getBoxVolume, getItemVolume, getTotalItemVolume, getUsagePercentage } from "@/lib/volume";
import type { GiftBox, Item } from "@/types/models";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { cart, removeItem, updateItemQuantity, clearCart } = useCart();
  const [giftBox, setGiftBox] = useState<GiftBox | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [submitDisabled, setSubmitDisabled] = useState(false);

  useEffect(() => {
    async function loadData() {
      const [giftBoxRes, itemRes] = await Promise.all([fetch("/api/giftboxes"), fetch("/api/items")]);
      const [giftBoxesData, itemsData] = await Promise.all([giftBoxRes.json(), itemRes.json()]);
      setItems(itemsData);
      const selectedBox = giftBoxesData.find((box: GiftBox) => box.id === cart.giftBoxId) ?? null;
      setGiftBox(selectedBox);
      setLoading(false);
    }
    loadData();
  }, [cart.giftBoxId]);

  const cartItems = useMemo(
    () =>
      cart.items
        .map((cartItem) => ({
          ...cartItem,
          item: items.find((item) => item.id === cartItem.itemId),
        }))
        .filter((cartItem) => cartItem.item),
    [cart.items, items]
  );

  const totalItemVolume = giftBox ? getTotalItemVolume(items, cart.items) : 0;
  const giftBoxVolume = giftBox ? getBoxVolume(giftBox) : 0;
  const usedPercentage = giftBox ? getUsagePercentage(giftBox, items, cart.items) : 0;
  const remainingVolume = giftBox ? Math.max(0, giftBoxVolume - totalItemVolume) : 0;
  const isOverCapacity = !!giftBox && totalItemVolume > giftBoxVolume;

  async function handleOrderSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    if (!session) {
      setStatus("Please sign in before placing an order. / 请先登录后下单。");
      return;
    }

    if (!session.user?.id) {
      setStatus("Session error: User ID not found. Please sign in again. / 会话错误：找不到用户ID。请重新登录。");
      return;
    }

    if (!giftBox) {
      setStatus("Please select a gift box first. / 请先选择礼盒。");
      return;
    }

    if (cartItems.length === 0) {
      setStatus("Add at least one item to your cart before checking out. / 请先添加至少一个商品。");
      return;
    }

    if (isOverCapacity) {
      setStatus("Your items exceed the box capacity. Adjust quantities or choose a larger box. / 商品超出礼盒容量。");
      return;
    }

    if (!recipientName.trim() || !recipientPhone.trim() || !recipientAddress.trim()) {
      setStatus("Please fill in all required fields. / 请填写所有必需字段。");
      return;
    }

    setSubmitDisabled(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          recipientPhone: recipientPhone.trim(),
          recipientAddress: recipientAddress.trim(),
          message: message.trim(),
          giftBoxId: giftBox.id,
          items: cart.items,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setStatus(data?.error || "Order placement failed. / 下单失败。");
        setSubmitDisabled(false);
        return;
      }

      clearCart();
      router.push("/orders");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "An unexpected error occurred. / 发生了意外错误。");
      setSubmitDisabled(false);
    }
  }

  return (
    <main className="container py-20">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-950">Checkout / 结账</h1>
          <p className="mt-2 text-slate-600">Review your selected gift box, items, and gift details before placing the order. / 检查所选礼盒、商品和收件信息，然后下单。</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/giftboxes" className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50" title="更换礼盒">Change box</Link>
          <Link href="/items" className="rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800" title="添加商品">Add items</Link>
        </div>
      </div>

      {loading ? (
        <div className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-[0_24px_60px_rgba(15,23,42,0.08)]">Loading cart...</div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
            <h2 className="text-2xl font-semibold mb-4">Review / 审核</h2>
            {giftBox ? (
              <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 mb-6">
                <h3 className="text-xl font-semibold mb-2">Selected gift box / 已选择礼盒</h3>
                <p className="text-slate-700">{giftBox.name}</p>
                <p className="text-slate-600">{giftBox.width} × {giftBox.height} × {giftBox.length}</p>
                <p className="text-slate-900 font-semibold">{giftBox.price.toFixed(2)} USD</p>
              </div>
            ) : (
              <p className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 text-slate-600">No gift box selected. Please choose a gift box first. / 尚未选择礼盒，请先选择礼盒。</p>
            )}

            <div className="space-y-4">
              {cartItems.length === 0 ? (
                <p className="text-slate-600">Your box is empty. Add items from the item catalog. / 礼盒中无商品。请从商品目录添加。</p>
              ) : (
                cartItems.map((cartItem) => (
                  <div key={cartItem.itemId} className="rounded-[1.75rem] border border-slate-200 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-semibold text-slate-950">{cartItem.item?.name ?? "Unknown item"}</p>
                        <p className="text-sm text-slate-500">Qty: {cartItem.quantity}</p>
                        <p className="text-sm text-slate-500">Unit volume: {cartItem.item ? getItemVolume(cartItem.item) : 0} cm³</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => updateItemQuantity(cartItem.itemId, cartItem.quantity - 1)} className="rounded-full border border-slate-300 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50" title="减少数量">-</button>
                        <span className="min-w-[2rem] text-center text-sm font-semibold text-slate-900">{cartItem.quantity}</span>
                        <button type="button" onClick={() => updateItemQuantity(cartItem.itemId, cartItem.quantity + 1)} className="rounded-full border border-slate-300 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50" title="增加数量">+</button>
                        <button type="button" onClick={() => removeItem(cartItem.itemId)} className="rounded-full border border-rose-500 px-3 py-2 text-sm text-rose-600 transition hover:bg-rose-50" title="移除">Remove</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
            <h2 className="text-2xl font-semibold mb-4">Order details / 订单信息</h2>
            {!session ? (
              <div className="rounded-[1.75rem] border border-amber-200 bg-amber-50 p-5 text-amber-800">
                Please <button type="button" onClick={() => signIn()} className="underline" title="登录">sign in / 登录</button> before placing an order. / 下单前请登录。
              </div>
            ) : null}
            <form onSubmit={handleOrderSubmit} className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Recipient name / 收件人</span>
                <input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="mt-2 w-full rounded-[1.5rem] border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400" required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Recipient phone / 电话</span>
                <input value={recipientPhone} onChange={(e) => setRecipientPhone(e.target.value)} className="mt-2 w-full rounded-[1.5rem] border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400" required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Delivery address / 地址</span>
                <textarea value={recipientAddress} onChange={(e) => setRecipientAddress(e.target.value)} className="mt-2 w-full rounded-[1.5rem] border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400" rows={4} required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Gift message / 礼物留言</span>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} className="mt-2 w-full rounded-[1.5rem] border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400" rows={3} />
              </label>

              <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
                <div className="grid gap-4 text-sm text-slate-500 sm:grid-cols-2">
                  <div>
                    <p>Gift box volume / 礼盒容积</p>
                    <p className="mt-1 text-xl font-semibold text-slate-950">{giftBox ? giftBoxVolume.toLocaleString() : 0} cm³</p>
                  </div>
                  <div>
                    <p>Total item volume / 商品总容积</p>
                    <p className="mt-1 text-xl font-semibold text-slate-950">{totalItemVolume.toLocaleString()} cm³</p>
                  </div>
                  <div>
                    <p>Remaining volume / 剩余容积</p>
                    <p className="mt-1 text-xl font-semibold text-slate-950">{remainingVolume.toLocaleString()} cm³</p>
                  </div>
                  <div>
                    <p>Usage / 使用率</p>
                    <p className="mt-1 text-xl font-semibold text-slate-950">{usedPercentage}%</p>
                  </div>
                </div>
              </div>

              {status ? <p className="text-sm text-rose-600">{status}</p> : null}
              <button
                type="submit"
                disabled={!session || !giftBox || cartItems.length === 0 || isOverCapacity || submitDisabled}
                className="mt-2 w-full rounded-full bg-slate-950 px-5 py-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                title="提交订单"
              >
                Place order / 提交订单
              </button>
              <button type="button" onClick={clearCart} className="mt-3 w-full rounded-full border border-slate-300 bg-white px-5 py-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-50" title="清空购物车">
                Clear cart / 清空购物车
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
