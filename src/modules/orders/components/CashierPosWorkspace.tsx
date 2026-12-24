"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import {
  formatDateLongWib,
  formatRupiah,
  formatTimeWib,
} from "@/lib/format";
import type { MenuItemDTO, PublicCategoryDTO } from "@/modules/menu/types";
import type { OrderDTO } from "@/modules/orders/service";

interface DraftLine {
  key: string;
  menuItemId: string;
  name: string;
  pricePreview: number;
  qty: number;
  note: string;
}

interface CashierPosWorkspaceProps {
  initialCategories: PublicCategoryDTO[];
  initialMenuItems: MenuItemDTO[];
  initialOrders: OrderDTO[];
  shiftDateWib: string;
  cashierName: string;
}

interface CreateOrderApiResponse {
  data?: {
    order: OrderDTO;
    replayed: boolean;
  };
  error?: {
    code: string;
    message: string;
    details?: {
      unavailableItems?: Array<{ id: string; name: string }>;
    };
  };
}

interface MenuApiResponse {
  data?: {
    categories: PublicCategoryDTO[];
    items: MenuItemDTO[];
  };
}

interface OrdersApiResponse {
  data?: {
    date: string;
    orders: OrderDTO[];
  };
}

function newDraftKey(): string {
  return crypto.randomUUID();
}

export function CashierPosWorkspace({
  initialCategories,
  initialMenuItems,
  initialOrders,
  shiftDateWib,
  cashierName,
}: CashierPosWorkspaceProps) {
  const [categories, setCategories] =
    useState<PublicCategoryDTO[]>(initialCategories);
  const [menuItems, setMenuItems] = useState<MenuItemDTO[]>(initialMenuItems);
  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);

  const [activeSlug, setActiveSlug] = useState<string>("semua");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [refreshingMenu, setRefreshingMenu] = useState<boolean>(false);

  const [draftLines, setDraftLines] = useState<DraftLine[]>([]);
  const [orderNote, setOrderNote] = useState<string>("");
  const [orderStatus, setOrderStatus] = useState<"PAID" | "RECORDED">("PAID");
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    newDraftKey()
  );

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<{
    orderNumber: string;
    totalAmount: number;
    replayed: boolean;
  } | null>(null);

  const filteredMenuItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchCat =
        activeSlug === "semua" || item.categorySlug === activeSlug;
      const matchQuery =
        q.length === 0 ||
        item.name.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [menuItems, activeSlug, searchQuery]);

  const draftEstimate = useMemo(() => {
    return draftLines.reduce(
      (sum, line) => sum + line.pricePreview * line.qty,
      0
    );
  }, [draftLines]);

  const totalDraftQty = useMemo(() => {
    return draftLines.reduce((sum, line) => sum + line.qty, 0);
  }, [draftLines]);

  async function refreshMenuAndPrices(): Promise<void> {
    setRefreshingMenu(true);
    try {
      const res = await fetch("/api/cashier/menu", { cache: "no-store" });
      if (!res.ok) return;
      const payload = (await res.json()) as MenuApiResponse;
      if (!payload.data) return;
      setCategories(payload.data.categories);
      setMenuItems(payload.data.items);

      // Update preview prices/names in draft so cashier immediately sees changes
      const latestMap = new Map(payload.data.items.map((m) => [m.id, m]));
      setDraftLines((prev) =>
        prev.map((line) => {
          const latest = latestMap.get(line.menuItemId);
          return latest
            ? { ...line, name: latest.name, pricePreview: latest.price }
            : line;
        })
      );
    } finally {
      setRefreshingMenu(false);
    }
  }

  async function refreshOrders(): Promise<void> {
    const res = await fetch(`/api/cashier/orders?date=${shiftDateWib}`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const payload = (await res.json()) as OrdersApiResponse;
    if (payload.data) {
      setOrders(payload.data.orders);
    }
  }

  function addItemToDraft(item: MenuItemDTO): void {
    if (!item.isAvailable) return;
    setErrorBanner(null);
    setSuccessBanner(null);

    setDraftLines((prev) => {
      const existingIndex = prev.findIndex(
        (line) => line.menuItemId === item.id && line.note.trim().length === 0
      );
      if (existingIndex >= 0) {
        return prev.map((line, idx) =>
          idx === existingIndex
            ? { ...line, qty: Math.min(99, line.qty + 1) }
            : line
        );
      }
      return [
        ...prev,
        {
          key: newDraftKey(),
          menuItemId: item.id,
          name: item.name,
          pricePreview: item.price,
          qty: 1,
          note: "",
        },
      ];
    });
  }

  function updateLineQty(lineKey: string, delta: number): void {
    setDraftLines((prev) =>
      prev
        .map((line) =>
          line.key === lineKey
            ? { ...line, qty: Math.min(99, line.qty + delta) }
            : line
        )
        .filter((line) => line.qty > 0)
    );
  }

  function updateLineNote(lineKey: string, note: string): void {
    setDraftLines((prev) =>
      prev.map((line) => (line.key === lineKey ? { ...line, note } : line))
    );
  }

  function removeLine(lineKey: string): void {
    setDraftLines((prev) => prev.filter((line) => line.key !== lineKey));
  }

  function resetDraft(): void {
    setDraftLines([]);
    setOrderNote("");
    setOrderStatus("PAID");
    setIdempotencyKey(newDraftKey());
    setErrorBanner(null);
  }

  async function handleSaveOrder(): Promise<void> {
    if (submitting || draftLines.length === 0) return;

    setSubmitting(true);
    setErrorBanner(null);
    setSuccessBanner(null);

    try {
      const response = await fetch("/api/cashier/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          status: orderStatus,
          ...(orderNote.trim().length > 0 ? { note: orderNote.trim() } : {}),
          items: draftLines.map((line) => ({
            menuItemId: line.menuItemId,
            qty: line.qty,
            ...(line.note.trim().length > 0 ? { note: line.note.trim() } : {}),
          })),
        }),
      });

      const payload = (await response.json()) as CreateOrderApiResponse;

      if (!response.ok || !payload.data) {
        if (response.status === 409) {
          await refreshMenuAndPrices();
        }
        setErrorBanner(
          payload.error?.message ?? "Gagal menyimpan pesanan. Coba lagi."
        );
        return;
      }

      const { order, replayed } = payload.data;
      setSuccessBanner({
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        replayed,
      });

      setDraftLines([]);
      setOrderNote("");
      setOrderStatus("PAID");
      setIdempotencyKey(newDraftKey());

      await refreshOrders();
    } catch {
      setErrorBanner(
        "Koneksi terputus saat menyimpan. Jangan khawatir — klik Simpan lagi aman dari duplikasi."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const unavailableInDraft = useMemo(() => {
    const map = new Map(menuItems.map((m) => [m.id, m.isAvailable]));
    return new Set(
      draftLines
        .filter((line) => map.get(line.menuItemId) === false)
        .map((line) => line.menuItemId)
    );
  }, [menuItems, draftLines]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Kasir — Input Pesanan
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Shift {formatDateLongWib(shiftDateWib)} &middot; Kasir aktif:{" "}
            <span className="font-medium text-ink">{cashierName}</span>
          </p>
        </div>
        <button
          id="btn-refresh-menu"
          type="button"
          onClick={refreshMenuAndPrices}
          disabled={refreshingMenu}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border-warm bg-surface px-3 py-2 text-xs font-semibold text-ink transition hover:bg-linen disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshingMenu ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Segarkan Harga &amp; Status Menu</span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Quick Menu Selection */}
        <section className="space-y-4 lg:col-span-7 xl:col-span-8">
          <div className="flex flex-col gap-3 rounded-2xl border border-border-warm bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveSlug("semua")}
                aria-pressed={activeSlug === "semua"}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeSlug === "semua"
                    ? "bg-ink text-white"
                    : "bg-linen text-ink-muted hover:text-ink"
                }`}
              >
                Semua
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveSlug(cat.slug)}
                  aria-pressed={activeSlug === cat.slug}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeSlug === cat.slug
                      ? "bg-ink text-white"
                      : "bg-linen text-ink-muted hover:text-ink"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="relative sm:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="cashier-menu-search"
                aria-label="Cari menu"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari menu..."
                className="w-full rounded-xl border border-border-warm bg-cream py-1.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredMenuItems.map((item) => {
              const disabled = !item.isAvailable;
              return (
                <button
                  key={item.id}
                  id={`cashier-item-${item.id}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => addItemToDraft(item)}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                    disabled
                      ? "cursor-not-allowed border-border-warm bg-linen/70 opacity-70"
                      : "border-border-warm bg-surface hover:border-brand hover:shadow-sm active:scale-[0.99]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                        {item.categoryName}
                      </span>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          item.isAvailable
                            ? "bg-basil-soft text-basil"
                            : "bg-crimson-soft text-crimson"
                        }`}
                      >
                        {!item.isAvailable && (
                          <Ban className="h-3 w-3" aria-hidden="true" />
                        )}
                        {item.isAvailable ? "Tersedia" : "Habis"}
                      </span>
                    </div>
                    <p className="mt-1.5 font-display text-base font-semibold leading-snug text-ink">
                      {item.name}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border-warm/70 pt-3">
                    <span className="tabular-nums text-sm font-bold text-ink">
                      {formatRupiah(item.price)}
                    </span>
                    {item.isAvailable ? (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-crimson">
                        Tidak bisa dipilih
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {filteredMenuItems.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border-warm bg-surface p-10 text-center text-sm text-ink-muted">
              Tidak ada menu yang cocok dengan filter pencarian.
            </div>
          )}
        </section>

        {/* Right: Active Draft Order */}
        <aside className="lg:col-span-5 xl:col-span-4">
          <div className="sticky top-20 rounded-2xl border border-border-warm bg-surface p-5 shadow-[0_10px_28px_-20px_rgba(35,28,22,0.3)]">
            <div className="flex items-center justify-between border-b border-border-warm pb-3.5">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Draft Pesanan
                </h2>
                <p className="text-xs text-ink-muted">
                  {totalDraftQty} item dipilih
                </p>
              </div>
              {draftLines.length > 0 && (
                <button
                  type="button"
                  onClick={resetDraft}
                  className="text-xs font-medium text-crimson hover:underline"
                >
                  Kosongkan
                </button>
              )}
            </div>

            {successBanner && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-basil/20 bg-basil-soft px-3.5 py-3 text-sm text-basil"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">
                    {successBanner.replayed
                      ? "Order sudah tersimpan sebelumnya"
                      : "Order berhasil disimpan"}
                  </p>
                  <p className="mt-0.5 tabular-nums text-xs">
                    {successBanner.orderNumber} &middot; Total server:{" "}
                    <strong>{formatRupiah(successBanner.totalAmount)}</strong>
                  </p>
                </div>
              </div>
            )}

            {errorBanner && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-crimson/20 bg-crimson-soft px-3.5 py-3 text-sm text-crimson"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{errorBanner}</span>
              </div>
            )}

            {draftLines.length === 0 ? (
              <div className="py-10 text-center">
                <ClipboardList
                  className="mx-auto h-8 w-8 text-ink-muted/40"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm text-ink-muted">
                  Pilih menu di sebelah kiri untuk mulai mencatat pesanan.
                </p>
              </div>
            ) : (
              <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                {draftLines.map((line) => {
                  const isNowUnavailable = unavailableInDraft.has(
                    line.menuItemId
                  );
                  return (
                    <li
                      key={line.key}
                      className={`rounded-xl border p-3 ${
                        isNowUnavailable
                          ? "border-crimson/40 bg-crimson-soft/50"
                          : "border-border-warm bg-cream/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">
                            {line.name}
                          </p>
                          <p className="tabular-nums text-xs text-ink-muted">
                            {formatRupiah(line.pricePreview)} / porsi
                            {isNowUnavailable && (
                              <span className="ml-1.5 font-semibold text-crimson">
                                (Habis)
                              </span>
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeLine(line.key)}
                          aria-label={`Hapus ${line.name}`}
                          className="rounded-md p-1 text-ink-muted transition hover:bg-crimson-soft hover:text-crimson"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-lg border border-border-warm bg-surface">
                          <button
                            type="button"
                            onClick={() => updateLineQty(line.key, -1)}
                            aria-label={`Kurangi jumlah ${line.name}`}
                            className="p-1.5 text-ink hover:bg-linen"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-8 text-center tabular-nums text-sm font-semibold text-ink">
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateLineQty(line.key, 1)}
                            aria-label={`Tambah jumlah ${line.name}`}
                            className="p-1.5 text-ink hover:bg-linen"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="tabular-nums text-sm font-bold text-ink">
                          {formatRupiah(line.pricePreview * line.qty)}
                        </span>
                      </div>

                      <input
                        type="text"
                        maxLength={255}
                        value={line.note}
                        aria-label={`Catatan untuk ${line.name}`}
                        onChange={(e) => updateLineNote(line.key, e.target.value)}
                        placeholder="Catatan item (mis. pedas, tanpa es)"
                        className="mt-2 w-full rounded-lg border border-border-warm bg-surface px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
                      />
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-4 space-y-3 border-t border-border-warm pt-4">
              <div>
                <label
                  htmlFor="cashier-order-note"
                  className="mb-1 block text-xs font-medium text-ink-muted"
                >
                  Catatan Order (No. Meja / Nama Pemesan / Takeaway)
                </label>
                <input
                  id="cashier-order-note"
                  type="text"
                  maxLength={255}
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Contoh: Meja 04 - Dine In"
                  className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-ink-muted">
                  Status Penyimpanan
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderStatus("PAID")}
                    aria-pressed={orderStatus === "PAID"}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      orderStatus === "PAID"
                        ? "border-basil bg-basil-soft text-basil"
                        : "border-border-warm bg-surface text-ink-muted hover:text-ink"
                    }`}
                  >
                    PAID (Lunas)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderStatus("RECORDED")}
                    aria-pressed={orderStatus === "RECORDED"}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      orderStatus === "RECORDED"
                        ? "border-amber-deep bg-amber-soft text-amber-deep"
                        : "border-border-warm bg-surface text-ink-muted hover:text-ink"
                    }`}
                  >
                    RECORDED
                  </button>
                </div>
              </div>

              <div className="flex items-baseline justify-between rounded-xl bg-linen px-3.5 py-3">
                <div>
                  <span className="block text-xs font-medium text-ink-muted">
                    Estimasi Total
                  </span>
                  <span className="block text-[10px] text-ink-muted">
                    Total final dihitung di server
                  </span>
                </div>
                <span className="tabular-nums text-xl font-bold text-ink">
                  {formatRupiah(draftEstimate)}
                </span>
              </div>

              <button
                id="btn-save-order"
                type="button"
                disabled={submitting || draftLines.length === 0}
                onClick={handleSaveOrder}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Menyimpan Order...</span>
                  </>
                ) : (
                  <span>Simpan Order ({orderStatus})</span>
                )}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Read-only Shift History */}
      <section className="rounded-2xl border border-border-warm bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Riwayat Shift Hari Ini (Read-Only)
            </h2>
            <p className="text-xs text-ink-muted">
              Menampilkan {orders.length} order yang Anda catat pada{" "}
              {formatDateLongWib(shiftDateWib)}.
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-muted">
            Belum ada pesanan yang disimpan pada shift hari ini.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-warm text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-2.5 pr-4 font-semibold">No. Order</th>
                  <th className="py-2.5 pr-4 font-semibold">Waktu</th>
                  <th className="py-2.5 pr-4 font-semibold">Item (Snapshot)</th>
                  <th className="py-2.5 pr-4 font-semibold">Catatan</th>
                  <th className="py-2.5 pr-4 font-semibold">Status</th>
                  <th className="py-2.5 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/70">
                {orders.map((order) => (
                  <tr key={order.id} className="align-top">
                    <td className="py-3 pr-4 tabular-nums font-semibold text-ink">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-4 tabular-nums text-xs text-ink-muted">
                      {formatTimeWib(order.createdAt)}
                    </td>
                    <td className="py-3 pr-4 text-xs text-ink">
                      <ul className="space-y-0.5">
                        {order.items.map((item) => (
                          <li key={item.id}>
                            <span className="font-medium">
                              {item.qty}x {item.itemNameSnapshot}
                            </span>{" "}
                            <span className="tabular-nums text-ink-muted">
                              ({formatRupiah(item.unitPriceSnapshot)})
                            </span>
                            {item.note && (
                              <span className="block italic text-ink-muted">
                                &ldquo;{item.note}&rdquo;
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-3 pr-4 text-xs text-ink-muted">
                      {order.note ?? "—"}
                    </td>
                    <td className="py-3 pr-4">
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
                    <td className="py-3 text-right tabular-nums font-semibold text-ink">
                      {formatRupiah(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
