import { DZIALY, POZIOMY, type DzialId, type PoziomId } from "@/lib/dzialy";

export type WynikDekompozycji = {
  stanowisko: string;
  opis_firmy: string;
  obowiazki: string;
  wymagania: string;
  sugerowany_poziom: PoziomId;
  sugerowane_dzialy: DzialId[];
};

const ID_DZIALOW = DZIALY.map((d) => d.id);
const ID_POZIOMOW = POZIOMY.map((p) => p.id);

const INSTRUKCJA_SYSTEMOWA = `Jesteś asystentem portalu ogłoszeniowego pracy dla kadry menedżerskiej.
Na podstawie treści ogłoszenia o pracę rozbij je na strukturę i zwróć WYŁĄCZNIE poprawny JSON,
bez żadnego tekstu przed ani po, w dokładnie takim kształcie:

{
  "stanowisko": string,
  "opis_firmy": string,
  "obowiazki": string (punkty oddzielone znakiem nowej linii, bez numeracji i myślników),
  "wymagania": string (punkty oddzielone znakiem nowej linii, bez numeracji i myślników),
  "sugerowany_poziom": jedna z wartości: ${ID_POZIOMOW.join(", ")},
  "sugerowane_dzialy": tablica złożona z wartości spośród: ${ID_DZIALOW.join(", ")}
}

Zasady:
- "sugerowany_poziom" dobierz na podstawie rangi stanowiska (kierownik / dyrektor / C-level / zarząd,
  rada nadzorcza / właściciel, founder).
- "sugerowane_dzialy" może zawierać więcej niż jedną wartość, gdy stanowisko łączy kilka obszarów
  odpowiedzialności. Użyj "inne", jeśli żaden dział nie pasuje.
- Jeśli w treści brakuje opisu firmy, wpisz pusty string.
- Pisz po polsku, bez wprowadzania informacji, których nie ma w źródle.`;

function zbudujKlucz(): string {
  const klucz = process.env.ANTHROPIC_API_KEY;
  if (!klucz) {
    throw new Error("Brak zmiennej środowiskowej ANTHROPIC_API_KEY.");
  }
  return klucz;
}

function wyczyscJson(tekst: string): string {
  const dopasowanie = tekst.match(/\{[\s\S]*\}/);
  return dopasowanie ? dopasowanie[0] : tekst;
}

function zwaliduj(surowe: unknown): WynikDekompozycji {
  const obiekt = surowe as Record<string, unknown>;

  const sugerowanyPoziom = ID_POZIOMOW.includes(obiekt.sugerowany_poziom as PoziomId)
    ? (obiekt.sugerowany_poziom as PoziomId)
    : "kierownik";

  const sugerowaneDzialySurowe = Array.isArray(obiekt.sugerowane_dzialy)
    ? (obiekt.sugerowane_dzialy as unknown[])
    : [];
  const sugerowaneDzialy = sugerowaneDzialySurowe.filter((d): d is DzialId =>
    ID_DZIALOW.includes(d as DzialId)
  );

  return {
    stanowisko: typeof obiekt.stanowisko === "string" ? obiekt.stanowisko : "",
    opis_firmy: typeof obiekt.opis_firmy === "string" ? obiekt.opis_firmy : "",
    obowiazki: typeof obiekt.obowiazki === "string" ? obiekt.obowiazki : "",
    wymagania: typeof obiekt.wymagania === "string" ? obiekt.wymagania : "",
    sugerowany_poziom: sugerowanyPoziom,
    sugerowane_dzialy: sugerowaneDzialy.length > 0 ? sugerowaneDzialy : ["inne"],
  };
}

async function wywolajClaude(tresciUzytkownika: Array<Record<string, unknown>>) {
  const odpowiedz = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": zbudujKlucz(),
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 2000,
      system: INSTRUKCJA_SYSTEMOWA,
      messages: [{ role: "user", content: tresciUzytkownika }],
    }),
  });

  if (!odpowiedz.ok) {
    throw new Error(`Błąd wywołania AI (${odpowiedz.status}).`);
  }

  const dane = await odpowiedz.json();
  const tekst = dane?.content?.[0]?.text;
  if (typeof tekst !== "string") {
    throw new Error("Nieoczekiwana odpowiedź AI.");
  }

  return zwaliduj(JSON.parse(wyczyscJson(tekst)));
}

export async function dekomponujZTekstu(tresc: string): Promise<WynikDekompozycji> {
  return wywolajClaude([{ type: "text", text: `Treść ogłoszenia:\n\n${tresc}` }]);
}

// PDF trafia do modelu bezpośrednio jako dokument (Claude czyta go samodzielnie),
// więc nie trzeba wprowadzać do projektu żadnej biblioteki parsującej PDF.
export async function dekomponujZPdf(pdfBase64: string): Promise<WynikDekompozycji> {
  return wywolajClaude([
    {
      type: "document",
      source: { type: "base64", media_type: "application/pdf", data: pdfBase64 },
    },
    { type: "text", text: "Rozbij powyższe ogłoszenie o pracę zgodnie z instrukcją." },
  ]);
}
