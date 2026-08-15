import { nazwaDzialu } from "@/lib/dzialy";

export default function ZnacznikDzialu({ dzial }: { dzial: string }) {
  return (
    <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-900">
      {nazwaDzialu(dzial)}
    </span>
  );
}
