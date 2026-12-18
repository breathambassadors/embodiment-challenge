import type { Prova } from "@/lib/provas"

/** O print real da avaliação, com o trecho marcado em teal (marca-texto suave). */
export function PrintAvaliacao({ prova, className = "" }: { prova: Prova; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-[#131314] ring-1 ring-white/10 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={prova.img} alt={`Google review by ${prova.nome}`} width={prova.w} height={prova.h} loading="lazy" className="block h-auto w-full" />
      {prova.marcas.map(([l, t, w, h], i) => (
        <span
          key={i}
          aria-hidden
          className="absolute rounded-[3px] bg-teal-claro/30 mix-blend-screen"
          style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }}
        />
      ))}
    </div>
  )
}
