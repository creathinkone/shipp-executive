import Link from "next/link";
import { odczytajSesje } from "@/lib/sesja";
import { wyloguj } from "@/lib/akcje/autoryzacja";

export default async function Naglowek() {
  const sesja = await odczytajSesje();

  return (
    <header className="border-b border-black/10 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Kadra<span className="text-emerald-800">Praca</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <Link href="/oferty" className="hover:underline">
            Ogłoszenia
          </Link>

          {!sesja && (
            <>
              <Link href="/logowanie" className="hover:underline">
                Zaloguj się
              </Link>
              <Link
                href="/rejestracja"
                className="rounded-md bg-emerald-800 px-3 py-1.5 text-white hover:bg-emerald-900"
              >
                Załóż konto
              </Link>
            </>
          )}

          {sesja && sesja.rola === "firma" && (
            <Link
              href="/panel/firma"
              className="rounded-md bg-emerald-800 px-3 py-1.5 text-white hover:bg-emerald-900"
            >
              Panel firmy
            </Link>
          )}

          {sesja && sesja.rola === "kandydat" && (
            <Link
              href="/panel/kandydat"
              className="rounded-md bg-emerald-800 px-3 py-1.5 text-white hover:bg-emerald-900"
            >
              Moje zgłoszenia
            </Link>
          )}

          {sesja && (
            <form action={wyloguj}>
              <button type="submit" className="hover:underline">
                Wyloguj ({sesja.imie})
              </button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}
