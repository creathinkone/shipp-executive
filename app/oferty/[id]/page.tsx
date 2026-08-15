import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import BadgePoziomu from "@/components/BadgePoziomu";
import ZnacznikDzialu from "@/components/ZnacznikDzialu";

function listaZLinii(tekst: string) {
  return tekst
    .split("\n")
    .map((linia) => linia.trim())
    .filter(Boolean);
}

export default async function SzczegolyOferty({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: oferta } = await supabase
    .from("oferty")
    .select(
      "id, stanowisko, opis_firmy, obowiazki, wymagania, poziom, status, forma_aplikacji, link_zewnetrzny, firmy(nazwa, strona_www), oferty_dzialy(dzial_id)"
    )
    .eq("id", id)
    .eq("status", "opublikowana")
    .single();

  if (!oferta) {
    notFound();
  }

  const obowiazki = listaZLinii(oferta.obowiazki);
  const wymagania = listaZLinii(oferta.wymagania);
  const dzialy = (oferta.oferty_dzialy ?? []).map((d: { dzial_id: string }) => d.dzial_id);
  // Supabase bez wygenerowanych typów schematu nie zna kierunku relacji firma_id -> firmy
  // i domyślnie typuje zagnieżdżony rekord jako tablicę; w rzeczywistości to zawsze pojedynczy wiersz.
  const firma = oferta.firmy as unknown as { nazwa: string; strona_www: string | null } | null;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">{oferta.stanowisko}</h1>
          <BadgePoziomu poziom={oferta.poziom} />
        </div>
        <p className="mt-1 text-neutral-600">
          {firma?.nazwa}
          {firma?.strona_www && (
            <>
              {" · "}
              <a
                href={firma.strona_www}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                strona firmy
              </a>
            </>
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {dzialy.map((dzial: string) => (
            <ZnacznikDzialu key={dzial} dzial={dzial} />
          ))}
        </div>
      </div>

      {oferta.opis_firmy && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">O firmie</h2>
          <p className="whitespace-pre-line text-neutral-700">{oferta.opis_firmy}</p>
        </section>
      )}

      {obowiazki.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Zakres obowiązków</h2>
          <ul className="list-disc space-y-1 pl-5 text-neutral-700">
            {obowiazki.map((punkt) => (
              <li key={punkt}>{punkt}</li>
            ))}
          </ul>
        </section>
      )}

      {wymagania.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Wymagania</h2>
          <ul className="list-disc space-y-1 pl-5 text-neutral-700">
            {wymagania.map((punkt) => (
              <li key={punkt}>{punkt}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="border-t border-black/10 pt-6">
        {oferta.forma_aplikacji === "zewnetrzna" && oferta.link_zewnetrzny ? (
          <a
            href={oferta.link_zewnetrzny}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-900"
          >
            Aplikuj na stronie firmy
          </a>
        ) : (
          <Link
            href={`/oferty/${oferta.id}/aplikuj`}
            className="inline-block rounded-md bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-900"
          >
            Aplikuj na to stanowisko
          </Link>
        )}
      </div>
    </div>
  );
}
