import Link from "next/link";

export default function ZgloszenieWyslane() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Zgłoszenie wysłane</h1>
      <p className="text-neutral-600">
        Firma otrzymała Twoje zgłoszenie i skontaktuje się, jeśli profil będzie pasował do
        stanowiska. Jeśli masz konto kandydata, status zgłoszenia zobaczysz w swoim panelu.
      </p>
      <Link href="/oferty" className="inline-block text-sm underline">
        Wróć do listy ogłoszeń
      </Link>
    </div>
  );
}
