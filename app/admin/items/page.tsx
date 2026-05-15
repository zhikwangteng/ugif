"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type Item = {
  id: string;
  name: string;
  width: number;
  height: number;
  length: number;
  price: number;
  stock: number;
  imageUrl?: string;
  imageData?: string;
};

const initialForm = {
  name: "",
  width: 0,
  height: 0,
  length: 0,
  price: 0,
  stock: 0,
  imageUrl: "",
  imageData: "",
};

export default function AdminItemsPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStatus === "loading") return;
    if (!session || session.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [session, sessionStatus, router]);

  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    const res = await fetch("/api/items");
    const data = await res.json();
    setItems(data);
  }

  function updateField(key: keyof typeof form, value: string | number) {
    setForm((current) => ({ ...current, [key]: typeof value === "string" ? value : Number(value) }));
  }

  function handleImageFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({ ...current, imageData: reader.result as string, imageUrl: "" }));
    };
    reader.readAsDataURL(file);
  }

  function clearImage() {
    setForm((current) => ({ ...current, imageUrl: "", imageData: "" }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const method = editingId ? "PATCH" : "POST";
    const url = editingId ? `/api/items/${editingId}` : "/api/items";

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

    setStatus(editingId ? "商品已更新。/ Item updated." : "商品已创建。/ Item created.");
    setForm(initialForm);
    setEditingId(null);
    await fetchItems();
  }

  async function handleEdit(item: Item) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      width: item.width,
      height: item.height,
      length: item.length,
      price: item.price,
      stock: item.stock,
      imageUrl: item.imageUrl || "",
      imageData: item.imageData || "",
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("确定删除此商品？/ Delete this item?")) return;
    await fetch(`/api/items/${id}`, { method: "DELETE" });
    setItems((current) => current.filter((item) => item.id !== id));
  }

  if (sessionStatus === "loading" || !session || session.user?.role !== "ADMIN") {
    return null;
  }

  return (
    <main className="container py-16">
      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-semibold mb-4">Item Management / 商品管理</h1>
          <p className="mb-6 text-slate-600">Admin can create item records, stock, and image links. / 管理员可以创建商品记录、库存和图片链接。</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Name / 名称</span>
              <input value={form.name} onChange={(e) => updateField("name", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" required />
            </label>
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
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Price / 价格</span>
                <input type="number" step="0.01" value={form.price} onChange={(e) => updateField("price", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" min={0} required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Stock / 库存</span>
                <input type="number" value={form.stock} onChange={(e) => updateField("stock", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" min={0} required />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Image file / 图片文件</span>
                <input type="file" accept="image/*" onChange={handleImageFileChange} className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3" />
                <p className="mt-2 text-xs text-slate-500">Upload an image to store it directly. This is the recommended way. / 上传图片并直接存储。推荐此方式。</p>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Image URL / 图片链接 (optional)</span>
                <input value={form.imageUrl} onChange={(e) => updateField("imageUrl", e.target.value)} className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3" placeholder="https://..." />
                <p className="mt-2 text-xs text-slate-500">Optional fallback only. If you upload a file, you don’t need to add a URL. / 仅作为可选后备。上传图片后无需填写链接。</p>
              </label>
            </div>
            {form.imageData || form.imageUrl ? (
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-700">Preview / 预览</p>
                <img src={form.imageData || form.imageUrl} alt="Preview" className="mt-3 h-40 w-full rounded-3xl object-cover" />
                <button type="button" onClick={clearImage} className="mt-4 rounded-2xl border border-slate-300 px-4 py-2 text-slate-900">Remove photo / 删除照片</button>
              </div>
            ) : null}

            {status ? <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">{status}</div> : null}

            <div className="flex flex-wrap gap-3">
              <button type="submit" className="rounded-2xl bg-slate-900 px-5 py-3 text-white hover:bg-slate-700">{editingId ? "Update Item / 更新商品" : "Create Item / 创建商品"}</button>
              {editingId ? <button type="button" onClick={() => { setEditingId(null); setForm(initialForm); }} className="rounded-2xl border border-slate-300 px-5 py-3 text-slate-900">Cancel / 取消</button> : null}
            </div>
          </form>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold mb-4">Inventory / 库存列表</h2>
          <div className="space-y-4">
            {items.length === 0 ? <p className="text-slate-600">No items yet. / 目前没有商品。</p> : null}
            {items.map((item) => (
              <article key={item.id} className="rounded-3xl border border-slate-200 p-4">
                <div className="flex gap-4">
                  {(item.imageData || item.imageUrl) ? <img src={item.imageData || item.imageUrl} alt={item.name} className="h-24 w-24 rounded-2xl object-cover" /> : <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">No image</div>}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{item.name}</h3>
                    <p className="text-sm text-slate-600">{item.width} × {item.height} × {item.length} / {item.price.toFixed(2)} USD</p>
                    <p className="text-sm text-slate-600">Stock: {item.stock}</p>
                  </div>
                </div>
                <div className="mt-4 flex gap-3">
                  <button type="button" onClick={() => handleEdit(item)} className="rounded-2xl border border-slate-300 px-4 py-2 text-slate-900">Edit / 编辑</button>
                  <button type="button" onClick={() => handleDelete(item.id)} className="rounded-2xl bg-red-600 px-4 py-2 text-white hover:bg-red-700">Delete / 删除</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
