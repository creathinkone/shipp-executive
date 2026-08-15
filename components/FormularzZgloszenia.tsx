"use client";

import { useActionState } from "react";
import { zlozZgloszenie } from "@/lib/akcje/zgloszenia";

type Props = {
  ofertaId: string;
  domyslneImie?: string;
  domyslneNazwisko?: string;
  domyslnyEmail?: string;
};

export default function FormularzZgloszenia({
  ofertaId,
  domyslneImie = "",
  domyslneNazwisko = "",
  domyslnyEmail = "",
}: Props) {
  const [stan, akcja, wTrakcie] = useActionState(zlozZgloszenie.bind(null, ofertaId), {});

  return (
    <form action={akcja} className="space-y-4 rounded-lg border border-black/10 bg-white p-5">
      {stan.blad && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{stan.blad}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="imie" className="mb-1 block text-sm font-medium">
            Imię
          </label>
          <input
            id="imie"
            name="imie"
            type="text"
            required
            defaultValue={domyslneImie}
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
            defaultValue={domyslneNazwisko}
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            defaultValue={domyslnyEmail}
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="telefon" className="mb-1 block text-sm font-medium">
            Telefon (opcjonalnie)
          </label>
          <input
            id="telefon"
            name="telefon"
            type="tel"
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="cv_link" className="mb-1 block text-sm font-medium">
          Link do CV (Google Drive, Dropbox, LinkedIn…)
        </label>
        <input
          id="cv_link"
          name="cv_link"
          type="url"
          placeholder="https://"
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="wiadomosc" className="mb-1 block text-sm font-medium">
          Wiadomość do firmy (opcjonalnie)
        </label>
        <textarea
          id="wiadomosc"
          name="wiadomosc"
          rows={4}
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={wTrakcie}
        className="w-full rounded-md bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60 sm:w-auto"
      >
        {wTrakcie ? "Wysyłanie…" : "Wyślij zgłoszenie"}
      </button>
    </form>
  );
}
