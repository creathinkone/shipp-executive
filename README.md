# KadraPraca — portal ogłoszeniowy pracy dla kadry menedżerskiej

Portal z ogłoszeniami o pracę skierowany wyłącznie do kierowników, dyrektorów, C-level,
zarządów, rad nadzorczych i founderów/właścicieli. Sercem produktu jest wyszukiwarka:
filtrowanie po stałej liście działów (jedno ogłoszenie może mieć kilka tagów) oraz po
poziomie stanowiska.

Firmy dodają ogłoszenia przez formularz albo wklejają gotowy tekst / wgrywają PDF —
wbudowana AI rozbija treść na stanowisko, opis firmy, obowiązki, wymagania i sugeruje tagi
działów oraz poziom. Wynik AI **nigdy nie trafia na żywo automatycznie** — firma zawsze
przegląda i poprawia dane, zanim ogłoszenie zostanie opublikowane.

Kandydaci aplikują przez wbudowany kreator zgłoszenia (bez wymogu zakładania konta) albo
zostają przekierowani do zewnętrznego systemu rekrutacyjnego firmy, jeśli taki jest podany.
Założenie konta kandydata jest opcjonalne, ale pozwala śledzić status własnych zgłoszeń.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Supabase (Postgres, RLS).
Logowanie to własna, prosta implementacja e-mail + hasło (bez Supabase Auth) — patrz
sekcja "Jak działa logowanie" niżej.

## Uruchomienie

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run start
```

Migrację `supabase/migrations/0001_schemat.sql` należy wykonać na instancji Supabase przed
pierwszym uruchomieniem.

## Zmienne środowiskowe

| Zmienna | Do czego służy |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | adres projektu Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | klucz anon Supabase |
| `NEXT_PUBLIC_SUPABASE_SCHEMA` | nazwa schematu tej aplikacji w Supabase |
| `SESSION_SECRET` | sekret do podpisywania ciasteczka sesji (dowolny losowy ciąg, tylko po stronie serwera) |
| `ANTHROPIC_API_KEY` | klucz do Anthropic API — zasila funkcję "wypełnij automatycznie (AI)" |

## Jak działa logowanie

Stanowisko klienta to "zwykły e-mail i hasło", bez planów płatnych. Hasła są hashowane po
stronie bazy (`pgcrypto`, `crypt()`/`gen_salt('bf')`) przez funkcje SQL
`rejestruj_uzytkownika` i `zaloguj_uzytkownika` (`security definer`) — to jedyna droga
dostępu do tabeli `uzytkownicy`; nie ma żadnej polityki RLS pozwalającej klientowi odczytać
czy zapisać tę tabelę bezpośrednio, więc hash hasła nigdy nie opuszcza bazy. Sesja po
zalogowaniu to podpisany (HMAC, `SESSION_SECRET`) ciasteczko `httpOnly` z danymi konta —
bez dodatkowej tabeli sesji w bazie.

**Świadome ograniczenie tego etapu:** klucz `anon` jest jawny w kodzie strony, a ten model
logowania (bez pełnego Supabase Auth i tokenów JWT) nie pozwala wymusić na poziomie RLS
"edytuj tylko swój wiersz" — Postgres nie ma w tym modelu żadnej wiarygodnej informacji o
tym, kto pyta. Polityki RLS na tabelach `firmy`, `oferty`, `oferty_dzialy` i `zgloszenia` są
więc otwarte na operacje, które aplikacja faktycznie wykonuje (patrz komentarze w
migracji), a pilnowanie "czy to na pewno Twoje ogłoszenie/zgłoszenie" dzieje się w akcjach
serwerowych na podstawie zweryfikowanej sesji. Jest to świadomy kompromis odpowiedni na ten
etap projektu; docelowe wzmocnienie wymagałoby przejścia na Supabase Auth.

## Założenia przyjęte przy generowaniu (brakujące szczegóły)

- **Import przez link do innego ogłoszenia (np. z LinkedIn) został porzucony** — zgodnie
  z uwagą klienta w rozmowie doprecyzowującej. Import AI działa z wklejonego tekstu albo
  wgranego pliku PDF.
- **CV kandydata to link** (Google Drive, Dropbox, LinkedIn itd.), nie wgrywany plik.
  Ten etap projektu nie korzysta z Supabase Storage — to zasób globalny dla całego
  projektu Supabase, współdzielony między aplikacjami, poza schematem tej aplikacji.
- **PDF ogłoszenia nie jest parsowany biblioteką** — trafia bezpośrednio do modelu Claude
  jako dokument (`content: [{ type: "document" }]`), model czyta go i dekomponuje w jednym
  wywołaniu. Dzięki temu nie trzeba dokładać do projektu żadnej biblioteki do PDF.
  Wywołanie AI idzie zwykłym `fetch` do `api.anthropic.com`, bez SDK.
  Model: `claude-sonnet-5`.
  Wynik ten sam etap nazywa "akceptacją osoby wystawiającej ogłoszenie": AI tylko
  wypełnia formularz, firma zawsze zatwierdza go ręcznie przed publikacją.
- **Status oferty** ograniczony do trzech wartości: `szkic`, `opublikowana`, `zamknieta` —
  "akceptacja" z briefu to właśnie ręczne zatwierdzenie szkicu przez firmę, bez osobnej
  kolejki moderacji.
- **Obowiązki i wymagania** trzymane jako tekst z jednym punktem w linii (nie osobna
  tabela/tablica) — prostszy edytor, wystarczający na ten etap.

## Struktura

```
app/                     strony (App Router)
components/              komponenty UI, jeden plik = jedna odpowiedzialność
lib/                      klient Supabase, sesja, typy, wywołanie AI
lib/akcje/                akcje serwerowe (rejestracja, logowanie, oferty, zgłoszenia, AI)
supabase/migrations/      schemat bazy i polityki RLS
```
