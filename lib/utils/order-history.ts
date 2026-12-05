import { ORDER_HISTORY_KEY } from "../constants";
import type { CartItem } from "./whatsapp";

export interface OrderHistoryEntry {
  id: string;
  completedAt: string;
  type: "restaurant" | "grocery";
  restaurantName: string;
  items: Array<Pick<CartItem, "id" | "name" | "price" | "quantity">>;
  deliveryFee: number;
  total: number | null;
  estimatedDelivery: string;
  groceryList?: string;
}

function isOrderHistoryEntry(entry: unknown): entry is OrderHistoryEntry {
  if (typeof entry !== "object" || entry === null) return false;
  const value = entry as Record<string, unknown>;
  return (
    typeof value.id === "string" &&
    typeof value.completedAt === "string" &&
    (value.type === "restaurant" || value.type === "grocery") &&
    typeof value.restaurantName === "string" &&
    Array.isArray(value.items) &&
    value.items.every((item: unknown) => {
      if (typeof item !== "object" || item === null) return false;
      const savedItem = item as Record<string, unknown>;
      return (
        typeof savedItem.id === "string" &&
        typeof savedItem.name === "string" &&
        typeof savedItem.price === "number" &&
        typeof savedItem.quantity === "number"
      );
    }) &&
    typeof value.deliveryFee === "number" &&
    (typeof value.total === "number" || value.total === null) &&
    typeof value.estimatedDelivery === "string" &&
    (value.groceryList === undefined || typeof value.groceryList === "string")
  );
}

export function readOrderHistory(): OrderHistoryEntry[] {
  const raw = localStorage.getItem(ORDER_HISTORY_KEY);
  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every(isOrderHistoryEntry)) {
    throw new Error("L’historique des commandes enregistré est invalide.");
  }

  return parsed;
}

export function writeOrderHistory(orders: OrderHistoryEntry[]): void {
  localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(orders));
}
