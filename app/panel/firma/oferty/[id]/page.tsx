import { notFound, redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { odczytajSesje } from "@/lib/sesja";
import { zaktualizujOferte, zamknijOferte } from "@/lib/akcje/oferty";
import FormularzOferty from "@/components/FormularzOferty";
import TabelaZgloszen from "@/components/TabelaZgloszen";
import type { Zgloszenie } from "@/lib/typy";

export default async function EdycjaOferty({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sesja = await odczytajSesje();
  if (!sesja || sesja.rola !== "firma") {
    redirect("/logowanie");
  }

  const { data: oferta } = await supabase
    .from("oferty")
    .select(
      "id, stanowisko, opis_firmy, obowiazki, wymagania, poziom, status, forma_aplikacji, link_zewnetrzny, tresc_zrodlowa, firmy(uzytkownik_id), oferty_dzialy(dzial_id)"
    )
    .eq("id", id)
    .single();

  // Supabase bez wygenerowanych typów schematu nie zna kierunku relacji firma_id -> firmy
  // i domyślnie typuje zagnieżdżony rekord jako tablicę; w rzeczywistości to zawsze pojedynczy wiersz.
  const firma = oferta?.firmy as unknown as { uzytkownik_id: string } | null;
  if (!oferta || firma?.uzytkownik_id !== sesja.id) {
    notFound();
  }

  const { data: zgloszenia } = await supabase
    .from("zgloszenia")
    .select("*")
    .eq("oferta_id", id)
    .order("utworzono_o", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl space-y-10 px-4 py-10">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Edytuj ogłoszenie</h1>
          {oferta.status !== "zamknieta" && (
            <form action={zamknijOferte.bind(null, id)}>
              <button
                type="submit"
                className="rounded-md border border-black/15 px-3 py-1.5 text-sm hover:bg-neutral-50"
              >
                Zamknij ofertę
              </button>
            </form>
          )}
        </div>

        <FormularzOferty
          akcja={zaktualizujOferte.bind(null, id)}
          jestOpublikowana={oferta.status === "opublikowana"}
          wartoscioweDomyslne={{
            stanowisko: oferta.stanowisko,
            opis_firmy: oferta.opis_firmy,
            obowiazki: oferta.obowiazki,
            wymagania: oferta.wymagania,
            poziom: oferta.poziom,
            forma_aplikacji: oferta.forma_aplikacji,
            link_zewnetrzny: oferta.link_zewnetrzny ?? "",
            tresc_zrodlowa: oferta.tresc_zrodlowa ?? "",
            dzialy: (oferta.oferty_dzialy ?? []).map((d: { dzial_id: string }) => d.dzial_id),
          }}
        />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Zgłoszenia kandydatów</h2>
        <TabelaZgloszen ofertaId={id} zgloszenia={(zgloszenia ?? []) as Zgloszenie[]} />
      </div>
    </div>
  );
}
