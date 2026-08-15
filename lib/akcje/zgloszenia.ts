"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import { odczytajSesje } from "@/lib/sesja";
import type { StanFormularza, StatusZgloszenia } from "@/lib/typy";

export async function zlozZgloszenie(
  ofertaId: string,
  _poprzedni: StanFormularza,
  formData: FormData
): Promise<StanFormularza> {
  const { data: oferta } = await supabase
    .from("oferty")
    .select("id, status, forma_aplikacji")
    .eq("id", ofertaId)
    .single();

  if (!oferta || oferta.status !== "opublikowana" || oferta.forma_aplikacji !== "wewnetrzna") {
    return { blad: "Ta oferta nie przyjmuje zgłoszeń przez ten formularz." };
  }

  const imie = String(formData.get("imie") ?? "").trim();
  const nazwisko = String(formData.get("nazwisko") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const telefon = String(formData.get("telefon") ?? "").trim() || null;
  const cvLink = String(formData.get("cv_link") ?? "").trim() || null;
  const wiadomosc = String(formData.get("wiadomosc") ?? "").trim() || null;

  if (!imie || !nazwisko || !email) {
    return { blad: "Podaj imię, nazwisko i adres e-mail." };
  }

  const sesja = await odczytajSesje();
  const kandydatId = sesja?.rola === "kandydat" ? sesja.id : null;

  const { error } = await supabase.from("zgloszenia").insert({
    oferta_id: ofertaId,
    kandydat_id: kandydatId,
    imie,
    nazwisko,
    email,
    telefon,
    cv_link: cvLink,
    wiadomosc,
  });

  if (error) {
    return { blad: "Nie udało się wysłać zgłoszenia. Spróbuj ponownie." };
  }

  redirect(`/oferty/${ofertaId}/aplikuj/dziekujemy`);
}

async function zgloszenieNalezyDoFirmy(zgloszenieId: string, uzytkownikId: string) {
  const { data } = await supabase
    .from("zgloszenia")
    .select("id, oferty(firmy(uzytkownik_id))")
    .eq("id", zgloszenieId)
    .single();

  // Supabase bez wygenerowanych typów schematu domyślnie typuje zagnieżdżone relacje
  // jako tablice, choć oferta_id -> oferty i firma_id -> firmy zawsze zwracają pojedynczy wiersz.
  const oferta = (
    data as unknown as { oferty: { firmy: { uzytkownik_id: string } | null } | null } | null
  )?.oferty;
  return oferta?.firmy?.uzytkownik_id === uzytkownikId;
}

export async function zaktualizujStatusZgloszenia(
  zgloszenieId: string,
  ofertaId: string,
  formData: FormData
) {
  const sesja = await odczytajSesje();
  if (!sesja || sesja.rola !== "firma") return;
  if (!(await zgloszenieNalezyDoFirmy(zgloszenieId, sesja.id))) return;

  const status = String(formData.get("status") ?? "") as StatusZgloszenia;

  await supabase
    .from("zgloszenia")
    .update({ status, zaktualizowano_o: new Date().toISOString() })
    .eq("id", zgloszenieId);

  revalidatePath(`/panel/firma/oferty/${ofertaId}`);
}
