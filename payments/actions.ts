"use server";

import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export async function savePaymentSettingsAction(fd: FormData) {
  try {
    await requireUser(["ADMIN"]);
    const payCash = fd.get("payCash") === "true";
    const payQris = fd.get("payQris") === "true";
    const payDebit = fd.get("payDebit") === "true";
    const payTransfer = fd.get("payTransfer") === "true";
    if (!payCash && !payQris && !payDebit && !payTransfer) {
      return { error: "Minimal satu metode pembayaran harus aktif." };
    }

    const entries: [string, string][] = [
      ["payCash", String(payCash)],
      ["payQris", String(payQris)],
      ["payDebit", String(payDebit)],
      ["payTransfer", String(payTransfer)],
      ["qrisMerchantName", String(fd.get("qrisMerchantName") || "").trim() || "Paparisa Coffee"],
      ["bankName", String(fd.get("bankName") || "").trim()],
      ["bankAccountNumber", String(fd.get("bankAccountNumber") || "").trim()],
      ["bankAccountHolder", String(fd.get("bankAccountHolder") || "").trim()],
      ["ewalletProvider", String(fd.get("ewalletProvider") || "").trim()],
      ["ewalletNumber", String(fd.get("ewalletNumber") || "").trim()],
      ["openingCashFloat", String(Math.max(0, Math.round(Number(fd.get("openingCashFloat") || 0))))],
    ];

    const file = fd.get("qrisFile");
    if (file instanceof File && file.size > 0) {
      const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
      const filename = `qris-${Date.now()}.${ext}`;
      const dir = path.join(process.cwd(), "public", "uploads");
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
      entries.push(["qrisImage", `/uploads/${filename}`]);
    } else if (fd.get("removeQrisImage") === "true") {
      entries.push(["qrisImage", ""]);
    }

    await prisma.$transaction(
      entries.map(([key, value]) => prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } }))
    );
    revalidatePath("/", "layout");
    return { ok: true as const };
  } catch {
    return { error: "Gagal menyimpan pengaturan pembayaran." };
  }
}
