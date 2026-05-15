export type UserRole = "USER" | "ADMIN";

export type GiftBox = {
  id: string;
  name: string;
  width: number;
  height: number;
  length: number;
  price: number;
  imageUrl?: string;
  imageData?: string;
  createdAt?: string;
};

export type Item = {
  id: string;
  name: string;
  width: number;
  height: number;
  length: number;
  price: number;
  stock: number;
  imageUrl?: string;
  imageData?: string;
  createdAt?: string;
};

export type CartItem = {
  itemId: string;
  quantity: number;
};

export type CartState = {
  giftBoxId: string | null;
  items: CartItem[];
};

export type OrderStatus = "PENDING" | "PAID" | "PACKING" | "SHIPPED" | "COMPLETED";

export type OrderItem = {
  id: string;
  itemId: string;
  quantity: number;
  item: Item;
};

export type Order = {
  id: string;
  userId: string;
  giftBox: GiftBox;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  message?: string;
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
};
