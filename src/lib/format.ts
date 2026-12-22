export const APP_TIMEZONE = "Asia/Jakarta";

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: APP_TIMEZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: APP_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const dateLongFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: APP_TIMEZONE,
  weekday: "long",
  day: "2-digit",
  month: "long",
  year: "numeric",
});

const dateInputFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatRupiah(amount: number): string {
  return rupiahFormatter.format(amount);
}

export function formatDateTimeWib(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${dateTimeFormatter.format(date)} WIB`;
}

export function formatTimeWib(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${timeFormatter.format(date)} WIB`;
}

export function formatDateLongWib(dateKey: string): string {
  const { startUtc } = getWibDayRange(dateKey);
  return dateLongFormatter.format(startUtc);
}

/**
 * Returns YYYY-MM-DD in Asia/Jakarta (WIB, UTC+7).
 */
export function getTodayDateKeyWib(now: Date = new Date()): string {
  return dateInputFormatter.format(now);
}

/**
 * Returns exact UTC [startUtc, endUtc) boundaries for a given YYYY-MM-DD in WIB (UTC+7).
 * Indonesia WIB does not observe Daylight Saving Time, so +07:00 is constant.
 */
export function getWibDayRange(dateKey: string): {
  dateKey: string;
  startUtc: Date;
  endUtc: Date;
} {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    throw new Error("Format tanggal harus YYYY-MM-DD");
  }
  const startUtc = new Date(`${dateKey}T00:00:00+07:00`);
  if (Number.isNaN(startUtc.getTime())) {
    throw new Error("Tanggal tidak valid");
  }
  const endUtc = new Date(startUtc.getTime() + 24 * 60 * 60 * 1000);
  return { dateKey, startUtc, endUtc };
}

export function compactDateKey(dateKey: string): string {
  return dateKey.replaceAll("-", "");
}

export function slugifyCategory(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
