import { createClient } from "@supabase/supabase-js";

// Każda aplikacja na Shipp dostaje własny schemat Supabase — bez jawnego
// przekazania go do createClient zapytania trafiałyby do domyślnego "public"
// i czytałyby/zapisywały cudze dane.
function utworzKlienta() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const kluczAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const schemat = process.env.NEXT_PUBLIC_SUPABASE_SCHEMA;

  if (!url || !kluczAnon || !schemat) {
    throw new Error(
      "Brak zmiennych środowiskowych Supabase (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_SCHEMA)."
    );
  }

  return createClient(url, kluczAnon, {
    db: { schema: schemat },
  });
}

// Nazwa schematu to zwykły string, więc nie da się jej wpisać w typ SupabaseClient
// (ten jest zawężony do literału "public"). Typ bierzemy z funkcji, która faktycznie
// tworzy klienta.
export type KlientSupabase = ReturnType<typeof utworzKlienta>;

export const supabase = utworzKlienta();
