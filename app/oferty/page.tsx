import { supabase } from "@/lib/supabase";
import { doKartyOferty, type WierszOfertyZRelacjami } from "@/lib/mapowanie";
import WyszukiwarkaOfert from "@/components/WyszukiwarkaOfert";
import ListaOfert from "@/components/ListaOfert";
import type { DaneKartyOferty } from "@/components/KartaOferty";

type ParametryWyszukiwania = {
  q?: string;
  poziom?: string;
  dzial?: string | string[];
};

async function pobierzOferty(parametry: ParametryWyszukiwania) {
  const slowoKluczowe = parametry.q?.trim() ?? "";
  const poziom = parametry.poziom ?? "";
  const wybraneDzialy = Array.isArray(parametry.dzial)
    ? parametry.dzial
    : parametry.dzial
      ? [parametry.dzial]
      : [];

  let idsPasujaceDoDzialow: string[] | null = null;
  if (wybraneDzialy.length > 0) {
    const { data } = await supabase
      .from("oferty_dzialy")
      .select("oferta_id")
      .in("dzial_id", wybraneDzialy);
    idsPasujaceDoDzialow = Array.from(new Set((data ?? []).map((wiersz) => wiersz.oferta_id)));

    if (idsPasujaceDoDzialow.length === 0) {
      return [] as DaneKartyOferty[];
    }
  }

  let zapytanie = supabase
    .from("oferty")
    .select("id, stanowisko, poziom, firmy(nazwa), oferty_dzialy(dzial_id)")
    .eq("status", "opublikowana")
    .order("opublikowano_o", { ascending: false });

  if (slowoKluczowe) {
    zapytanie = zapytanie.ilike("stanowisko", `%${slowoKluczowe}%`);
  }
  if (poziom) {
    zapytanie = zapytanie.eq("poziom", poziom);
  }
  if (idsPasujaceDoDzialow) {
    zapytanie = zapytanie.in("id", idsPasujaceDoDzialow);
  }

  const { data } = await zapytanie;
  // Supabase bez wygenerowanych typów schematu domyślnie typuje zagnieżdżoną firmę
  // jako tablicę, choć relacja firma_id -> firmy zawsze zwraca pojedynczy wiersz.
  return ((data ?? []) as unknown as WierszOfertyZRelacjami[]).map(doKartyOferty);
}

export default async function WynikiWyszukiwania({
  searchParams,
}: {
  searchParams: Promise<ParametryWyszukiwania>;
}) {
  const parametry = await searchParams;
  const oferty = await pobierzOferty(parametry);
  const wybraneDzialy = Array.isArray(parametry.dzial)
    ? parametry.dzial
    : parametry.dzial
      ? [parametry.dzial]
      : [];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Wyszukaj ogłoszenie</h1>

      <WyszukiwarkaOfert
        poczatkoweSlowo={parametry.q ?? ""}
        poczatkoweDzialy={wybraneDzialy}
        poczatkowyPoziom={parametry.poziom ?? ""}
      />

      <div>
        <p className="mb-3 text-sm text-neutral-500">
          Znaleziono {oferty.length} {oferty.length === 1 ? "ogłoszenie" : "ogłoszeń"}.
        </p>
        <ListaOfert oferty={oferty} />
      </div>
    </div>
  );
}
