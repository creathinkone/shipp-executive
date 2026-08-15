import Link from "next/link";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { odczytajSesje } from "@/lib/sesja";
import { ETYKIETY_STATUSU_OFERTY } from "@/lib/typy";

export default async function PanelFirmy() {
  const sesja = await odczytajSesje();
  if (!sesja || sesja.rola !== "firma") {
    redirect("/logowanie");
  }

  const { data: firma } = await supabase
    .from("firmy")
    .select("id, nazwa")
    .eq("uzytkownik_id", sesja.id)
    .single();

  const { data } = firma
    ? await supabase
        .from("oferty")
        .select("id, stanowisko, status, utworzono_o")
        .eq("firma_id", firma.id)
        .order("utworzono_o", { ascending: false })
    : { data: [] };

  const oferty = data ?? [];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Ogłoszenia — {firma?.nazwa}</h1>
        <Link
          href="/panel/firma/nowe"
          className="rounded-md bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900"
        >
          Dodaj ogłoszenie
        </Link>
      </div>

      {oferty.length === 0 && (
        <p className="text-sm text-neutral-600">Nie masz jeszcze żadnego ogłoszenia.</p>
      )}

      <ul className="space-y-3">
        {oferty.map((oferta) => (
          <li key={oferta.id}>
            <Link
              href={`/panel/firma/oferty/${oferta.id}`}
              className="flex items-center justify-between rounded-lg border border-black/10 bg-white p-4 hover:border-emerald-700"
            >
              <div>
                <p className="font-medium">{oferta.stanowisko}</p>
                <p className="text-xs text-neutral-500">
                  Utworzono {new Date(oferta.utworzono_o).toLocaleDateString("pl-PL")}
                </p>
              </div>
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium">
                {ETYKIETY_STATUSU_OFERTY[oferta.status as keyof typeof ETYKIETY_STATUSU_OFERTY]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
