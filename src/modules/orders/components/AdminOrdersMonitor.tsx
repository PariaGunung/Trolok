"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Printer,
  RefreshCw,
  ReceiptText,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
} from "lucide-react";
import {
  formatDateLongWib,
  formatDateTimeWib,
  formatRupiah,
} from "@/lib/format";
import type {
  CashierOptionDTO,
  PaginatedOrdersDTO,
} from "@/modules/orders/service";
import type { DailyReportDTO } from "@/modules/reports/service";

interface AdminOrdersMonitorProps {
  initialDateWib: string;
  initialOrdersData: PaginatedOrdersDTO;
  initialDailyReport: DailyReportDTO;
  staffOptions: CashierOptionDTO[];
}

interface OrdersResponse {
  data?: PaginatedOrdersDTO;
}

interface DailyResponse {
  data?: DailyReportDTO;
}

export function AdminOrdersMonitor({
  initialDateWib,
  initialOrdersData,
  initialDailyReport,
  staffOptions,
}: AdminOrdersMonitorProps) {
  const [dateFilter, setDateFilter] = useState<string>(initialDateWib);
  const [cashierFilter, setCashierFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"" | "PAID" | "RECORDED">(
    ""
  );
  const [page, setPage] = useState<number>(initialOrdersData.page);

  const [ordersData, setOrdersData] =
    useState<PaginatedOrdersDTO>(initialOrdersData);
  const [dailySummary, setDailySummary] =
    useState<DailyReportDTO>(initialDailyReport);
  const [loading, setLoading] = useState<boolean>(false);

  async function fetchData(params: {
    date: string;
    cashierId: string;
    status: "" | "PAID" | "RECORDED";
    targetPage: number;
  }): Promise<void> {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (params.date) qs.set("date", params.date);
      if (params.cashierId) qs.set("cashierId", params.cashierId);
      if (params.status) qs.set("status", params.status);
      qs.set("page", String(params.targetPage));
      qs.set("limit", "20");

      const [ordersRes, dailyRes] = await Promise.all([
        fetch(`/api/admin/orders?${qs.toString()}`, { cache: "no-store" }),
        fetch(
          `/api/admin/reports/daily${params.date ? `?date=${params.date}` : ""}`,
          { cache: "no-store" }
        ),
      ]);

      if (ordersRes.ok) {
        const ordersJson = (await ordersRes.json()) as OrdersResponse;
        if (ordersJson.data) {
          setOrdersData(ordersJson.data);
          setPage(ordersJson.data.page);
        }
      }
      if (dailyRes.ok) {
        const dailyJson = (await dailyRes.json()) as DailyResponse;
        if (dailyJson.data) {
          setDailySummary(dailyJson.data);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  const effectivePrintDate = dateFilter || initialDateWib;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Monitor Order
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Ringkasan dan daftar transaksi tercatat (zona waktu Asia/Jakarta / WIB).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/menu"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3.5 py-2 text-sm font-semibold text-ink transition hover:bg-linen"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>Kelola Menu &amp; Harga</span>
          </Link>
          <Link
            id="link-print-daily"
            href={`/admin/print/daily?date=${effectivePrintDate}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Cetak Rekap Harian</span>
          </Link>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border-warm bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Total Order ({effectivePrintDate})
          </p>
          <p className="mt-1.5 tabular-nums font-display text-3xl font-semibold text-ink">
            {dailySummary.totalOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Omzet Harian (Snapshot)
          </p>
          <p className="mt-1.5 tabular-nums font-display text-3xl font-semibold text-brand">
            {formatRupiah(dailySummary.totalRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Total Porsi Terjual
          </p>
          <p className="mt-1.5 tabular-nums font-display text-3xl font-semibold text-ink">
            {dailySummary.totalItemsSold}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Status Order
          </p>
          <p className="mt-2 tabular-nums text-sm font-semibold text-basil">
            {dailySummary.paidOrdersCount} PAID
            <span className="mx-2 text-border-warm">|</span>
            <span className="text-amber-deep">
              {dailySummary.recordedOrdersCount} RECORDED
            </span>
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            {formatDateLongWib(effectivePrintDate)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-border-warm bg-surface p-4">
        <div>
          <label
            htmlFor="admin-filter-date"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            Tanggal (WIB)
          </label>
          <input
            id="admin-filter-date"
            type="date"
            value={dateFilter}
            onChange={(e) => {
              const nextDate = e.target.value;
              setDateFilter(nextDate);
              void fetchData({
                date: nextDate,
                cashierId: cashierFilter,
                status: statusFilter,
                targetPage: 1,
              });
            }}
            className="rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-filter-cashier"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            Kasir / Staff
          </label>
          <select
            id="admin-filter-cashier"
            value={cashierFilter}
            onChange={(e) => {
              const nextCashier = e.target.value;
              setCashierFilter(nextCashier);
              void fetchData({
                date: dateFilter,
                cashierId: nextCashier,
                status: statusFilter,
                targetPage: 1,
              });
            }}
            className="rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
          >
            <option value="">Semua Kasir</option>
            {staffOptions.map((staff) => (
              <option key={staff.id} value={staff.id}>
                {staff.name} ({staff.role})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="admin-filter-status"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            Status
          </label>
          <select
            id="admin-filter-status"
            value={statusFilter}
            onChange={(e) => {
              const nextStatus = e.target.value as "" | "PAID" | "RECORDED";
              setStatusFilter(nextStatus);
              void fetchData({
                date: dateFilter,
                cashierId: cashierFilter,
                status: nextStatus,
                targetPage: 1,
              });
            }}
            className="rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
          >
            <option value="">Semua Status</option>
            <option value="PAID">PAID</option>
            <option value="RECORDED">RECORDED</option>
          </select>
        </div>

        <button
          id="btn-admin-refresh-orders"
          type="button"
          disabled={loading}
          onClick={() =>
            void fetchData({
              date: dateFilter,
              cashierId: cashierFilter,
              status: statusFilter,
              targetPage: page,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-cream px-3.5 py-2 text-sm font-medium text-ink transition hover:bg-linen disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Muat Ulang</span>
        </button>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-border-warm bg-surface p-5">
        {ordersData.items.length === 0 ? (
          <div className="py-12 text-center text-sm text-ink-muted">
            Tidak ada order ditemukan untuk filter yang dipilih.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-warm text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2.5 pr-4 font-semibold">No. Order</th>
                  <th className="py-2.5 pr-4 font-semibold">Waktu (WIB)</th>
                  <th className="py-2.5 pr-4 font-semibold">Kasir</th>
                  <th className="py-2.5 pr-4 font-semibold">Daftar Item (Snapshot)</th>
                  <th className="py-2.5 pr-4 font-semibold">Status</th>
                  <th className="py-2.5 pr-4 text-right font-semibold">Total</th>
                  <th className="py-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/70">
                {ordersData.items.map((order) => (
                  <tr key={order.id} className="align-top hover:bg-cream/50">
                    <td className="py-3.5 pr-4 tabular-nums font-semibold text-ink">
                      {order.orderNumber}
                      {order.note && (
                        <p className="mt-0.5 text-xs font-normal text-ink-muted">
                          {order.note}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 tabular-nums text-xs text-ink-muted">
                      {formatDateTimeWib(order.createdAt)}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium text-ink">
                      {order.cashierName}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-ink">
                      <ul className="space-y-1">
                        {order.items.map((item) => (
                          <li key={item.id}>
                            <span className="font-medium">
                              {item.qty}x {item.itemNameSnapshot}
                            </span>{" "}
                            <span className="tabular-nums text-ink-muted">
                              @ {formatRupiah(item.unitPriceSnapshot)}
                            </span>
                            {item.note && (
                              <span className="block italic text-ink-muted">
                                Catatan: {item.note}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          order.status === "PAID"
                            ? "bg-basil-soft text-basil"
                            : "bg-amber-soft text-amber-deep"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-right tabular-nums font-bold text-ink">
                      {formatRupiah(order.totalAmount)}
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        href={`/admin/print/orders/${order.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border-warm bg-cream px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand hover:bg-brand-soft hover:text-brand"
                      >
                        <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cetak Struk</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {ordersData.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-border-warm pt-4 text-xs text-ink-muted">
            <span>
              Halaman {ordersData.page} dari {ordersData.totalPages} (total{" "}
              {ordersData.total} order)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() =>
                  void fetchData({
                    date: dateFilter,
                    cashierId: cashierFilter,
                    status: statusFilter,
                    targetPage: page - 1,
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border-warm px-2.5 py-1.5 font-medium text-ink disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sebelumnya</span>
              </button>
              <button
                type="button"
                disabled={page >= ordersData.totalPages || loading}
                onClick={() =>
                  void fetchData({
                    date: dateFilter,
                    cashierId: cashierFilter,
                    status: statusFilter,
                    targetPage: page + 1,
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border-warm px-2.5 py-1.5 font-medium text-ink disabled:opacity-40"
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
