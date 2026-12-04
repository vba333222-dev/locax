import { REFERENCE } from "./reference";

/** Orders created or opened in this browser. Reference and time only: no amounts, names or payout details. */
export type DeviceOrder = { reference: string; createdAt: number };

const KEY = "locax.orders";
const MAX = 10;

export function listOrders(): DeviceOrder[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((o): o is DeviceOrder => typeof o?.reference === "string" && REFERENCE.test(o.reference) && typeof o.createdAt === "number")
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

function save(list: DeviceOrder[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* storage blocked or full: the list is a convenience, never an error */
  }
}

export function rememberOrder(reference: string, now = Date.now()): void {
  if (!REFERENCE.test(reference)) return;
  const prev = listOrders().find((o) => o.reference === reference);
  const rest = listOrders().filter((o) => o.reference !== reference);
  save([{ reference, createdAt: Math.max(now, prev?.createdAt ?? 0) }, ...rest].sort((a, b) => b.createdAt - a.createdAt));
}

export function forgetOrder(reference: string): void {
  save(listOrders().filter((o) => o.reference !== reference));
}
