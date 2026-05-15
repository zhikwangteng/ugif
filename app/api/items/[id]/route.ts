import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role || session.user.role !== "ADMIN") {
    return null;
  }
  return session;
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.pathname.split("/").pop();
  if (!id) return NextResponse.json({ error: "Item id required" }, { status: 400 });

  const item = await prisma.item.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });

  return NextResponse.json(item);
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.pathname.split("/").pop();
  if (!id) return NextResponse.json({ error: "Item id required" }, { status: 400 });

  const body = await req.json();
  const { name, width, height, length, price, stock, imageUrl, imageData } = body;

  const updated = await prisma.item.update({
    where: { id },
    data: {
      name: typeof name === "string" ? name.trim() : undefined,
      width: width ? Number(width) : undefined,
      height: height ? Number(height) : undefined,
      length: length ? Number(length) : undefined,
      price: price ? Number(price) : undefined,
      stock: stock != null ? Number(stock) : undefined,
      imageUrl: typeof imageUrl === "string" ? imageUrl.trim() : undefined,
      imageData: typeof imageData === "string" ? (imageData || null) : undefined,
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.pathname.split("/").pop();
  if (!id) return NextResponse.json({ error: "Item id required" }, { status: 400 });

  await prisma.item.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
