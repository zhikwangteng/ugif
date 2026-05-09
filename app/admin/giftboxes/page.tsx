"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type GiftBox = {
  id: string;
  name: string;
  width: number;
  height: number;
  length: number;
  price: number;
  imageUrl: string;
};

const initialForm = {
  name: "",
  width: 0,
  height: 0,
  length: 0,
  price: 0,
  imageUrl: "",
};

export default function AdminGiftBoxesPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [giftboxes, setGiftboxes] = useState<GiftBox[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStatus === "loading") return;
    if (!session || session.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [session, sessionStatus, router]);

  const volume = useMemo(() => form.width * form.height * form.length, [form]);

  useEffect(() => {
    fetchGiftBoxes();
  }, []);

  async function fetchGiftBoxes() {
    const res = await fetch("/api/giftboxes");
    const data = await res.json();
    setGiftboxes(data);
  }

  function updateField(key: keyof typeof form, value: string | number) {
    setForm((current) => ({ ...current, [key]: typeof value === "string" ? value : Number(value) }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const method = editingId ? "PATCH" : "POST";
    const url = editingId ? `/api/giftboxes/${editingId}` : "/api/giftboxes";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      const body = await response.json();
      setStatus(body?.error || "提交失败，请检查输入 / Save failed.");
      return;
    }

    setStatus(editingId ? "礼盒已更新。/ Gift box updated." : "礼盒已创建。/ Gift box created.");
    setForm(initialForm);
    setEditingId(null);
    await fetchGiftBoxes();
  }

  async function handleEdit(giftbox: GiftBox) {
    setEditingId(giftbox.id);
    setForm({
      name: giftbox.name,
      width: giftbox.width,
      height: giftbox.height,
      length: giftbox.length,
      price: giftbox.price,
      imageUrl: giftbox.imageUrl || "",
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("确定删除此礼盒？/ Delete this gift box?")) return;
    await fetch(`/api/giftboxes/${id}`, { method: "DELETE" });
    setGiftboxes((current) => current.filter((box) => box.id !== id));
  }

  if (sessionStatus === "loading" || !session || session.user?.role !== "ADMIN") {
    return null;
  }

  return (
      <main className="container py-16">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-semibold mb-4">Gift Box Management / 礼盒管理</h1>
          <p className="mb-6 text-slate-600">Admin can create or update gift boxes with image and dimensions. / 管理员可以创建或更新带图片和尺寸的礼盒。</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Name / 名称</span>
                <input value={form.name} onChange={(e) => updateField("name", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Image URL / 图片链接</span>
                <input value={form.imageUrl} onChange={(e) => updateField("imageUrl", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" placeholder="https://..." />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Width / 宽</span>
                <input type="number" value={form.width} onChange={(e) => updateField("width", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" min={0} required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Height / 高</span>
                <input type="number" value={form.height} onChange={(e) => updateField("height", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" min={0} required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Length / 长</span>
                <input type="number" value={form.length} onChange={(e) => updateField("length", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" min={0} required />
              </label>
            </div>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Price / 价格</span>
              <input type="number" step="0.01" value={form.price} onChange={(e) => updateField("price", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" min={0} required />
            </label>
            <p className="text-sm text-slate-500">Volume: {volume.toLocaleString()} / 体积</p>

            {status ? <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">{status}</div> : null}

            <div className="flex flex-wrap gap-3">
              <button type="submit" className="rounded-2xl bg-slate-900 px-5 py-3 text-white hover:bg-slate-700">{editingId ? "Update Gift Box / 更新礼盒" : "Create Gift Box / 创建礼盒"}</button>
              {editingId ? <button type="button" onClick={() => { setEditingId(null); setForm(initialForm); }} className="rounded-2xl border border-slate-300 px-5 py-3 text-slate-900">Cancel / 取消</button> : null}
            </div>
          </form>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold mb-4">Existing Boxes / 已有礼盒</h2>
          <div className="space-y-4">
            {giftboxes.length === 0 ? <p className="text-slate-600">No gift boxes yet. / 目前没有礼盒。</p> : null}
            {giftboxes.map((box) => (
              <article key={box.id} className="rounded-3xl border border-slate-200 p-4">
                <div className="flex gap-4">
                  {box.imageUrl ? <img src={box.imageUrl} alt={box.name} className="h-24 w-24 rounded-2xl object-cover" /> : <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">No image</div>}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{box.name}</h3>
                    <p className="text-sm text-slate-600">{box.width} × {box.height} × {box.length} / {box.price.toFixed(2)} USD</p>
                    <p className="text-sm text-slate-500">Volume: {box.width * box.height * box.length}</p>
                  </div>
                </div>
                <div className="mt-4 flex gap-3">
                  <button type="button" onClick={() => handleEdit(box)} className="rounded-2xl border border-slate-300 px-4 py-2 text-slate-900">Edit / 编辑</button>
                  <button type="button" onClick={() => handleDelete(box.id)} className="rounded-2xl bg-red-600 px-4 py-2 text-white hover:bg-red-700">Delete / 删除</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
