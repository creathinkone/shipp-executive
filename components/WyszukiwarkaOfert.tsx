import { DZIALY, POZIOMY } from "@/lib/dzialy";

type Props = {
  poczatkoweSlowo?: string;
  poczatkoweDzialy?: string[];
  poczatkowyPoziom?: string;
};

// Zwykły formularz GET — filtry trafiają do adresu jako parametry, więc
// wyszukiwarka działa bez żadnego JavaScriptu i wyniki da się zapisać w linku.
export default function WyszukiwarkaOfert({
  poczatkoweSlowo = "",
  poczatkoweDzialy = [],
  poczatkowyPoziom = "",
}: Props) {
  return (
    <form
      action="/oferty"
      method="get"
      className="space-y-4 rounded-lg border border-black/10 bg-white p-5"
    >
      <div>
        <label htmlFor="q" className="mb-1 block text-sm font-medium">
          Stanowisko lub słowo kluczowe
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={poczatkoweSlowo}
          placeholder="np. dyrektor marketingu"
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="poziom" className="mb-1 block text-sm font-medium">
          Poziom stanowiska
        </label>
        <select
          id="poziom"
          name="poziom"
          defaultValue={poczatkowyPoziom}
          className="w-full rounded-md border border-black/15 px-3 py-2 text-sm"
        >
          <option value="">Wszystkie poziomy</option>
          {POZIOMY.map((poziom) => (
            <option key={poziom.id} value={poziom.id}>
              {poziom.nazwa}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="mb-1 block text-sm font-medium">Dział / obszar odpowiedzialności</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {DZIALY.map((dzial) => (
            <label key={dzial.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="dzial"
                value={dzial.id}
                defaultChecked={poczatkoweDzialy.includes(dzial.id)}
                className="h-4 w-4"
              />
              {dzial.nazwa}
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        className="w-full rounded-md bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 sm:w-auto"
      >
        Szukaj
      </button>
    </form>
  );
}
