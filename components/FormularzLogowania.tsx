"use client";

import { useActionState } from "react";
import { zaloguj } from "@/lib/akcje/autoryzacja";

export default function FormularzLogowania() {
  const [stan, akcja, wTrakcie] = useActionState(zaloguj, {});

  return (
    <form action={akcja} className="space-y-4">
      {stan.blad && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{stan.blad}</p>
      )}

      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="haslo" className="mb-1 block text-sm font-medium">
          Hasło
        </label>
        <input
          id="haslo"
          name="haslo"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={wTrakcie}
        className="w-full rounded-md bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
      >
        {wTrakcie ? "Logowanie…" : "Zaloguj się"}
      </button>
    </form>
  );
}
