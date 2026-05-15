import { NextRequest, NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return null;
  }
  return session;
}

export async function GET(req: NextRequest) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.pathname.split("/").pop();
  if (!id) {
    return NextResponse.json({ error: "Order id required" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      giftBox: true,
      items: { include: { item: true } },
      user: true,
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (session.user.role !== "ADMIN" && order.userId !== session.user.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(order);
}

export async function PATCH(req: NextRequest) {
  const session = await requireSession();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.pathname.split("/").pop();
  if (!id) {
    return NextResponse.json({ error: "Order id required" }, { status: 400 });
  }

  const body = await req.json();
  const { status } = body;
  if (!status || typeof status !== "string") {
    return NextResponse.json({ error: "Order status required" }, { status: 400 });
  }

  const validStatus = ["PENDING", "PAID", "PACKING", "SHIPPED", "COMPLETED"];
  if (!validStatus.includes(status)) {
    return NextResponse.json({ error: "Invalid order status" }, { status: 400 });
  }

  const updatedOrder = await prisma.order.update({
    where: { id },
    data: { status: status as OrderStatus },
  });

  return NextResponse.json(updatedOrder);
}
