"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { MenuItemDTO, PublicCategoryDTO } from "@/modules/menu/types";

interface PublicMenuCatalogProps {
  categories: PublicCategoryDTO[];
  items: MenuItemDTO[];
}

export function PublicMenuCatalog({
  categories,
  items,
}: PublicMenuCatalogProps) {
  const [activeSlug, setActiveSlug] = useState<string>("semua");

  const filteredItems = useMemo(() => {
    if (activeSlug === "semua") {
      return items;
    }
    return items.filter((item) => item.categorySlug === activeSlug);
  }, [activeSlug, items]);

  const countsBySlug = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.categorySlug, (map.get(item.categorySlug) ?? 0) + 1);
    }
    return map;
  }, [items]);

  return (
    <section aria-labelledby="daftar-menu-heading" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="daftar-menu-heading"
            className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
          >
            Daftar Menu
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Harga dan status ketersediaan diperbarui langsung oleh dapur.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter kategori menu"
          className="flex flex-wrap gap-2"
        >
          <button
            id="filter-cat-semua"
            type="button"
            role="tab"
            aria-selected={activeSlug === "semua"}
            onClick={() => setActiveSlug("semua")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeSlug === "semua"
                ? "bg-ink text-white shadow-sm"
                : "border border-border-warm bg-surface text-ink-muted hover:border-ink/30 hover:text-ink"
            }`}
          >
            Semua ({items.length})
          </button>

          {categories.map((cat) => {
            const count = countsBySlug.get(cat.slug) ?? 0;
            const isActive = activeSlug === cat.slug;
            return (
              <button
                key={cat.id}
                id={`filter-cat-${cat.slug}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSlug(cat.slug)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-ink text-white shadow-sm"
                    : "border border-border-warm bg-surface text-ink-muted hover:border-ink/30 hover:text-ink"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Grid (Read-only public catalog — NO cart or checkout controls) */}
      <div
        role="tabpanel"
        aria-label={`Menu kategori ${activeSlug === "semua" ? "Semua" : activeSlug}`}
      >
      {filteredItems.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border-warm bg-surface p-12 text-center">
          <p className="text-sm font-medium text-ink">
            Belum ada menu pada kategori ini.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className={`group overflow-hidden rounded-2xl border border-border-warm bg-surface transition ${
                item.isAvailable
                  ? "hover:border-brand/30 hover:shadow-[0_12px_32px_-18px_rgba(35,28,22,0.28)]"
                  : "opacity-85"
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-linen">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={`${item.name} — ${item.categoryName} (${
                      item.isAvailable ? "Tersedia" : "Habis"
                    })`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={`object-cover transition duration-500 ${
                      item.isAvailable
                        ? "group-hover:scale-[1.03]"
                        : "grayscale contrast-[0.9]"
                    }`}
                  />
                ) : (
                  <div
                    role="img"
                    aria-label={`Foto belum tersedia untuk ${item.name}`}
                    className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink-muted"
                  >
                    <UtensilsCrossed className="h-8 w-8 opacity-60" aria-hidden="true" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      {item.categoryName}
                    </span>
                  </div>
                )}

                <span
                  className={`absolute right-3 top-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
                    item.isAvailable
                      ? "bg-basil-soft text-basil ring-1 ring-basil/20"
                      : "bg-crimson-soft text-crimson ring-1 ring-crimson/20"
                  }`}
                >
                  {item.isAvailable ? "Tersedia" : "Habis"}
                </span>
              </div>

              <div className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  {item.categoryName}
                </p>
                <div className="mt-1 flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold leading-snug text-ink">
                    {item.name}
                  </h3>
                </div>
                {item.description && (
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-border-warm/80 pt-3.5">
                  <span
                    className={`tabular-nums text-base font-bold ${
                      item.isAvailable ? "text-ink" : "text-ink-muted line-through"
                    }`}
                  >
                    {formatRupiah(item.price)}
                  </span>
                  <span className="text-xs font-medium text-ink-muted">
                    {item.isAvailable ? "Pesan di kasir" : "Sementara habis"}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      </div>
    </section>
  );
}
