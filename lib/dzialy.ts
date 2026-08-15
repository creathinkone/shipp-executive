// Stała, wyczerpująca lista działów i poziomów stanowisk — sedno wyszukiwarki.
// Musi być zgodna z wartościami zasianymi w supabase/migrations/0001_schemat.sql
// oraz z ograniczeniami "check" na kolumnach oferty.poziom i tabeli dzialy.

export const DZIALY = [
  { id: "marketing", nazwa: "Marketing" },
  { id: "sprzedaz", nazwa: "Sprzedaż" },
  { id: "operacje", nazwa: "Operacje" },
  { id: "finanse", nazwa: "Finanse" },
  { id: "it", nazwa: "IT" },
  { id: "hr", nazwa: "HR i kadry" },
  { id: "produkcja", nazwa: "Produkcja" },
  { id: "prawo", nazwa: "Prawo" },
  { id: "obsluga_klienta", nazwa: "Obsługa klienta" },
  { id: "logistyka", nazwa: "Logistyka i łańcuch dostaw" },
  { id: "rozwoj_produktu", nazwa: "Rozwój produktu i R&D" },
  { id: "administracja", nazwa: "Administracja" },
  { id: "inne", nazwa: "Inne" },
] as const;

export type DzialId = (typeof DZIALY)[number]["id"];

export const POZIOMY = [
  { id: "kierownik", nazwa: "Kierownik" },
  { id: "dyrektor", nazwa: "Dyrektor" },
  { id: "c_level", nazwa: "C-level" },
  { id: "zarzad", nazwa: "Zarząd / rada nadzorcza" },
  { id: "wlasciciel_founder", nazwa: "Właściciel / founder" },
] as const;

export type PoziomId = (typeof POZIOMY)[number]["id"];

export function nazwaDzialu(id: string): string {
  return DZIALY.find((d) => d.id === id)?.nazwa ?? id;
}

export function nazwaPoziomu(id: string): string {
  return POZIOMY.find((p) => p.id === id)?.nazwa ?? id;
}
