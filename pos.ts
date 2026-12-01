// Shared POS definitions (client + server)

export const DRINK_OPTIONS = {
  temp: { label: "Suhu", choices: [{ v: "Hot", l: "Hot" }, { v: "Iced", l: "Iced" }] },
  size: { label: "Ukuran", choices: [{ v: "Regular", l: "Regular" }, { v: "Large", l: "Large", add: 5000 }] },
  sugar: { label: "Gula", choices: [{ v: "Less", l: "Less" }, { v: "Normal", l: "Normal" }, { v: "Extra", l: "Extra" }] },
} as const;

export type DrinkOpts = { temp: string; size: string; sugar: string };
export const DEFAULT_OPTS: DrinkOpts = { temp: "Iced", size: "Regular", sugar: "Normal" };

export const optionSurcharge = (o?: DrinkOpts | null) => (o?.size === "Large" ? 5000 : 0);
export const optionLabel = (o?: DrinkOpts | null) => (o ? `${o.temp} · ${o.size} · ${o.sugar} sugar` : "");

export const PAYMENT_METHODS = ["CASH", "QRIS", "DEBIT", "TRANSFER"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export type CheckoutItem = { productId: string; quantity: number; options?: DrinkOpts | null; note?: string };
export type CheckoutInput = {
  items: CheckoutItem[];
  discountType: "PERCENT" | "AMOUNT";
  discountValue: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  customerId?: string | null;
  orderType: "DINE_IN" | "TAKE_AWAY";
  note?: string;
};

export function computeTotals(subtotal: number, discountType: "PERCENT" | "AMOUNT", discountValue: number, taxRate: number, serviceRate: number) {
  const raw = discountType === "PERCENT" ? Math.round((subtotal * Math.min(Math.max(discountValue, 0), 100)) / 100) : Math.round(Math.max(discountValue, 0));
  const discount = Math.min(raw, subtotal);
  const base = subtotal - discount;
  const service = Math.round((base * serviceRate) / 100);
  const tax = Math.round(((base + service) * taxRate) / 100);
  return { subtotal, discount, service, tax, total: base + service + tax };
}
