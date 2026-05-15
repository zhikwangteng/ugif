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

export async function GET() {
  const giftboxes = await prisma.giftBox.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(giftboxes);
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, width, height, length, price, imageUrl, imageData } = body;

  if (!name || typeof name !== "string" || !width || !height || !length || !price) {
    return NextResponse.json({ error: "Missing required gift box fields" }, { status: 400 });
  }

  const giftbox = await prisma.giftBox.create({
    data: {
      name: name.trim(),
      width: Number(width),
      height: Number(height),
      length: Number(length),
      price: Number(price),
      imageUrl: imageUrl?.trim() || "",
      imageData: typeof imageData === "string" && imageData ? imageData : null,
    },
  });

  return NextResponse.json(giftbox, { status: 201 });
}
