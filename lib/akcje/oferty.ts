"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import { odczytajSesje } from "@/lib/sesja";
import type { StanFormularza } from "@/lib/typy";
import { DZIALY, type DzialId } from "@/lib/dzialy";

const ID_DZIALOW = new Set<string>(DZIALY.map((d) => d.id));

async function wlasnaFirma(uzytkownikId: string) {
  const { data } = await supabase
    .from("firmy")
    .select("id")
    .eq("uzytkownik_id", uzytkownikId)
    .single();
  return data as { id: string } | null;
}

async function ofertaNalezyDo(ofertaId: string, uzytkownikId: string) {
  const { data } = await supabase
    .from("oferty")
    .select("id, firmy(uzytkownik_id)")
    .eq("id", ofertaId)
    .single();
  // Supabase bez wygenerowanych typów schematu domyślnie typuje zagnieżdżoną firmę
  // jako tablicę, choć relacja firma_id -> firmy zawsze zwraca pojedynczy wiersz.
  const firma = (data as unknown as { firmy: { uzytkownik_id: string } | null } | null)?.firmy;
  return firma?.uzytkownik_id === uzytkownikId;
}

function odczytajPolaOferty(formData: FormData) {
  const formaAplikacji = String(formData.get("forma_aplikacji") ?? "wewnetrzna");
  const dzialy = formData
    .getAll("dzialy")
    .map(String)
    .filter((d) => ID_DZIALOW.has(d)) as DzialId[];

  return {
    stanowisko: String(formData.get("stanowisko") ?? "").trim(),
    opis_firmy: String(formData.get("opis_firmy") ?? "").trim(),
    obowiazki: String(formData.get("obowiazki") ?? "").trim(),
    wymagania: String(formData.get("wymagania") ?? "").trim(),
    poziom: String(formData.get("poziom") ?? ""),
    forma_aplikacji: formaAplikacji,
    link_zewnetrzny:
      formaAplikacji === "zewnetrzna"
        ? String(formData.get("link_zewnetrzny") ?? "").trim()
        : null,
    tresc_zrodlowa: String(formData.get("tresc_zrodlowa") ?? "").trim() || null,
    dzialy,
  };
}

export async function utworzOferte(
  _poprzedni: StanFormularza,
  formData: FormData
): Promise<StanFormularza> {
  const sesja = await odczytajSesje();
  if (!sesja || sesja.rola !== "firma") {
    return { blad: "Zaloguj się jako firma, aby dodać ogłoszenie." };
  }

  const firma = await wlasnaFirma(sesja.id);
  if (!firma) {
    return { blad: "Nie znaleziono profilu firmy powiązanego z tym kontem." };
  }

  const pola = odczytajPolaOferty(formData);
  if (!pola.stanowisko || !pola.poziom || pola.dzialy.length === 0) {
    return { blad: "Podaj nazwę stanowiska, poziom oraz co najmniej jeden dział." };
  }
  if (pola.forma_aplikacji === "zewnetrzna" && !pola.link_zewnetrzny) {
    return { blad: "Podaj link do zewnętrznego systemu rekrutacyjnego." };
  }

  const publikuj = String(formData.get("akcja") ?? "") === "publikuj";

  const { data: oferta, error } = await supabase
    .from("oferty")
    .insert({
      firma_id: firma.id,
      stanowisko: pola.stanowisko,
      opis_firmy: pola.opis_firmy,
      obowiazki: pola.obowiazki,
      wymagania: pola.wymagania,
      poziom: pola.poziom,
      forma_aplikacji: pola.forma_aplikacji,
      link_zewnetrzny: pola.link_zewnetrzny,
      tresc_zrodlowa: pola.tresc_zrodlowa,
      status: publikuj ? "opublikowana" : "szkic",
      opublikowano_o: publikuj ? new Date().toISOString() : null,
    })
    .select("id")
    .single();

  if (error || !oferta) {
    return { blad: "Nie udało się zapisać ogłoszenia." };
  }

  const { error: bladTagow } = await supabase
    .from("oferty_dzialy")
    .insert(pola.dzialy.map((dzial_id) => ({ oferta_id: oferta.id, dzial_id })));

  if (bladTagow) {
    return { blad: "Ogłoszenie zapisane, ale nie udało się przypisać tagów działów." };
  }

  revalidatePath("/panel/firma");
  redirect(`/panel/firma/oferty/${oferta.id}`);
}

export async function zaktualizujOferte(
  ofertaId: string,
  _poprzedni: StanFormularza,
  formData: FormData
): Promise<StanFormularza> {
  const sesja = await odczytajSesje();
  if (!sesja || sesja.rola !== "firma") {
    return { blad: "Zaloguj się jako firma." };
  }

  if (!(await ofertaNalezyDo(ofertaId, sesja.id))) {
    return { blad: "Nie masz dostępu do tego ogłoszenia." };
  }

  const pola = odczytajPolaOferty(formData);
  if (!pola.stanowisko || !pola.poziom || pola.dzialy.length === 0) {
    return { blad: "Podaj nazwę stanowiska, poziom oraz co najmniej jeden dział." };
  }
  if (pola.forma_aplikacji === "zewnetrzna" && !pola.link_zewnetrzny) {
    return { blad: "Podaj link do zewnętrznego systemu rekrutacyjnego." };
  }

  const publikuj = String(formData.get("akcja") ?? "") === "publikuj";

  const aktualizacja: Record<string, unknown> = {
    stanowisko: pola.stanowisko,
    opis_firmy: pola.opis_firmy,
    obowiazki: pola.obowiazki,
    wymagania: pola.wymagania,
    poziom: pola.poziom,
    forma_aplikacji: pola.forma_aplikacji,
    link_zewnetrzny: pola.link_zewnetrzny,
  };
  if (publikuj) {
    aktualizacja.status = "opublikowana";
    aktualizacja.opublikowano_o = new Date().toISOString();
  }

  const { error } = await supabase.from("oferty").update(aktualizacja).eq("id", ofertaId);
  if (error) {
    return { blad: "Nie udało się zapisać zmian." };
  }

  await supabase.from("oferty_dzialy").delete().eq("oferta_id", ofertaId);
  const { error: bladTagow } = await supabase
    .from("oferty_dzialy")
    .insert(pola.dzialy.map((dzial_id) => ({ oferta_id: ofertaId, dzial_id })));

  if (bladTagow) {
    return { blad: "Zmiany zapisane, ale nie udało się zaktualizować tagów działów." };
  }

  revalidatePath("/panel/firma");
  revalidatePath(`/panel/firma/oferty/${ofertaId}`);
  redirect(`/panel/firma/oferty/${ofertaId}`);
}

export async function zamknijOferte(ofertaId: string) {
  const sesja = await odczytajSesje();
  if (!sesja || sesja.rola !== "firma") return;
  if (!(await ofertaNalezyDo(ofertaId, sesja.id))) return;

  await supabase.from("oferty").update({ status: "zamknieta" }).eq("id", ofertaId);
  revalidatePath("/panel/firma");
  revalidatePath(`/panel/firma/oferty/${ofertaId}`);
}
