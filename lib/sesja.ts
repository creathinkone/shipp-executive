import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import type { Rola } from "@/lib/typy";

const NAZWA_CIASTECZKA = "sesja";
const CZAS_ZYCIA_SEKUNDY = 60 * 60 * 24 * 30; // 30 dni

export type Sesja = {
  id: string;
  rola: Rola;
  email: string;
  imie: string;
  nazwisko: string;
};

type DaneSesji = Sesja & { wygasa: number };

function sekret(): string {
  const wartosc = process.env.SESSION_SECRET;
  if (!wartosc) {
    throw new Error("Brak zmiennej środowiskowej SESSION_SECRET.");
  }
  return wartosc;
}

function podpisz(tresc: string): string {
  return createHmac("sha256", sekret()).update(tresc).digest("hex");
}

function zakoduj(dane: DaneSesji): string {
  const tresc = Buffer.from(JSON.stringify(dane)).toString("base64url");
  return `${tresc}.${podpisz(tresc)}`;
}

function zdekoduj(token: string): DaneSesji | null {
  const [tresc, podpis] = token.split(".");
  if (!tresc || !podpis) return null;

  const oczekiwany = podpisz(tresc);
  const a = Buffer.from(podpis);
  const b = Buffer.from(oczekiwany);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const dane = JSON.parse(Buffer.from(tresc, "base64url").toString()) as DaneSesji;
    if (typeof dane.wygasa !== "number" || dane.wygasa < Date.now()) return null;
    return dane;
  } catch {
    return null;
  }
}

// Sesja jest w całości niesiona w podpisanym ciasteczku (bez tabeli w bazie),
// więc dane kandydata do prefilla formularza zgłoszenia są dostępne od razu,
// bez dodatkowego zapytania do tabeli uzytkownicy (ta nie ma polityk RLS
// pozwalających na bezpośredni odczyt — patrz migracja).
export async function zapiszSesje(uzytkownik: Sesja) {
  const magazyn = await cookies();
  const dane: DaneSesji = { ...uzytkownik, wygasa: Date.now() + CZAS_ZYCIA_SEKUNDY * 1000 };
  magazyn.set(NAZWA_CIASTECZKA, zakoduj(dane), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CZAS_ZYCIA_SEKUNDY,
  });
}

export async function odczytajSesje(): Promise<Sesja | null> {
  const magazyn = await cookies();
  const token = magazyn.get(NAZWA_CIASTECZKA)?.value;
  if (!token) return null;

  const dane = zdekoduj(token);
  if (!dane) return null;

  const { wygasa: _wygasa, ...sesja } = dane;
  return sesja;
}

export async function usunSesje() {
  const magazyn = await cookies();
  magazyn.delete(NAZWA_CIASTECZKA);
}
