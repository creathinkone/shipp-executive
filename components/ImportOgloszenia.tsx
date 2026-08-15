"use client";

import { useActionState, useEffect } from "react";
import { dekomponujTrescOferty, type StanDekompozycji } from "@/lib/akcje/ai";

type Props = {
  onWynik: (stan: StanDekompozycji) => void;
};

export default function ImportOgloszenia({ onWynik }: Props) {
  const [stan, akcja, wTrakcie] = useActionState<StanDekompozycji, FormData>(
    dekomponujTrescOferty,
    {}
  );

  useEffect(() => {
    if (stan.wynik) {
      onWynik(stan);
    }
  }, [stan, onWynik]);

  return (
    <form action={akcja} className="space-y-4 rounded-lg border border-black/10 bg-white p-5">
      <h2 className="text-sm font-semibold">Wklej treść ogłoszenia albo wgraj PDF</h2>

      {stan.blad && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{stan.blad}</p>
      )}

      <div>
        <label htmlFor="tresc" className="mb-1 block text-sm font-medium">
          Treść ogłoszenia
        </label>
        <textarea
          id="tresc"
          name="tresc"
          rows={8}
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
          placeholder="Wklej gotowy tekst ogłoszenia…"
        />
      </div>

      <div>
        <label htmlFor="plik" className="mb-1 block text-sm font-medium">
          albo plik PDF
        </label>
        <input
          id="plik"
          name="plik"
          type="file"
          accept="application/pdf"
          className="w-full text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={wTrakcie}
        className="rounded-md bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
      >
        {wTrakcie ? "Analizowanie przez AI…" : "Wypełnij automatycznie (AI)"}
      </button>
    </form>
  );
}
