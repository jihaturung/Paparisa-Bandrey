"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, Eye, Printer, ReceiptText, Search } from "lucide-react";
import { ConfirmDialog, EmptyState, Modal, PageHeader, useToast } from "@/components/ui";
import { ReceiptView, type Receipt } from "@/components/receipt";
import { cn, fmtDateTime, PAYMENT_LABEL, rupiah } from "@/lib/format";
import type { StoreSettings } from "@/lib/auth";
import { voidOrderAction } from "./actions";

type OrderRow = Receipt & { id: string; status: string };

export function OrdersClient({ orders, settings, canVoid, initialQuery }: { orders: OrderRow[]; settings: StoreSettings; canVoid: boolean; initialQuery: string }) {
  const toast = useToast();
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [status, setStatus] = useState("ALL");
  const [method, setMethod] = useState("ALL");
  const [selected, setSelected] = useState<OrderRow | null>(null);
  const [voiding, setVoiding] = useState<OrderRow | null>(null);
  const [pending, start] = useTransition();

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return orders.filter((o) =>
      (status === "ALL" || o.status === status) &&
      (method === "ALL" || o.paymentMethod === method) &&
      (!term || o.code.toLowerCase().includes(term) || o.cashier.toLowerCase().includes(term) || o.customer?.toLowerCase().includes(term))
    );
  }, [orders, q, status, method]);

  const onVoid = () => {
    if (!voiding) return;
    start(async () => {
      const res = await voidOrderAction(voiding.id);
      if ("error" in res && res.error) toast("error", res.error);
      else { toast("success", `Order ${voiding.code} dibatalkan`, "Stok produk telah dikembalikan."); setVoiding(null); setSelected(null); router.refresh(); }
    });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">
      <PageHeader title="Orders" subtitle="Riwayat transaksi penjualan dan cetak ulang struk." />

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-cream-200 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-stone-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari no. order, kasir, pelanggan…" className="input pl-9" />
          </div>
          <select value={method} onChange={(e) => setMethod(e.target.value)} className="input sm:w-44">
            <option value="ALL">Semua Metode</option>
            <option value="CASH">Tunai</option>
            <option value="QRIS">QRIS</option>
            <option value="DEBIT">Kartu Debit</option>
            <option value="TRANSFER">Transfer Bank</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input sm:w-40">
            <option value="ALL">Semua Status</option>
            <option value="PAID">Paid</option>
            <option value="VOID">Void</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={ReceiptText} title="Belum ada transaksi" message="Transaksi yang sesuai filter akan tampil di sini." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px]">
              <thead className="bg-cream-50 border-b border-cream-200">
                <tr><th className="th">No. Order</th><th className="th">Waktu</th><th className="th">Kasir / Pelanggan</th><th className="th">Metode</th><th className="th">Status</th><th className="th text-right">Total</th><th className="th text-right">Aksi</th></tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o.id} className="border-b border-cream-100 last:border-0 hover:bg-cream-50/60 transition">
                    <td className="td">
                      <p className="font-bold text-forest-900 whitespace-nowrap">{o.code}</p>
                      <p className="text-xs text-stone-500">{o.items.reduce((a, b) => a + b.quantity, 0)} item · {o.orderType === "TAKE_AWAY" ? "Take Away" : "Dine In"}</p>
                    </td>
                    <td className="td text-xs">{fmtDateTime(o.createdAt)}</td>
                    <td className="td">
                      <p className="font-medium text-forest-900">{o.cashier}</p>
                      {o.customer && <p className="text-xs text-stone-500">{o.customer}</p>}
                    </td>
                    <td className="td"><span className="chip bg-teal-50 text-teal-700">{PAYMENT_LABEL[o.paymentMethod]}</span></td>
                    <td className="td">
                      <span className={cn("chip", o.status === "PAID" ? "bg-forest-50 text-forest-700" : "bg-red-50 text-red-600")}>
                        {o.status}
                      </span>
                    </td>
                    <td className="td text-right font-bold text-forest-900">{rupiah(o.total)}</td>
                    <td className="td text-right">
                      <button onClick={() => setSelected(o)} className="btn-outline h-8 px-2.5 text-xs"><Eye className="size-3.5" />Detail</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.code} subtitle={selected ? fmtDateTime(selected.createdAt) : ""} size="sm">
        {selected && (
          <div>
            <ReceiptView r={selected} settings={settings} />
            <div className="flex gap-2 mt-5">
              <button onClick={() => window.print()} className="btn-primary flex-1"><Printer className="size-4" />Cetak Struk</button>
              {canVoid && selected.status === "PAID" && (
                <button onClick={() => setVoiding(selected)} className="btn-outline text-red-600 border-red-200 hover:bg-red-50"><Ban className="size-4" />Void</button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!voiding} onClose={() => setVoiding(null)} onConfirm={onVoid} danger loading={pending}
        title={`Batalkan order ${voiding?.code}?`} message="Status order akan menjadi VOID dan stok produk akan dikembalikan." confirmLabel="Ya, Batalkan" />
    </div>
  );
}
