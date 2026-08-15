import { notFound, redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { odczytajSesje } from "@/lib/sesja";
import FormularzZgloszenia from "@/components/FormularzZgloszenia";

export default async function FormularzAplikacji({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: oferta } = await supabase
    .from("oferty")
    .select("id, stanowisko, status, forma_aplikacji, link_zewnetrzny")
    .eq("id", id)
    .single();

  if (!oferta || oferta.status !== "opublikowana") {
    notFound();
  }

  if (oferta.forma_aplikacji === "zewnetrzna") {
    redirect(`/oferty/${id}`);
  }

  const sesja = await odczytajSesje();

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Aplikuj: {oferta.stanowisko}
        </h1>
        {!sesja && (
          <p className="mt-1 text-sm text-neutral-600">
            Możesz aplikować bez zakładania konta. Jeśli chcesz później sprawdzać status
            zgłoszenia, załóż konto kandydata przed wysłaniem formularza.
          </p>
        )}
      </div>

      <FormularzZgloszenia
        ofertaId={oferta.id}
        domyslneImie={sesja?.rola === "kandydat" ? sesja.imie : ""}
        domyslneNazwisko={sesja?.rola === "kandydat" ? sesja.nazwisko : ""}
        domyslnyEmail={sesja?.rola === "kandydat" ? sesja.email : ""}
      />
    </div>
  );
}
