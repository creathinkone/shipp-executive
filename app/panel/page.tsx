import { redirect } from "next/navigation";
import { odczytajSesje } from "@/lib/sesja";

export default async function PrzekierowaniePanelu() {
  const sesja = await odczytajSesje();

  if (!sesja) {
    redirect("/logowanie");
  }

  redirect(sesja.rola === "firma" ? "/panel/firma" : "/panel/kandydat");
}
