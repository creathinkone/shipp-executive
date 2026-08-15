-- Portal ogłoszeniowy pracy dla kadry menedżerskiej.
-- Uwaga: tabele bez kwalifikacji schematem (Shipp uruchamia migrację już
-- wewnątrz schematu tej aplikacji) i bez ustawiania search_path w funkcjach.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Użytkownicy (firma albo kandydat) — logowanie e-mail + hasło.
-- Hasło trzymane jest wyłącznie jako hash (pgcrypto/bf). Tabela nie ma żadnej
-- polityki dopuszczającej bezpośredni odczyt czy zapis z klienta — cały dostęp
-- idzie przez funkcje rejestruj_uzytkownika / zaloguj_uzytkownika (security
-- definer), które nigdy nie zwracają hasła. Polityki poniżej są celowo
-- zamykające, żeby tabela nie została bez żadnej polityki (patrz zasady RLS).
-- ---------------------------------------------------------------------------

create table if not exists uzytkownicy (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  haslo_hash text not null,
  rola text not null check (rola in ('firma', 'kandydat')),
  imie text not null,
  nazwisko text not null,
  utworzono_o timestamptz not null default now()
);

alter table uzytkownicy enable row level security;

create policy "brak_odczytu_uzytkownicy" on uzytkownicy for select to anon using (false);
create policy "brak_zapisu_uzytkownicy" on uzytkownicy for insert to anon with check (false);
create policy "brak_edycji_uzytkownicy" on uzytkownicy for update to anon using (false) with check (false);

create or replace function rejestruj_uzytkownika(
  p_email text,
  p_haslo text,
  p_rola text,
  p_imie text,
  p_nazwisko text
) returns table (id uuid, rola text, imie text, nazwisko text, email text)
language plpgsql
security definer
as $$
begin
  if p_rola not in ('firma', 'kandydat') then
    raise exception 'Nieznana rola: %', p_rola;
  end if;

  return query
    insert into uzytkownicy (email, haslo_hash, rola, imie, nazwisko)
    values (lower(p_email), crypt(p_haslo, gen_salt('bf')), p_rola, p_imie, p_nazwisko)
    returning uzytkownicy.id, uzytkownicy.rola, uzytkownicy.imie, uzytkownicy.nazwisko, uzytkownicy.email;
end;
$$;

grant execute on function rejestruj_uzytkownika(text, text, text, text, text) to anon;

create or replace function zaloguj_uzytkownika(
  p_email text,
  p_haslo text
) returns table (id uuid, rola text, imie text, nazwisko text, email text)
language plpgsql
security definer
as $$
begin
  return query
    select u.id, u.rola, u.imie, u.nazwisko, u.email
    from uzytkownicy u
    where u.email = lower(p_email)
      and u.haslo_hash = crypt(p_haslo, u.haslo_hash);
end;
$$;

grant execute on function zaloguj_uzytkownika(text, text) to anon;

-- ---------------------------------------------------------------------------
-- Działy — stała, wyczerpująca lista używana do tagowania ofert i filtrowania
-- wyszukiwarki. Zarządzana wyłącznie migracją, aplikacja tylko czyta.
-- ---------------------------------------------------------------------------

create table if not exists dzialy (
  id text primary key,
  nazwa text not null
);

alter table dzialy enable row level security;

create policy "odczyt_dzialy" on dzialy for select to anon using (true);

insert into dzialy (id, nazwa) values
  ('marketing', 'Marketing'),
  ('sprzedaz', 'Sprzedaż'),
  ('operacje', 'Operacje'),
  ('finanse', 'Finanse'),
  ('it', 'IT'),
  ('hr', 'HR i kadry'),
  ('produkcja', 'Produkcja'),
  ('prawo', 'Prawo'),
  ('obsluga_klienta', 'Obsługa klienta'),
  ('logistyka', 'Logistyka i łańcuch dostaw'),
  ('rozwoj_produktu', 'Rozwój produktu i R&D'),
  ('administracja', 'Administracja'),
  ('inne', 'Inne')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Firmy — profil firmy publikującej ogłoszenia.
-- ---------------------------------------------------------------------------

create table if not exists firmy (
  id uuid primary key default gen_random_uuid(),
  uzytkownik_id uuid not null references uzytkownicy (id) on delete cascade,
  nazwa text not null,
  opis text not null default '',
  strona_www text,
  email_kontaktowy text not null,
  utworzono_o timestamptz not null default now()
);

create index if not exists firmy_uzytkownik_id_idx on firmy (uzytkownik_id);

alter table firmy enable row level security;

-- Profil firmy jest publiczny (wyświetlany przy każdej ofercie), więc odczyt
-- jest otwarty. Ograniczenie "edytuj tylko swoją firmę" pilnowane jest po
-- stronie aplikacji (sesja w podpisanym ciasteczku) — przy kluczu anon
-- widocznym w kodzie strony nie da się tego wyegzekwować na poziomie RLS bez
-- pełnego Supabase Auth, którego ten etap projektu nie używa.
create policy "odczyt_firmy" on firmy for select to anon using (true);
create policy "dodanie_firmy" on firmy for insert to anon with check (true);
create policy "edycja_firmy" on firmy for update to anon using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Oferty — ogłoszenia o pracę.
-- ---------------------------------------------------------------------------

create table if not exists oferty (
  id uuid primary key default gen_random_uuid(),
  firma_id uuid not null references firmy (id) on delete cascade,
  stanowisko text not null,
  opis_firmy text not null default '',
  obowiazki text not null default '',
  wymagania text not null default '',
  poziom text not null check (poziom in ('kierownik', 'dyrektor', 'c_level', 'zarzad', 'wlasciciel_founder')),
  status text not null default 'szkic' check (status in ('szkic', 'opublikowana', 'zamknieta')),
  forma_aplikacji text not null default 'wewnetrzna' check (forma_aplikacji in ('wewnetrzna', 'zewnetrzna')),
  link_zewnetrzny text,
  tresc_zrodlowa text,
  utworzono_o timestamptz not null default now(),
  opublikowano_o timestamptz
);

create index if not exists oferty_firma_id_idx on oferty (firma_id);
create index if not exists oferty_status_idx on oferty (status);
create index if not exists oferty_poziom_idx on oferty (poziom);

alter table oferty enable row level security;

-- Jak wyżej: "tylko właściciel edytuje swoją ofertę" pilnuje aplikacja po
-- sprawdzeniu sesji. Odczyt jest szeroki, bo wyszukiwarka jest sednem
-- produktu; aplikacja i tak pokazuje publicznie wyłącznie status = 'opublikowana'.
create policy "odczyt_oferty" on oferty for select to anon using (true);
create policy "dodanie_oferty" on oferty for insert to anon with check (true);
create policy "edycja_oferty" on oferty for update to anon using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Tagi działów przypisane do ofert (jedna oferta = wiele działów).
-- ---------------------------------------------------------------------------

create table if not exists oferty_dzialy (
  oferta_id uuid not null references oferty (id) on delete cascade,
  dzial_id text not null references dzialy (id),
  primary key (oferta_id, dzial_id)
);

create index if not exists oferty_dzialy_dzial_id_idx on oferty_dzialy (dzial_id);

alter table oferty_dzialy enable row level security;

create policy "odczyt_oferty_dzialy" on oferty_dzialy for select to anon using (true);
create policy "dodanie_oferty_dzialy" on oferty_dzialy for insert to anon with check (true);
create policy "usuniecie_oferty_dzialy" on oferty_dzialy for delete to anon using (true);

-- ---------------------------------------------------------------------------
-- Zgłoszenia kandydatów do ofert. CV przyjmujemy jako link (Google Drive,
-- Dropbox, LinkedIn itp.), nie jako wgrywany plik — ten etap projektu nie
-- korzysta z Supabase Storage (to zasób globalny dla całego projektu Supabase,
-- współdzielony między aplikacjami, poza schematem tej aplikacji).
-- ---------------------------------------------------------------------------

create table if not exists zgloszenia (
  id uuid primary key default gen_random_uuid(),
  oferta_id uuid not null references oferty (id) on delete cascade,
  kandydat_id uuid references uzytkownicy (id) on delete set null,
  imie text not null,
  nazwisko text not null,
  email text not null,
  telefon text,
  cv_link text,
  wiadomosc text,
  status text not null default 'nowe' check (status in ('nowe', 'przejrzane', 'pobrano_cv', 'zaproszony', 'odrzucony')),
  utworzono_o timestamptz not null default now(),
  zaktualizowano_o timestamptz not null default now()
);

create index if not exists zgloszenia_oferta_id_idx on zgloszenia (oferta_id);
create index if not exists zgloszenia_kandydat_id_idx on zgloszenia (kandydat_id);

alter table zgloszenia enable row level security;

create policy "odczyt_zgloszenia" on zgloszenia for select to anon using (true);
create policy "dodanie_zgloszenia" on zgloszenia for insert to anon with check (true);
create policy "edycja_zgloszenia" on zgloszenia for update to anon using (true) with check (true);
