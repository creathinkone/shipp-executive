import { redirect } from "next/navigation";
import { odczytajSesje } from "@/lib/sesja";
import KreatorNowejOferty from "@/components/KreatorNowejOferty";

export default async function NoweOgloszenie() {
  const sesja = await odczytajSesje();
  if (!sesja || sesja.rola !== "firma") {
    redirect("/logowanie");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Nowe ogłoszenie</h1>
      <KreatorNowejOferty />
    </div>
  );
}
