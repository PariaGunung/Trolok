"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";

interface LoginApiResponse {
  data?: {
    user: {
      id: string;
      name: string;
      username: string;
      role: "cashier" | "admin";
    };
  };
  error?: {
    code: string;
    message: string;
  };
}

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting) return;

    setErrorMessage(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const payload = (await response.json()) as LoginApiResponse;

      if (!response.ok || !payload.data) {
        setErrorMessage(
          payload.error?.message ?? "Gagal masuk. Periksa username dan password."
        );
        return;
      }

      const targetPath =
        payload.data.user.role === "admin" ? "/admin" : "/cashier";
      router.push(targetPath);
      router.refresh();
    } catch {
      setErrorMessage("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-crimson/20 bg-crimson-soft px-3.5 py-2.5 text-sm text-crimson"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="login-username"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Username
        </label>
        <input
          id="login-username"
          name="username"
          type="text"
          autoComplete="username"
          required
          minLength={3}
          maxLength={50}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Masukkan username staff"
          className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan password"
          className="w-full rounded-xl border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <button
        id="btn-login-submit"
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-65"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Memverifikasi...</span>
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Masuk ke Sistem</span>
          </>
        )}
      </button>

      <p className="pt-1 text-center text-xs leading-relaxed text-ink-muted">
        Khusus staff resmi. Dengan masuk, cookie sesi esensial{" "}
        <code className="rounded bg-linen px-1 py-0.5 text-[11px]">HttpOnly</code>{" "}
        akan dipasang sesuai{" "}
        <Link href="/cookies" className="font-medium underline hover:text-ink">
          Kebijakan Cookie
        </Link>{" "}
        dan{" "}
        <Link href="/privacy" className="font-medium underline hover:text-ink">
          Kebijakan Privasi
        </Link>
        .
      </p>
    </form>
  );
}
