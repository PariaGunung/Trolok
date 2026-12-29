"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { MenuItemDTO, PublicCategoryDTO } from "@/modules/menu/types";

interface AdminMenuManagerProps {
  initialCategories: PublicCategoryDTO[];
  initialItems: MenuItemDTO[];
}

interface MenuFormState {
  id: string | null;
  categoryId: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  isAvailable: boolean;
}

interface ApiItemResponse {
  data?: { item: MenuItemDTO };
  error?: { message: string };
}

interface ApiCategoryResponse {
  data?: { category: PublicCategoryDTO };
  error?: { message: string };
}

export function AdminMenuManager({
  initialCategories,
  initialItems,
}: AdminMenuManagerProps) {
  const [categories, setCategories] =
    useState<PublicCategoryDTO[]>(initialCategories);
  const [items, setItems] = useState<MenuItemDTO[]>(initialItems);
  const [filterCategoryId, setFilterCategoryId] = useState<string>("all");

  const [menuModalOpen, setMenuModalOpen] = useState<boolean>(false);
  const [menuForm, setMenuForm] = useState<MenuFormState>({
    id: null,
    categoryId: initialCategories[0]?.id ?? "",
    name: "",
    description: "",
    price: "",
    imageUrl: "",
    isAvailable: true,
  });
  const [savingMenu, setSavingMenu] = useState<boolean>(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState<string>("");
  const [newCategorySort, setNewCategorySort] = useState<string>("0");
  const [savingCategory, setSavingCategory] = useState<boolean>(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null
  );
  const [editingCategoryName, setEditingCategoryName] = useState<string>("");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!menuModalOpen) return;
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setMenuModalOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuModalOpen]);

  const visibleItems =
    filterCategoryId === "all"
      ? items
      : items.filter((item) => item.categoryId === filterCategoryId);

  function openCreateMenuModal(): void {
    setFeedback(null);
    setMenuForm({
      id: null,
      categoryId: categories[0]?.id ?? "",
      name: "",
      description: "",
      price: "",
      imageUrl: "",
      isAvailable: true,
    });
    setMenuModalOpen(true);
  }

  function openEditMenuModal(item: MenuItemDTO): void {
    setFeedback(null);
    setMenuForm({
      id: item.id,
      categoryId: item.categoryId,
      name: item.name,
      description: item.description ?? "",
      price: String(item.price),
      imageUrl: item.imageUrl ?? "",
      isAvailable: item.isAvailable,
    });
    setMenuModalOpen(true);
  }

  async function handleSaveMenu(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (savingMenu) return;

    const parsedPrice = Number.parseInt(menuForm.price, 10);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFeedback({
        type: "error",
        message: "Harga harus berupa bilangan bulat >= 0 (Rupiah).",
      });
      return;
    }

    setSavingMenu(true);
    setFeedback(null);

    try {
      const payloadBody = {
        categoryId: menuForm.categoryId,
        name: menuForm.name.trim(),
        description:
          menuForm.description.trim().length > 0
            ? menuForm.description.trim()
            : null,
        price: parsedPrice,
        isAvailable: menuForm.isAvailable,
        imageUrl:
          menuForm.imageUrl.trim().length > 0
            ? menuForm.imageUrl.trim()
            : null,
      };

      const url = menuForm.id
        ? `/api/admin/menu/${menuForm.id}`
        : "/api/admin/menu";
      const method = menuForm.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadBody),
      });

      const json = (await res.json()) as ApiItemResponse;
      if (!res.ok || !json.data) {
        setFeedback({
          type: "error",
          message: json.error?.message ?? "Gagal menyimpan menu.",
        });
        return;
      }

      const savedItem = json.data.item;
      setItems((prev) => {
        if (menuForm.id) {
          return prev.map((it) => (it.id === savedItem.id ? savedItem : it));
        }
        return [...prev, savedItem].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
      });
      setMenuModalOpen(false);
      setFeedback({
        type: "success",
        message: menuForm.id
          ? `Menu "${savedItem.name}" diperbarui. Perubahan langsung tampil di katalog publik & kasir.`
          : `Menu "${savedItem.name}" berhasil ditambahkan.`,
      });
    } finally {
      setSavingMenu(false);
    }
  }

  async function handleToggleAvailability(item: MenuItemDTO): Promise<void> {
    if (togglingId) return;
    setTogglingId(item.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/menu/${item.id}/availability`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });

      const json = (await res.json()) as ApiItemResponse;
      if (!res.ok || !json.data) {
        setFeedback({
          type: "error",
          message: json.error?.message ?? "Gagal mengubah status menu.",
        });
        return;
      }

      const updated = json.data.item;
      setItems((prev) =>
        prev.map((it) => (it.id === updated.id ? updated : it))
      );
      setFeedback({
        type: "success",
        message: `"${updated.name}" sekarang berstatus ${
          updated.isAvailable ? "Tersedia" : "Habis"
        }.`,
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function handleCreateCategory(
    e: FormEvent<HTMLFormElement>
  ): Promise<void> {
    e.preventDefault();
    if (savingCategory || newCategoryName.trim().length < 2) return;

    setSavingCategory(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCategoryName.trim(),
          sortOrder: Number.parseInt(newCategorySort, 10) || 0,
        }),
      });
      const json = (await res.json()) as ApiCategoryResponse;
      if (!res.ok || !json.data) {
        setFeedback({
          type: "error",
          message: json.error?.message ?? "Gagal menambah kategori.",
        });
        return;
      }
      const created = json.data.category;
      setCategories((prev) =>
        [...prev, created].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)
        )
      );
      setNewCategoryName("");
      setNewCategorySort("0");
      setFeedback({
        type: "success",
        message: `Kategori "${created.name}" berhasil ditambahkan.`,
      });
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleRenameCategory(id: string): Promise<void> {
    if (editingCategoryName.trim().length < 2) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editingCategoryName.trim() }),
    });
    const json = (await res.json()) as ApiCategoryResponse;
    if (!res.ok || !json.data) {
      setFeedback({
        type: "error",
        message: json.error?.message ?? "Gagal mengubah nama kategori.",
      });
      return;
    }
    const updated = json.data.category;
    setCategories((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
    setItems((prev) =>
      prev.map((it) =>
        it.categoryId === updated.id
          ? {
              ...it,
              categoryName: updated.name,
              categorySlug: updated.slug,
            }
          : it
      )
    );
    setEditingCategoryId(null);
    setEditingCategoryName("");
    setFeedback({
      type: "success",
      message: `Kategori diubah menjadi "${updated.name}".`,
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Kelola Menu &amp; Harga
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Satu sumber data menu: setiap perubahan harga atau status langsung
            memperbarui katalog publik dan panel Cashier. Transaksi lama tetap
            aman memakai snapshot harga.
          </p>
        </div>

        <button
          id="btn-add-menu"
          type="button"
          onClick={openCreateMenuModal}
          disabled={categories.length === 0}
          className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Menu</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-basil/20 bg-basil-soft text-basil"
              : "border-crimson/20 bg-crimson-soft text-crimson"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Categories Card */}
      <section className="rounded-2xl border border-border-warm bg-surface p-5">
        <h2 className="font-display text-lg font-semibold text-ink">
          Kategori Menu
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 rounded-xl border border-border-warm bg-cream px-3 py-1.5 text-sm"
            >
              {editingCategoryId === cat.id ? (
                <>
                  <input
                    type="text"
                    value={editingCategoryName}
                    onChange={(e) => setEditingCategoryName(e.target.value)}
                    className="w-28 rounded border border-border-warm bg-surface px-2 py-0.5 text-xs text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => void handleRenameCategory(cat.id)}
                    className="text-xs font-semibold text-basil hover:underline"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCategoryId(null)}
                    className="text-xs text-ink-muted hover:text-ink"
                  >
                    Batal
                  </button>
                </>
              ) : (
                <>
                  <span className="font-medium text-ink">{cat.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(cat.id);
                      setEditingCategoryName(cat.name);
                    }}
                    aria-label={`Ubah kategori ${cat.name}`}
                    className="text-ink-muted transition hover:text-brand"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCreateCategory}
          className="mt-4 flex flex-wrap items-end gap-2.5 border-t border-border-warm pt-4"
        >
          <div>
            <label
              htmlFor="new-category-name"
              className="mb-1 block text-xs font-medium text-ink-muted"
            >
              Kategori Baru
            </label>
            <input
              id="new-category-name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Mis. Dessert"
              className="rounded-xl border border-border-warm bg-cream px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-brand focus:bg-surface focus:outline-none"
            />
          </div>
          <div className="w-24">
            <label
              htmlFor="new-category-sort"
              className="mb-1 block text-xs font-medium text-ink-muted"
            >
              Urutan
            </label>
            <input
              id="new-category-sort"
              type="number"
              min={0}
              max={9999}
              value={newCategorySort}
              onChange={(e) => setNewCategorySort(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-cream px-3 py-1.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={savingCategory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-ink px-3.5 py-1.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{savingCategory ? "Menyimpan..." : "Tambah"}</span>
          </button>
        </form>
      </section>

      {/* Menu Items Table */}
      <section className="rounded-2xl border border-border-warm bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm pb-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Daftar Menu ({visibleItems.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCategoryId("all")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                filterCategoryId === "all"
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
                onClick={() => setFilterCategoryId(cat.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterCategoryId === cat.id
                    ? "bg-ink text-white"
                    : "bg-linen text-ink-muted hover:text-ink"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-border-warm text-xs uppercase tracking-wider text-ink-muted">
                <th className="py-2.5 pr-4 font-semibold">Nama Menu</th>
                <th className="py-2.5 pr-4 font-semibold">Kategori</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Harga</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/70">
              {visibleItems.map((item) => (
                <tr key={item.id} className="align-middle hover:bg-cream/50">
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold text-ink">{item.name}</p>
                    {item.description && (
                      <p className="line-clamp-1 max-w-md text-xs text-ink-muted">
                        {item.description}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 text-xs font-medium text-ink-muted">
                    {item.categoryName}
                  </td>
                  <td className="py-3.5 pr-4 text-right tabular-nums font-bold text-ink">
                    {formatRupiah(item.price)}
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      id={`toggle-avail-${item.id}`}
                      type="button"
                      disabled={togglingId === item.id}
                      onClick={() => void handleToggleAvailability(item)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        item.isAvailable
                          ? "bg-basil-soft text-basil ring-1 ring-basil/20 hover:bg-basil/15"
                          : "bg-crimson-soft text-crimson ring-1 ring-crimson/20 hover:bg-crimson/15"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.isAvailable ? "bg-basil" : "bg-crimson"
                        }`}
                      />
                      <span>
                        {togglingId === item.id
                          ? "Menyimpan..."
                          : item.isAvailable
                          ? "Tersedia"
                          : "Habis"}
                      </span>
                    </button>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      id={`edit-menu-${item.id}`}
                      type="button"
                      onClick={() => openEditMenuModal(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-border-warm bg-cream px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand hover:bg-brand-soft hover:text-brand"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Tambah / Edit Menu */}
      {menuModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg rounded-3xl border border-border-warm bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-warm pb-3">
              <h2
                id="menu-modal-title"
                className="font-display text-xl font-semibold text-ink"
              >
                {menuForm.id ? "Edit Menu & Harga" : "Tambah Menu Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setMenuModalOpen(false)}
                aria-label="Tutup dialog"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-linen hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveMenu} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="menu-name"
                  className="mb-1 block text-xs font-semibold text-ink"
                >
                  Nama Menu
                </label>
                <input
                  id="menu-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={menuForm.name}
                  onChange={(e) =>
                    setMenuForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="menu-category"
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Kategori
                  </label>
                  <select
                    id="menu-category"
                    required
                    value={menuForm.categoryId}
                    onChange={(e) =>
                      setMenuForm((prev) => ({
                        ...prev,
                        categoryId: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="menu-price"
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Harga (Rupiah)
                  </label>
                  <input
                    id="menu-price"
                    type="number"
                    required
                    min={0}
                    max={100000000}
                    step={1}
                    value={menuForm.price}
                    onChange={(e) =>
                      setMenuForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 tabular-nums text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="menu-description"
                  className="mb-1 block text-xs font-semibold text-ink"
                >
                  Deskripsi Singkat (Opsional)
                </label>
                <textarea
                  id="menu-description"
                  rows={2}
                  maxLength={300}
                  value={menuForm.description}
                  onChange={(e) =>
                    setMenuForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="menu-image-url"
                  className="mb-1 block text-xs font-semibold text-ink"
                >
                  URL Gambar (Opsional, mis. /images/nama-file.jpg)
                </label>
                <input
                  id="menu-image-url"
                  type="text"
                  maxLength={500}
                  value={menuForm.imageUrl}
                  onChange={(e) =>
                    setMenuForm((prev) => ({
                      ...prev,
                      imageUrl: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border-warm bg-cream px-3 py-2 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={menuForm.isAvailable}
                  onChange={(e) =>
                    setMenuForm((prev) => ({
                      ...prev,
                      isAvailable: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-border-warm accent-brand"
                />
                <span>Status Tersedia (hilangkan centang jika Habis)</span>
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-border-warm pt-4">
                <button
                  type="button"
                  onClick={() => setMenuModalOpen(false)}
                  className="rounded-xl border border-border-warm px-4 py-2 text-sm font-medium text-ink-muted hover:bg-linen hover:text-ink"
                >
                  Batal
                </button>
                <button
                  id="btn-submit-menu"
                  type="submit"
                  disabled={savingMenu}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:opacity-60"
                >
                  {savingMenu && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>{menuForm.id ? "Simpan Perubahan" : "Simpan Menu"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
