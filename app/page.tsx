import { supabase } from "@/lib/supabase";
import { doKartyOferty, type WierszOfertyZRelacjami } from "@/lib/mapowanie";
import WyszukiwarkaOfert from "@/components/WyszukiwarkaOfert";
import ListaOfert from "@/components/ListaOfert";

export default async function StronaGlowna() {
  const { data } = await supabase
    .from("oferty")
    .select("id, stanowisko, poziom, firmy(nazwa), oferty_dzialy(dzial_id)")
    .eq("status", "opublikowana")
    .order("opublikowano_o", { ascending: false })
    .limit(6);

  // Supabase bez wygenerowanych typów schematu domyślnie typuje zagnieżdżoną firmę
  // jako tablicę, choć relacja firma_id -> firmy zawsze zwraca pojedynczy wiersz.
  const oferty = ((data ?? []) as unknown as WierszOfertyZRelacjami[]).map(doKartyOferty);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <section className="space-y-3 text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Oferty pracy tylko dla kadry menedżerskiej
        </h1>
        <p className="mx-auto max-w-2xl text-neutral-600">
          Kierownik, dyrektor, C-level, zarząd czy founder — szukaj po dziale i poziomie
          stanowiska, bez przeglądania ofert nie na Twoim poziomie.
        </p>
      </section>

      <section className="mx-auto max-w-2xl">
        <WyszukiwarkaOfert />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Najnowsze ogłoszenia</h2>
        <ListaOfert oferty={oferty} />
      </section>
    </div>
  );
}
