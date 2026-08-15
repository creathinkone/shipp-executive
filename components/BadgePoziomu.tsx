import { nazwaPoziomu } from "@/lib/dzialy";

export default function BadgePoziomu({ poziom }: { poziom: string }) {
  return (
    <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
      {nazwaPoziomu(poziom)}
    </span>
  );
}
