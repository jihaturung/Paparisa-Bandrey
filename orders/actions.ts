"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { MGMT } from "@/lib/nav";

export async function voidOrderAction(id: string) {
  try {
    const user = await requireUser(MGMT);
    const order = await prisma.order.findUnique({ where: { id }, include: { items: { include: { product: true } } } });
    if (!order) return { error: "Order tidak ditemukan." };
    if (order.status === "VOID") return { error: "Order sudah dibatalkan." };

    await prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { id }, data: { status: "VOID" } });
      for (const it of order.items) {
        if (it.product.trackStock) {
          await tx.product.update({ where: { id: it.productId }, data: { stock: { increment: it.quantity } } });
          await tx.stockMovement.create({ data: { productId: it.productId, type: "VOID", quantity: it.quantity, note: `Void ${order.code}`, userId: user.id } });
        }
      }
    });
    revalidatePath("/", "layout");
    return { ok: true as const };
  } catch {
    return { error: "Gagal membatalkan order." };
  }
}
