import { zaktualizujStatusZgloszenia } from "@/lib/akcje/zgloszenia";
import { ETYKIETY_STATUSU_ZGLOSZENIA, type Zgloszenie } from "@/lib/typy";

export default function TabelaZgloszen({
  ofertaId,
  zgloszenia,
}: {
  ofertaId: string;
  zgloszenia: Zgloszenie[];
}) {
  if (zgloszenia.length === 0) {
    return <p className="text-sm text-neutral-500">Na tę ofertę nie wpłynęło jeszcze żadne zgłoszenie.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-black/10 text-neutral-500">
            <th className="py-2 pr-4 font-medium">Kandydat</th>
            <th className="py-2 pr-4 font-medium">Kontakt</th>
            <th className="py-2 pr-4 font-medium">CV</th>
            <th className="py-2 pr-4 font-medium">Wiadomość</th>
            <th className="py-2 pr-4 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {zgloszenia.map((zgloszenie) => (
            <tr key={zgloszenie.id} className="border-b border-black/5 align-top">
              <td className="py-3 pr-4">
                {zgloszenie.imie} {zgloszenie.nazwisko}
              </td>
              <td className="py-3 pr-4">
                <a href={`mailto:${zgloszenie.email}`} className="underline">
                  {zgloszenie.email}
                </a>
                {zgloszenie.telefon && <div>{zgloszenie.telefon}</div>}
              </td>
              <td className="py-3 pr-4">
                {zgloszenie.cv_link ? (
                  <a
                    href={zgloszenie.cv_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    Otwórz CV
                  </a>
                ) : (
                  <span className="text-neutral-400">brak</span>
                )}
              </td>
              <td className="max-w-xs py-3 pr-4">{zgloszenie.wiadomosc ?? "—"}</td>
              <td className="py-3 pr-4">
                <form
                  action={zaktualizujStatusZgloszenia.bind(null, zgloszenie.id, ofertaId)}
                  className="flex items-center gap-2"
                >
                  <label htmlFor={`status-${zgloszenie.id}`} className="sr-only">
                    Status zgłoszenia od {zgloszenie.imie} {zgloszenie.nazwisko}
                  </label>
                  <select
                    id={`status-${zgloszenie.id}`}
                    name="status"
                    defaultValue={zgloszenie.status}
                    className="rounded-md border border-black/15 px-2 py-1 text-sm"
                  >
                    {Object.entries(ETYKIETY_STATUSU_ZGLOSZENIA).map(([wartosc, etykieta]) => (
                      <option key={wartosc} value={wartosc}>
                        {etykieta}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-md border border-black/15 px-2 py-1 text-xs hover:bg-neutral-50"
                  >
                    Zapisz
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
