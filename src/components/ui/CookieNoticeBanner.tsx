"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

const STORAGE_KEY = "trolok_cookie_notice_dismissed";
const CHANGE_EVENT = "trolok-cookie-notice-change";

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getClientSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "true";
  } catch {
    return true;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

export function CookieNoticeBanner() {
  const visible = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  function handleDismiss(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Ignore storage access errors in strict browser modes
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  if (!visible) {
    return null;
  }

  return (
    <aside
      id="cookie-notice-banner"
      aria-label="Pemberitahuan cookie esensial"
      aria-live="polite"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border-warm bg-surface/95 px-4 py-4 shadow-[0_-8px_28px_-16px_rgba(35,28,22,0.2)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <Cookie className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="text-xs leading-relaxed text-ink sm:text-sm">
            Website ini <strong>tidak memakai cookie pelacakan atau iklan</strong>.
            Cookie esensial (<code className="rounded bg-linen px-1 py-0.5 text-[11px]">HttpOnly</code>)
            hanya dipasang saat staff login ke panel Cashier/Admin.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:pl-4">
          <Link
            id="btn-cookie-policy"
            href="/cookies"
            className="inline-flex items-center justify-center rounded-xl border border-border-warm bg-cream px-4 py-2 text-xs font-semibold text-ink transition hover:bg-linen"
          >
            Kebijakan Cookie
          </Link>
          <button
            id="btn-cookie-ack"
            type="button"
            onClick={handleDismiss}
            className="inline-flex items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-hover"
          >
            Mengerti
          </button>
        </div>
      </div>
    </aside>
  );
}
