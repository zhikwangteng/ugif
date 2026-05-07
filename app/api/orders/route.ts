import { NextRequest, NextResponse } from "next/server";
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

  const isAdmin = session.user.role === "ADMIN";
  const orders = await prisma.order.findMany({
    where: isAdmin ? undefined : { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      giftBox: true,
      items: {
        include: {
          item: true,
        },
      },
      user: isAdmin ? true : false,
    },
  });

  return NextResponse.json(orders);
}

export async function POST(req: NextRequest) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { recipientName, recipientPhone, recipientAddress, message, giftBoxId, items } = body;

  if (!recipientName || !recipientPhone || !recipientAddress || !giftBoxId || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Missing required order fields" }, { status: 400 });
  }

  const giftBox = await prisma.giftBox.findUnique({ where: { id: giftBoxId } });
  if (!giftBox) {
    return NextResponse.json({ error: "Selected gift box not found" }, { status: 404 });
  }

  const orders = items.reduce<Record<string, number>>((acc, item) => {
    if (!item?.itemId || !item?.quantity || item.quantity <= 0) return acc;
    acc[item.itemId] = (acc[item.itemId] || 0) + Number(item.quantity);
    return acc;
  }, {});

  if (Object.keys(orders).length === 0) {
    return NextResponse.json({ error: "No items in cart" }, { status: 400 });
  }

  const uniqueItems = await prisma.item.findMany({ where: { id: { in: Object.keys(orders) } } });
  if (uniqueItems.length !== Object.keys(orders).length) {
    return NextResponse.json({ error: "Some items are invalid" }, { status: 400 });
  }

  let totalItemVolume = 0;
  let totalPrice = giftBox.price;

  const orderItemsData = uniqueItems.map((item) => {
    const quantity = orders[item.id];
    if (item.stock < quantity) {
      throw new Error(`Insufficient stock for item ${item.name}`);
    }
    const itemVolume = item.width * item.height * item.length;
    totalItemVolume += itemVolume * quantity;
    totalPrice += item.price * quantity;
    return {
      itemId: item.id,
      quantity,
    };
  });

  const boxVolume = giftBox.width * giftBox.height * giftBox.length;
  if (totalItemVolume > boxVolume) {
    return NextResponse.json({ error: "Total item volume exceeds gift box capacity" }, { status: 400 });
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          userId: session.user.id,
          giftBoxId,
          recipientName: recipientName.trim(),
          recipientPhone: recipientPhone.trim(),
          recipientAddress: recipientAddress.trim(),
          message: message?.trim() || "",
          totalPrice,
          status: "PENDING",
          items: {
            create: orderItemsData.map((orderItem) => ({
              itemId: orderItem.itemId,
              quantity: orderItem.quantity,
            })),
          },
        },
      });

      await Promise.all(
        uniqueItems.map((item) =>
          tx.item.update({
            where: { id: item.id },
            data: { stock: item.stock - orders[item.id] },
          })
        )
      );

      return createdOrder;
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create order" }, { status: 500 });
  }
}
