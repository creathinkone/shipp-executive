import Link from "next/link";
import FormularzRejestracji from "@/components/FormularzRejestracji";

export default function StronaRejestracji() {
  return (
    <div className="mx-auto max-w-sm space-y-6 px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Załóż konto</h1>
      <FormularzRejestracji />
      <p className="text-center text-sm text-neutral-600">
        Masz już konto?{" "}
        <Link href="/logowanie" className="underline">
          Zaloguj się
        </Link>
      </p>
    </div>
  );
}
