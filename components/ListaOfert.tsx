import KartaOferty, { type DaneKartyOferty } from "@/components/KartaOferty";

export default function ListaOfert({ oferty }: { oferty: DaneKartyOferty[] }) {
  if (oferty.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-black/15 p-6 text-center text-sm text-neutral-500">
        Brak ogłoszeń spełniających podane kryteria.
      </p>
    );
  }

  return (
    <ul className="grid gap-3">
      {oferty.map((oferta) => (
        <li key={oferta.id}>
          <KartaOferty oferta={oferta} />
        </li>
      ))}
    </ul>
  );
}
