import { prisma } from "@/lib/prisma";
import { getSettings, requirePage } from "@/lib/auth";
import { OrdersClient } from "./client";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requirePage();
  const { q } = await searchParams;
  const [orders, settings] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
      include: {
        cashier: { select: { name: true } },
        customer: { select: { name: true } },
        items: true,
      },
    }),
    getSettings(),
  ]);

  return (
    <OrdersClient
      initialQuery={q ?? ""}
      canVoid={user.role === "ADMIN" || user.role === "MANAGER"}
      settings={settings}
      orders={orders.map((o) => ({
        id: o.id, code: o.code, createdAt: o.createdAt.toISOString(), cashier: o.cashier.name,
        customer: o.customer?.name ?? null, orderType: o.orderType, subtotal: o.subtotal,
        discount: o.discount, tax: o.tax, service: o.service, total: o.total,
        paymentMethod: o.paymentMethod, amountPaid: o.amountPaid, change: o.change,
        status: o.status, note: o.note,
        items: o.items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price, subtotal: i.subtotal, options: i.options, note: i.note })),
      }))}
    />
  );
}
