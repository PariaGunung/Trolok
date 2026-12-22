export interface PricedLineItem {
  menuItemId: string;
  itemNameSnapshot: string;
  unitPriceSnapshot: number;
  qty: number;
  lineTotal: number;
  note: string | null;
}

export interface CalculatedOrderPricing {
  items: PricedLineItem[];
  totalAmount: number;
}

export interface LockedMenuItemRow {
  id: string;
  name: string;
  price: number;
  is_available: boolean;
}

export interface DraftLineInput {
  menuItemId: string;
  qty: number;
  note?: string;
}

/**
 * Pure server-side pricing calculator.
 * Always derives unitPriceSnapshot, itemNameSnapshot, lineTotal, and totalAmount
 * exclusively from authoritative database menu records.
 */
export function calculateOrderPricing(
  draftItems: ReadonlyArray<DraftLineInput>,
  menuMap: ReadonlyMap<string, LockedMenuItemRow>
): CalculatedOrderPricing {
  let totalAmount = 0;

  const items: PricedLineItem[] = draftItems.map((draft) => {
    const menu = menuMap.get(draft.menuItemId);
    if (!menu) {
      throw new Error(`Menu ${draft.menuItemId} tidak ditemukan saat kalkulasi`);
    }
    const lineTotal = menu.price * draft.qty;
    totalAmount += lineTotal;

    const cleanNote = draft.note?.trim();
    return {
      menuItemId: menu.id,
      itemNameSnapshot: menu.name,
      unitPriceSnapshot: menu.price,
      qty: draft.qty,
      lineTotal,
      note: cleanNote && cleanNote.length > 0 ? cleanNote : null,
    };
  });

  return { items, totalAmount };
}
