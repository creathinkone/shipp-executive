"use client";

import { useState } from "react";
import ImportOgloszenia from "@/components/ImportOgloszenia";
import FormularzOferty, { type WartosciOferty } from "@/components/FormularzOferty";
import { utworzOferte } from "@/lib/akcje/oferty";
import type { StanDekompozycji } from "@/lib/akcje/ai";

export default function KreatorNowejOferty() {
  const [pokazFormularz, ustawPokazFormularz] = useState(false);
  const [wartosciPoczatkowe, ustawWartosciPoczatkowe] = useState<Partial<WartosciOferty>>({});

  function obsluzWynikAI(stan: StanDekompozycji) {
    if (!stan.wynik) return;
    ustawWartosciPoczatkowe({
      stanowisko: stan.wynik.stanowisko,
      opis_firmy: stan.wynik.opis_firmy,
      obowiazki: stan.wynik.obowiazki,
      wymagania: stan.wynik.wymagania,
      poziom: stan.wynik.sugerowany_poziom,
      dzialy: stan.wynik.sugerowane_dzialy,
      tresc_zrodlowa: stan.zrodlo ?? "",
    });
    ustawPokazFormularz(true);
  }

  return (
    <div className="space-y-6">
      {!pokazFormularz && (
        <>
          <ImportOgloszenia onWynik={obsluzWynikAI} />
          <div className="text-center">
            <button
              type="button"
              onClick={() => ustawPokazFormularz(true)}
              className="text-sm text-neutral-600 underline"
            >
              Wolę wypełnić formularz ręcznie
            </button>
          </div>
        </>
      )}

      {pokazFormularz && (
        <>
          <p className="text-sm text-neutral-600">
            Sprawdź i popraw wynik przed publikacją — ogłoszenie nigdy nie trafia na żywo
            automatycznie, dopóki go nie zatwierdzisz.
          </p>
          <FormularzOferty akcja={utworzOferte} wartoscioweDomyslne={wartosciPoczatkowe} />
        </>
      )}
    </div>
  );
}
