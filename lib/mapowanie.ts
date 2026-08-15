import type { DaneKartyOferty } from "@/components/KartaOferty";

export type WierszOfertyZRelacjami = {
  id: string;
  stanowisko: string;
  poziom: string;
  firmy: { nazwa: string } | null;
  oferty_dzialy: { dzial_id: string }[] | null;
};

export function doKartyOferty(wiersz: WierszOfertyZRelacjami): DaneKartyOferty {
  return {
    id: wiersz.id,
    stanowisko: wiersz.stanowisko,
    poziom: wiersz.poziom,
    nazwaFirmy: wiersz.firmy?.nazwa ?? "Firma poufna",
    dzialy: (wiersz.oferty_dzialy ?? []).map((d) => d.dzial_id),
  };
}
