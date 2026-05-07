import type { CartItem, GiftBox, Item } from "@/types/models";

export function getBoxVolume(box: GiftBox) {
  return box.width * box.height * box.length;
}

export function getItemVolume(item: Item) {
  return item.width * item.height * item.length;
}

export function getTotalItemVolume(items: Item[], cartItems: CartItem[]) {
  return cartItems.reduce((total, cartItem) => {
    const item = items.find((current) => current.id === cartItem.itemId);
    if (!item) return total;
    return total + getItemVolume(item) * cartItem.quantity;
  }, 0);
}

export function getUsagePercentage(box: GiftBox, items: Item[], cartItems: CartItem[]) {
  const boxVolume = getBoxVolume(box);
  if (!boxVolume) return 0;
  return Math.min(100, Math.round((getTotalItemVolume(items, cartItems) / boxVolume) * 100));
}
