import Link from "next/link";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { odczytajSesje } from "@/lib/sesja";
import { ETYKIETY_STATUSU_ZGLOSZENIA } from "@/lib/typy";

export default async function PanelKandydata() {
  const sesja = await odczytajSesje();
  if (!sesja || sesja.rola !== "kandydat") {
    redirect("/logowanie");
  }

  const { data } = await supabase
    .from("zgloszenia")
    .select("id, status, utworzono_o, oferty(id, stanowisko)")
    .eq("kandydat_id", sesja.id)
    .order("utworzono_o", { ascending: false });

  // Supabase bez wygenerowanych typów schematu domyślnie typuje zagnieżdżoną ofertę
  // jako tablicę, choć relacja oferta_id -> oferty zawsze zwraca pojedynczy wiersz.
  const zgloszenia = (data ?? []) as unknown as Array<{
    id: string;
    status: keyof typeof ETYKIETY_STATUSU_ZGLOSZENIA;
    utworzono_o: string;
    oferty: { id: string; stanowisko: string } | null;
  }>;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Moje zgłoszenia</h1>

      {zgloszenia.length === 0 && (
        <p className="text-sm text-neutral-600">
          Nie wysłano jeszcze żadnego zgłoszenia.{" "}
          <Link href="/oferty" className="underline">
            Przeglądaj ogłoszenia
          </Link>
          .
        </p>
      )}

      <ul className="space-y-3">
        {zgloszenia.map((zgloszenie) => (
          <li
            key={zgloszenie.id}
            className="flex items-center justify-between rounded-lg border border-black/10 bg-white p-4"
          >
            <div>
              <p className="font-medium">{zgloszenie.oferty?.stanowisko ?? "Oferta usunięta"}</p>
              <p className="text-xs text-neutral-500">
                Zgłoszono {new Date(zgloszenie.utworzono_o).toLocaleDateString("pl-PL")}
              </p>
            </div>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium">
              {ETYKIETY_STATUSU_ZGLOSZENIA[zgloszenie.status]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
