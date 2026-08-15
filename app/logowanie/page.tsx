import Link from "next/link";
import FormularzLogowania from "@/components/FormularzLogowania";

export default function StronaLogowania() {
  return (
    <div className="mx-auto max-w-sm space-y-6 px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Zaloguj się</h1>
      <FormularzLogowania />
      <p className="text-center text-sm text-neutral-600">
        Nie masz konta?{" "}
        <Link href="/rejestracja" className="underline">
          Zarejestruj się
        </Link>
      </p>
    </div>
  );
}
