import Link from "next/link";
import BadgePoziomu from "@/components/BadgePoziomu";
import ZnacznikDzialu from "@/components/ZnacznikDzialu";

export type DaneKartyOferty = {
  id: string;
  stanowisko: string;
  poziom: string;
  nazwaFirmy: string;
  dzialy: string[];
};

export default function KartaOferty({ oferta }: { oferta: DaneKartyOferty }) {
  return (
    <Link
      href={`/oferty/${oferta.id}`}
      className="block rounded-lg border border-black/10 bg-white p-5 transition hover:border-emerald-700 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold">{oferta.stanowisko}</h3>
        <BadgePoziomu poziom={oferta.poziom} />
      </div>
      <p className="mt-1 text-sm text-neutral-600">{oferta.nazwaFirmy}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {oferta.dzialy.map((dzial) => (
          <ZnacznikDzialu key={dzial} dzial={dzial} />
        ))}
      </div>
    </Link>
  );
}
