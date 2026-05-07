import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Clear existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.item.deleteMany();
  await prisma.giftBox.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@ugift.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin user created:", admin.email);

  // Create test users
  const userPassword = await bcrypt.hash("user123", 10);
  const testUsers = await Promise.all(
    ["user1@ugift.com", "user2@ugift.com", "user3@ugift.com"].map((email) =>
      prisma.user.create({
        data: {
          name: email.split("@")[0],
          email,
          password: userPassword,
          role: "USER",
        },
      })
    )
  );
  console.log(`✅ ${testUsers.length} test users created`);

  // Create gift boxes
  const giftBoxes = await Promise.all([
    prisma.giftBox.create({
      data: {
        name: "Small Gift Box / 小礼盒",
        width: 20,
        height: 15,
        length: 25,
        price: 19.99,
        imageUrl: "https://via.placeholder.com/200?text=Small+Box",
      },
    }),
    prisma.giftBox.create({
      data: {
        name: "Medium Gift Box / 中等礼盒",
        width: 30,
        height: 25,
        length: 35,
        price: 29.99,
        imageUrl: "https://via.placeholder.com/200?text=Medium+Box",
      },
    }),
    prisma.giftBox.create({
      data: {
        name: "Large Gift Box / 大礼盒",
        width: 40,
        height: 35,
        length: 50,
        price: 49.99,
        imageUrl: "https://via.placeholder.com/200?text=Large+Box",
      },
    }),
  ]);
  console.log(`✅ ${giftBoxes.length} gift boxes created`);

  // Create items
  const items = await Promise.all([
    prisma.item.create({
      data: {
        name: "Luxury Chocolate / 高级巧克力",
        width: 10,
        height: 8,
        length: 12,
        price: 9.99,
        stock: 50,
        imageUrl: "https://via.placeholder.com/200?text=Chocolate",
      },
    }),
    prisma.item.create({
      data: {
        name: "Premium Tea / 顶级茶叶",
        width: 8,
        height: 10,
        length: 8,
        price: 14.99,
        stock: 40,
        imageUrl: "https://via.placeholder.com/200?text=Tea",
      },
    }),
    prisma.item.create({
      data: {
        name: "Scented Candle / 香薰蜡烛",
        width: 7,
        height: 10,
        length: 7,
        price: 12.99,
        stock: 60,
        imageUrl: "https://via.placeholder.com/200?text=Candle",
      },
    }),
    prisma.item.create({
      data: {
        name: "Wine Bottle / 葡萄酒",
        width: 8,
        height: 25,
        length: 8,
        price: 24.99,
        stock: 30,
        imageUrl: "https://via.placeholder.com/200?text=Wine",
      },
    }),
    prisma.item.create({
      data: {
        name: "Honey Jar / 蜂蜜罐",
        width: 10,
        height: 12,
        length: 10,
        price: 8.99,
        stock: 45,
        imageUrl: "https://via.placeholder.com/200?text=Honey",
      },
    }),
    prisma.item.create({
      data: {
        name: "Bath Bombs / 浴弹",
        width: 6,
        height: 6,
        length: 6,
        price: 6.99,
        stock: 70,
        imageUrl: "https://via.placeholder.com/200?text=Bath+Bombs",
      },
    }),
    prisma.item.create({
      data: {
        name: "Coffee Beans / 咖啡豆",
        width: 8,
        height: 12,
        length: 8,
        price: 11.99,
        stock: 50,
        imageUrl: "https://via.placeholder.com/200?text=Coffee",
      },
    }),
    prisma.item.create({
      data: {
        name: "Perfume / 香水",
        width: 6,
        height: 15,
        length: 6,
        price: 19.99,
        stock: 35,
        imageUrl: "https://via.placeholder.com/200?text=Perfume",
      },
    }),
    prisma.item.create({
      data: {
        name: "Notebook / 笔记本",
        width: 15,
        height: 1,
        length: 20,
        price: 5.99,
        stock: 80,
        imageUrl: "https://via.placeholder.com/200?text=Notebook",
      },
    }),
    prisma.item.create({
      data: {
        name: "Pen Set / 笔套装",
        width: 5,
        height: 20,
        length: 3,
        price: 7.99,
        stock: 60,
        imageUrl: "https://via.placeholder.com/200?text=Pen+Set",
      },
    }),
    prisma.item.create({
      data: {
        name: "Soap Bar / 手工皂",
        width: 8,
        height: 4,
        length: 10,
        price: 4.99,
        stock: 100,
        imageUrl: "https://via.placeholder.com/200?text=Soap",
      },
    }),
    prisma.item.create({
      data: {
        name: "Mug Cup / 马克杯",
        width: 10,
        height: 12,
        length: 10,
        price: 9.99,
        stock: 55,
        imageUrl: "https://via.placeholder.com/200?text=Mug",
      },
    }),
  ]);
  console.log(`✅ ${items.length} items created`);

  console.log("✨ Database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
