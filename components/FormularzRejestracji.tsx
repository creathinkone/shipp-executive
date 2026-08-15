"use client";

import { useState } from "react";
import { useActionState } from "react";
import { zarejestrujFirme, zarejestrujKandydata } from "@/lib/akcje/autoryzacja";

type RodzajKonta = "kandydat" | "firma";

function PolaDostepowe() {
  return (
    <>
      <div>
        <label htmlFor="imie" className="mb-1 block text-sm font-medium">
          Imię
        </label>
        <input
          id="imie"
          name="imie"
          type="text"
          required
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="nazwisko" className="mb-1 block text-sm font-medium">
          Nazwisko
        </label>
        <input
          id="nazwisko"
          name="nazwisko"
          type="text"
          required
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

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
          Hasło (min. 8 znaków)
        </label>
        <input
          id="haslo"
          name="haslo"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>
    </>
  );
}

function FormularzKandydata() {
  const [stan, akcja, wTrakcie] = useActionState(zarejestrujKandydata, {});

  return (
    <form action={akcja} className="space-y-4">
      {stan.blad && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{stan.blad}</p>
      )}
      <PolaDostepowe />
      <button
        type="submit"
        disabled={wTrakcie}
        className="w-full rounded-md bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
      >
        {wTrakcie ? "Zakładanie konta…" : "Załóż konto kandydata"}
      </button>
    </form>
  );
}

function FormularzFirmy() {
  const [stan, akcja, wTrakcie] = useActionState(zarejestrujFirme, {});

  return (
    <form action={akcja} className="space-y-4">
      {stan.blad && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{stan.blad}</p>
      )}
      <div>
        <label htmlFor="nazwa_firmy" className="mb-1 block text-sm font-medium">
          Nazwa firmy
        </label>
        <input
          id="nazwa_firmy"
          name="nazwa_firmy"
          type="text"
          required
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>
      <PolaDostepowe />
      <button
        type="submit"
        disabled={wTrakcie}
        className="w-full rounded-md bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
      >
        {wTrakcie ? "Zakładanie konta…" : "Załóż konto firmy"}
      </button>
    </form>
  );
}

export default function FormularzRejestracji() {
  const [rodzaj, ustawRodzaj] = useState<RodzajKonta>("kandydat");

  return (
    <div>
      <div role="tablist" aria-label="Rodzaj konta" className="mb-5 flex gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={rodzaj === "kandydat"}
          onClick={() => ustawRodzaj("kandydat")}
          className={`rounded-md px-3 py-1.5 text-sm ${
            rodzaj === "kandydat" ? "bg-emerald-800 text-white" : "bg-neutral-100"
          }`}
        >
          Jestem kandydatem
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={rodzaj === "firma"}
          onClick={() => ustawRodzaj("firma")}
          className={`rounded-md px-3 py-1.5 text-sm ${
            rodzaj === "firma" ? "bg-emerald-800 text-white" : "bg-neutral-100"
          }`}
        >
          Reprezentuję firmę
        </button>
      </div>

      {rodzaj === "kandydat" ? <FormularzKandydata /> : <FormularzFirmy />}
    </div>
  );
}
