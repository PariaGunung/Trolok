"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const KEY = "trolok_cookie_notice";
const EVENT = "trolok-cookie-notice";
let dismissedInMemory = false;

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

function isDismissed(): boolean {
  try {
    return dismissedInMemory || window.localStorage.getItem(KEY) === "1";
  } catch {
    return dismissedInMemory;
  }
}

export function CookieNotice() {
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => true);
  if (dismissed) return null;

  function dismiss() {
    dismissedInMemory = true;
    try {
      window.localStorage.setItem(KEY, "1");
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <aside
      aria-label="Pemberitahuan cookie"
      className="no-print fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-xl flex-col gap-3 rounded-2xl border border-border-warm bg-surface p-4 text-sm text-ink shadow-lg sm:flex-row sm:items-center"
    >
      <p className="flex-1">
        Kami hanya memakai cookie yang diperlukan untuk login staf, tanpa pelacak.{" "}
        <Link href="/cookies" className="font-medium text-brand underline">
          Selengkapnya
        </Link>
      </p>
      <button type="button" onClick={dismiss} className="rounded-lg bg-brand px-4 py-2 font-semibold text-white">
        Mengerti
      </button>
    </aside>
  );
}
