"use server";

import { odczytajSesje } from "@/lib/sesja";
import { dekomponujZTekstu, dekomponujZPdf, type WynikDekompozycji } from "@/lib/ai";

export type StanDekompozycji = {
  blad?: string;
  wynik?: WynikDekompozycji;
  zrodlo?: string;
};

export async function dekomponujTrescOferty(
  _poprzedni: StanDekompozycji,
  formData: FormData
): Promise<StanDekompozycji> {
  const sesja = await odczytajSesje();
  if (!sesja || sesja.rola !== "firma") {
    return { blad: "Zaloguj się jako firma, aby skorzystać z importu AI." };
  }

  const tresc = String(formData.get("tresc") ?? "").trim();
  const plik = formData.get("plik");

  try {
    if (plik instanceof File && plik.size > 0) {
      const bajty = Buffer.from(await plik.arrayBuffer());
      const wynik = await dekomponujZPdf(bajty.toString("base64"));
      return { wynik, zrodlo: `Zaimportowano z pliku PDF: ${plik.name}` };
    }

    if (tresc.length < 30) {
      return { blad: "Wklej pełną treść ogłoszenia albo wgraj plik PDF." };
    }

    const wynik = await dekomponujZTekstu(tresc);
    return { wynik, zrodlo: tresc };
  } catch {
    return { blad: "Nie udało się przeanalizować treści przez AI. Wypełnij formularz ręcznie." };
  }
}
