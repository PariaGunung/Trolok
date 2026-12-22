"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { formatDateTimeWib, formatRupiah } from "@/lib/format";
import type { OrderDTO } from "@/modules/orders/service";

interface ReceiptPrintViewProps {
  restaurantName: string;
  order: OrderDTO;
}

export function ReceiptPrintView({
  restaurantName,
  order,
}: ReceiptPrintViewProps) {
  const [paperWidth, setPaperWidth] = useState<"80mm" | "58mm">("80mm");

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-warm bg-surface p-4">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Monitor Order</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border-warm bg-cream p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setPaperWidth("80mm")}
              className={`rounded-md px-2.5 py-1 transition ${
                paperWidth === "80mm"
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Thermal 80mm
            </button>
            <button
              type="button"
              onClick={() => setPaperWidth("58mm")}
              className={`rounded-md px-2.5 py-1 transition ${
                paperWidth === "58mm"
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Thermal 58mm
            </button>
          </div>
          <button
            id="btn-print-receipt"
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Cetak Struk</span>
          </button>
        </div>
      </div>

      {/* Printable Thermal Receipt */}
      <article
        className={`print-sheet mx-auto rounded-2xl border border-border-warm bg-white p-6 font-mono text-xs text-black shadow-sm ${
          paperWidth === "80mm"
            ? "print-thermal-80 max-w-[320px]"
            : "print-thermal-58 max-w-[230px]"
        }`}
      >
        <header className="border-b border-dashed border-black/40 pb-3 text-center">
          <h1 className="text-base font-bold uppercase tracking-wide">
            {restaurantName}
          </h1>
          <p className="mt-1 text-[11px]">Struk Transaksi Resmi</p>
        </header>

        <dl className="space-y-1 border-b border-dashed border-black/40 py-3 text-[11px]">
          <div className="flex justify-between gap-2">
            <dt>No. Order</dt>
            <dd className="tabular-nums font-bold">{order.orderNumber}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Waktu</dt>
            <dd className="tabular-nums text-right">
              {formatDateTimeWib(order.createdAt)}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Kasir</dt>
            <dd className="text-right">{order.cashierName}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Status</dt>
            <dd className="font-bold">{order.status}</dd>
          </div>
          {order.note && (
            <div className="pt-1">
              <dt className="font-bold">Catatan:</dt>
              <dd>{order.note}</dd>
            </div>
          )}
        </dl>

        <ul className="space-y-2 border-b border-dashed border-black/40 py-3">
          {order.items.map((item) => (
            <li key={item.id} className="space-y-0.5">
              <p className="font-bold">{item.itemNameSnapshot}</p>
              <div className="flex justify-between gap-2 tabular-nums">
                <span>
                  {item.qty} x {formatRupiah(item.unitPriceSnapshot)}
                </span>
                <span className="font-semibold">
                  {formatRupiah(item.lineTotal)}
                </span>
              </div>
              {item.note && (
                <p className="text-[10px] italic">* {item.note}</p>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between border-b border-dashed border-black/40 py-3 text-sm font-bold tabular-nums">
          <span>TOTAL</span>
          <span>{formatRupiah(order.totalAmount)}</span>
        </div>

        <footer className="pt-3 text-center text-[10px]">
          <p>Terima kasih atas kunjungan Anda.</p>
          <p className="mt-0.5 opacity-75">
            Harga sesuai snapshot saat transaksi disimpan.
          </p>
        </footer>
      </article>
    </div>
  );
}
