"use server";

import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { zapiszSesje, usunSesje } from "@/lib/sesja";
import type { StanFormularza } from "@/lib/typy";

export async function zarejestrujFirme(
  _poprzedni: StanFormularza,
  formData: FormData
): Promise<StanFormularza> {
  const email = String(formData.get("email") ?? "").trim();
  const haslo = String(formData.get("haslo") ?? "");
  const imie = String(formData.get("imie") ?? "").trim();
  const nazwisko = String(formData.get("nazwisko") ?? "").trim();
  const nazwaFirmy = String(formData.get("nazwa_firmy") ?? "").trim();

  if (!email || haslo.length < 8 || !imie || !nazwisko || !nazwaFirmy) {
    return { blad: "Wypełnij wszystkie pola. Hasło musi mieć co najmniej 8 znaków." };
  }

  const { data, error } = await supabase.rpc("rejestruj_uzytkownika", {
    p_email: email,
    p_haslo: haslo,
    p_rola: "firma",
    p_imie: imie,
    p_nazwisko: nazwisko,
  });

  if (error || !data?.[0]) {
    return { blad: "Nie udało się utworzyć konta — ten e-mail może już być zajęty." };
  }

  const nowy = data[0];

  const { error: bladFirmy } = await supabase.from("firmy").insert({
    uzytkownik_id: nowy.id,
    nazwa: nazwaFirmy,
    email_kontaktowy: email,
  });

  if (bladFirmy) {
    return { blad: "Konto zostało utworzone, ale nie udało się zapisać danych firmy." };
  }

  await zapiszSesje({
    id: nowy.id,
    rola: "firma",
    email: nowy.email,
    imie: nowy.imie,
    nazwisko: nowy.nazwisko,
  });

  redirect("/panel/firma");
}

export async function zarejestrujKandydata(
  _poprzedni: StanFormularza,
  formData: FormData
): Promise<StanFormularza> {
  const email = String(formData.get("email") ?? "").trim();
  const haslo = String(formData.get("haslo") ?? "");
  const imie = String(formData.get("imie") ?? "").trim();
  const nazwisko = String(formData.get("nazwisko") ?? "").trim();

  if (!email || haslo.length < 8 || !imie || !nazwisko) {
    return { blad: "Wypełnij wszystkie pola. Hasło musi mieć co najmniej 8 znaków." };
  }

  const { data, error } = await supabase.rpc("rejestruj_uzytkownika", {
    p_email: email,
    p_haslo: haslo,
    p_rola: "kandydat",
    p_imie: imie,
    p_nazwisko: nazwisko,
  });

  if (error || !data?.[0]) {
    return { blad: "Nie udało się utworzyć konta — ten e-mail może już być zajęty." };
  }

  const nowy = data[0];

  await zapiszSesje({
    id: nowy.id,
    rola: "kandydat",
    email: nowy.email,
    imie: nowy.imie,
    nazwisko: nowy.nazwisko,
  });

  redirect("/panel/kandydat");
}

export async function zaloguj(
  _poprzedni: StanFormularza,
  formData: FormData
): Promise<StanFormularza> {
  const email = String(formData.get("email") ?? "").trim();
  const haslo = String(formData.get("haslo") ?? "");

  const { data, error } = await supabase.rpc("zaloguj_uzytkownika", {
    p_email: email,
    p_haslo: haslo,
  });

  if (error || !data?.[0]) {
    return { blad: "Nieprawidłowy e-mail lub hasło." };
  }

  const uzytkownik = data[0];

  await zapiszSesje({
    id: uzytkownik.id,
    rola: uzytkownik.rola,
    email: uzytkownik.email,
    imie: uzytkownik.imie,
    nazwisko: uzytkownik.nazwisko,
  });

  redirect(uzytkownik.rola === "firma" ? "/panel/firma" : "/panel/kandydat");
}

export async function wyloguj() {
  await usunSesje();
  redirect("/");
}
