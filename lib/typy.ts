import type { DzialId, PoziomId } from "@/lib/dzialy";

export type Rola = "firma" | "kandydat";

export type StatusOferty = "szkic" | "opublikowana" | "zamknieta";

export type FormaAplikacji = "wewnetrzna" | "zewnetrzna";

export type StatusZgloszenia =
  | "nowe"
  | "przejrzane"
  | "pobrano_cv"
  | "zaproszony"
  | "odrzucony";

export type Firma = {
  id: string;
  uzytkownik_id: string;
  nazwa: string;
  opis: string;
  strona_www: string | null;
  email_kontaktowy: string;
  utworzono_o: string;
};

export type Oferta = {
  id: string;
  firma_id: string;
  stanowisko: string;
  opis_firmy: string;
  obowiazki: string;
  wymagania: string;
  poziom: PoziomId;
  status: StatusOferty;
  forma_aplikacji: FormaAplikacji;
  link_zewnetrzny: string | null;
  tresc_zrodlowa: string | null;
  utworzono_o: string;
  opublikowano_o: string | null;
};

export type OfertaZRelacjami = Oferta & {
  firmy: Pick<Firma, "nazwa"> | null;
  oferty_dzialy: { dzial_id: DzialId }[];
};

export type Zgloszenie = {
  id: string;
  oferta_id: string;
  kandydat_id: string | null;
  imie: string;
  nazwisko: string;
  email: string;
  telefon: string | null;
  cv_link: string | null;
  wiadomosc: string | null;
  status: StatusZgloszenia;
  utworzono_o: string;
  zaktualizowano_o: string;
};

export const ETYKIETY_STATUSU_ZGLOSZENIA: Record<StatusZgloszenia, string> = {
  nowe: "Nowe",
  przejrzane: "Przejrzane",
  pobrano_cv: "Pobrano CV",
  zaproszony: "Zaproszony na rozmowę",
  odrzucony: "Odrzucony",
};

export const ETYKIETY_STATUSU_OFERTY: Record<StatusOferty, string> = {
  szkic: "Szkic",
  opublikowana: "Opublikowana",
  zamknieta: "Zamknięta",
};

// Wspólny kształt stanu zwracanego przez akcje serwerowe używane z useActionState.
export type StanFormularza = { blad?: string };
