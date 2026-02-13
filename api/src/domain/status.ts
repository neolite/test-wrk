export type OrderStatus = "new" | "processed" | "canceled";

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  if (from === "new") return to === "processed" || to === "canceled";
  if (from === "processed") return to === "canceled";
  return false;
}