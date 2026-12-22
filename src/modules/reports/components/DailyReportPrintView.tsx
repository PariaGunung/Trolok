"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";
import {
  formatDateLongWib,
  formatRupiah,
  formatTimeWib,
} from "@/lib/format";
import type { DailyReportDTO } from "@/modules/reports/service";

interface DailyReportPrintViewProps {
  restaurantName: string;
  report: DailyReportDTO;
}

export function DailyReportPrintView({
  restaurantName,
  report,
}: DailyReportPrintViewProps) {
  const router = useRouter();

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
          <input
            aria-label="Pilih tanggal rekap WIB"
            type="date"
            value={report.date}
            onChange={(e) => {
              if (e.target.value) {
                router.push(`/admin/print/daily?date=${e.target.value}`);
              }
            }}
            className="rounded-xl border border-border-warm bg-cream px-3 py-1.5 text-sm text-ink"
          />
          <button
            id="btn-print-daily"
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Cetak Rekap (A4)</span>
          </button>
        </div>
      </div>

      <article className="print-sheet print-a4 mx-auto max-w-4xl rounded-2xl border border-border-warm bg-white p-8 text-ink shadow-sm">
        <header className="flex flex-col justify-between gap-2 border-b-2 border-ink pb-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold">
              {restaurantName} — Rekap Order Harian
            </h1>
            <p className="mt-0.5 text-sm text-ink-muted">
              {formatDateLongWib(report.date)} (Asia/Jakarta / WIB)
            </p>
          </div>
          <p className="text-xs text-ink-muted">
            Perhitungan berbasis snapshot harga transaksi
          </p>
        </header>

        {/* Summary Numbers */}
        <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 print-break-inside-avoid">
          <div className="rounded-xl border border-border-warm p-3">
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">
              Total Order
            </p>
            <p className="mt-1 tabular-nums text-2xl font-bold">
              {report.totalOrders}
            </p>
          </div>
          <div className="rounded-xl border border-border-warm p-3">
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">
              Total Omzet
            </p>
            <p className="mt-1 tabular-nums text-2xl font-bold">
              {formatRupiah(report.totalRevenue)}
            </p>
          </div>
          <div className="rounded-xl border border-border-warm p-3">
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">
              Total Porsi
            </p>
            <p className="mt-1 tabular-nums text-2xl font-bold">
              {report.totalItemsSold}
            </p>
          </div>
          <div className="rounded-xl border border-border-warm p-3">
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">
              PAID / RECORDED
            </p>
            <p className="mt-1 tabular-nums text-lg font-bold">
              {report.paidOrdersCount} / {report.recordedOrdersCount}
            </p>
          </div>
        </section>

        {/* Item Recap */}
        <section className="mt-7 print-break-inside-avoid">
          <h2 className="text-sm font-bold uppercase tracking-wider text-ink">
            Ringkasan Penjualan per Menu
          </h2>
          {report.itemSummaries.length === 0 ? (
            <p className="mt-2 text-sm text-ink-muted">
              Tidak ada transaksi pada tanggal ini.
            </p>
          ) : (
            <table className="mt-2 w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-ink/30 text-ink-muted">
                  <th className="py-2 pr-3 font-semibold">Nama Menu (Snapshot)</th>
                  <th className="py-2 pr-3 text-right font-semibold">Qty</th>
                  <th className="py-2 text-right font-semibold">Pendapatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {report.itemSummaries.map((row) => (
                  <tr key={`${row.menuItemId}-${row.itemName}`}>
                    <td className="py-2 pr-3 font-medium">{row.itemName}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">
                      {row.totalQty}
                    </td>
                    <td className="py-2 text-right tabular-nums font-semibold">
                      {formatRupiah(row.totalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* Full Ledger */}
        <section className="mt-8">
          <h2 className="text-sm font-bold uppercase tracking-wider text-ink">
            Rincian Transaksi
          </h2>
          {report.orders.length === 0 ? (
            <p className="mt-2 text-sm text-ink-muted">
              Belum ada order tercatat.
            </p>
          ) : (
            <table className="mt-2 w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-ink/30 text-ink-muted">
                  <th className="py-2 pr-3 font-semibold">No. Order</th>
                  <th className="py-2 pr-3 font-semibold">Jam</th>
                  <th className="py-2 pr-3 font-semibold">Kasir</th>
                  <th className="py-2 pr-3 font-semibold">Item</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {report.orders.map((order) => (
                  <tr
                    key={order.id}
                    className="align-top print-break-inside-avoid"
                  >
                    <td className="py-2 pr-3 tabular-nums font-semibold">
                      {order.orderNumber}
                    </td>
                    <td className="py-2 pr-3 tabular-nums">
                      {formatTimeWib(order.createdAt)}
                    </td>
                    <td className="py-2 pr-3">{order.cashierName}</td>
                    <td className="py-2 pr-3">
                      {order.items
                        .map((i) => `${i.qty}x ${i.itemNameSnapshot}`)
                        .join(", ")}
                    </td>
                    <td className="py-2 pr-3 font-semibold">{order.status}</td>
                    <td className="py-2 text-right tabular-nums font-bold">
                      {formatRupiah(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink font-bold">
                  <td colSpan={5} className="py-2.5 pr-3 text-right uppercase">
                    Grand Total
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatRupiah(report.totalRevenue)}
                  </td>
                </tr>
              </tfoot>
            </table>
          )}
        </section>
      </article>
    </div>
  );
}
