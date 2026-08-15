"use client";

import { useActionState, useState } from "react";
import { DZIALY, POZIOMY } from "@/lib/dzialy";
import type { StanFormularza } from "@/lib/typy";

export type WartosciOferty = {
  stanowisko: string;
  opis_firmy: string;
  obowiazki: string;
  wymagania: string;
  poziom: string;
  forma_aplikacji: string;
  link_zewnetrzny: string;
  tresc_zrodlowa: string;
  dzialy: string[];
};

const PUSTE_WARTOSCI: WartosciOferty = {
  stanowisko: "",
  opis_firmy: "",
  obowiazki: "",
  wymagania: "",
  poziom: "",
  forma_aplikacji: "wewnetrzna",
  link_zewnetrzny: "",
  tresc_zrodlowa: "",
  dzialy: [],
};

type Props = {
  akcja: (stan: StanFormularza, formData: FormData) => Promise<StanFormularza>;
  wartoscioweDomyslne?: Partial<WartosciOferty>;
  jestOpublikowana?: boolean;
};

export default function FormularzOferty({
  akcja,
  wartoscioweDomyslne,
  jestOpublikowana = false,
}: Props) {
  const wartosci = { ...PUSTE_WARTOSCI, ...wartoscioweDomyslne };
  const [stan, wykonajAkcje, wTrakcie] = useActionState(akcja, {});
  const [formaAplikacji, ustawFormeAplikacji] = useState(wartosci.forma_aplikacji);

  return (
    <form action={wykonajAkcje} className="space-y-5">
      {stan.blad && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{stan.blad}</p>
      )}

      <input type="hidden" name="tresc_zrodlowa" defaultValue={wartosci.tresc_zrodlowa} />

      <div>
        <label htmlFor="stanowisko" className="mb-1 block text-sm font-medium">
          Nazwa stanowiska
        </label>
        <input
          id="stanowisko"
          name="stanowisko"
          type="text"
          required
          defaultValue={wartosci.stanowisko}
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="poziom" className="mb-1 block text-sm font-medium">
          Poziom stanowiska
        </label>
        <select
          id="poziom"
          name="poziom"
          required
          defaultValue={wartosci.poziom}
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        >
          <option value="" disabled>
            Wybierz poziom
          </option>
          {POZIOMY.map((poziom) => (
            <option key={poziom.id} value={poziom.id}>
              {poziom.nazwa}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="mb-1 block text-sm font-medium">
          Działy / obszary odpowiedzialności (min. 1)
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {DZIALY.map((dzial) => (
            <label key={dzial.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="dzialy"
                value={dzial.id}
                defaultChecked={wartosci.dzialy.includes(dzial.id)}
                className="h-4 w-4"
              />
              {dzial.nazwa}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="opis_firmy" className="mb-1 block text-sm font-medium">
          Opis firmy
        </label>
        <textarea
          id="opis_firmy"
          name="opis_firmy"
          rows={3}
          defaultValue={wartosci.opis_firmy}
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="obowiazki" className="mb-1 block text-sm font-medium">
          Obowiązki (jeden punkt w linii)
        </label>
        <textarea
          id="obowiazki"
          name="obowiazki"
          rows={5}
          defaultValue={wartosci.obowiazki}
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="wymagania" className="mb-1 block text-sm font-medium">
          Wymagania (jeden punkt w linii)
        </label>
        <textarea
          id="wymagania"
          name="wymagania"
          rows={5}
          defaultValue={wartosci.wymagania}
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <fieldset>
        <legend className="mb-1 block text-sm font-medium">Sposób aplikowania</legend>
        <div className="flex flex-col gap-2 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="forma_aplikacji"
              value="wewnetrzna"
              checked={formaAplikacji === "wewnetrzna"}
              onChange={() => ustawFormeAplikacji("wewnetrzna")}
            />
            Wbudowany kreator zgłoszenia
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="forma_aplikacji"
              value="zewnetrzna"
              checked={formaAplikacji === "zewnetrzna"}
              onChange={() => ustawFormeAplikacji("zewnetrzna")}
            />
            Przekierowanie do zewnętrznego systemu rekrutacyjnego
          </label>
        </div>
      </fieldset>

      {formaAplikacji === "zewnetrzna" && (
        <div>
          <label htmlFor="link_zewnetrzny" className="mb-1 block text-sm font-medium">
            Link do zewnętrznego systemu rekrutacyjnego
          </label>
          <input
            id="link_zewnetrzny"
            name="link_zewnetrzny"
            type="url"
            required
            defaultValue={wartosci.link_zewnetrzny}
            placeholder="https://"
            className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
          />
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          name="akcja"
          value="szkic"
          disabled={wTrakcie}
          className="rounded-md border border-black/15 px-4 py-2 text-sm font-medium hover:bg-neutral-50 disabled:opacity-60"
        >
          Zapisz jako szkic
        </button>
        <button
          type="submit"
          name="akcja"
          value="publikuj"
          disabled={wTrakcie}
          className="rounded-md bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
        >
          {jestOpublikowana ? "Zapisz i zachowaj publikację" : "Zatwierdź i opublikuj"}
        </button>
      </div>
    </form>
  );
}
