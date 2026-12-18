"use client"

// Depois de agendar (/salespage?booked=1): a cena de confirmação. Sem seções de venda, sem calendário.

import { Ceu, FotoEcho, Vela, type Fala } from "@/components/cena"
import { VideoComLegenda } from "@/components/midia"
import { arquivo } from "@/lib/arquivos"
import { useEstado } from "@/lib/estado"
import { linhasDaDireita } from "@/lib/linhas"

const b = (t: string) => <strong className="font-semibold text-teal-claro">{t}</strong>

const FALAS_V3: Fala[] = [
  { de: 0, texto: <>Look at you. {b("You did something for you.")}</> },
  { de: 3.9, texto: <>You don&apos;t have to be having a bad day to deserve support.</> },
  { de: 7.7, texto: <>Keep this little promise you made to yourself.</> },
  { de: 10.4, texto: <>{b("I'll be cheering you on.")}</> },
]

const FALAS_A3: Fala[] = [
  { de: 0, texto: <>Hi, it&apos;s Amy. Here&apos;s exactly what happens when you walk in.</> },
  { de: 4, texto: <>Someone will meet you at the door. {b("We'll make you tea.")}</> },
  { de: 8, texto: <>You&apos;ll sit with one of our team, and you can share as much or as little as you want.</> },
  { de: 14, texto: <>Then we&apos;ll walk you through this room.</> },
  { de: 18, texto: <>{b("Nothing to prepare.")} Just bring yourself.</> },
  { de: 22, texto: <>And the names of the two people you&apos;d love to give a ticket to.</> },
  { de: 27, texto: <>See you soon.</> },
]

export function Agendado({ quando }: { quando?: string }) {
  const estado = useEstado()
  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-noite">
      <section className="relative overflow-hidden px-5 pb-14 pt-[max(2.5rem,7dvh)]">
        <Ceu qtd={130} semente={14} />
        <Vela className="-bottom-40 -right-32 h-[420px] w-[420px]" />
        <div className="relative z-10 mx-auto flex max-w-[640px] flex-col items-center text-center">
          <div className="surgir w-full max-w-[340px] -rotate-1 rounded-xl bg-papel px-5 py-4 text-left shadow-[0_18px_40px_-12px_rgb(0_0_0/0.8)]">
            <div className="font-mao text-[21px] font-bold leading-none text-[#0b7f6b]">What is still happening</div>
            <div className="mt-2 h-px bg-tinta/15" />
            {estado &&
              linhasDaDireita(estado).map((l) => (
                <p key={l} className="mt-1 font-mao text-[18px] leading-[24px] text-tinta/55">
                  {l}
                </p>
              ))}
            <p className="escrever mt-1.5 font-mao text-[22px] font-bold leading-[28px] text-[#0b7f6b]" style={{ animationDelay: "700ms" }}>
              I booked an hour for me.
            </p>
          </div>
          <h1 className="surgir mt-10 font-display text-[clamp(2rem,8vw,3.4rem)] font-normal leading-[1.08] text-white" style={{ animationDelay: "900ms" }}>
            Your hour is <span className="text-teal-claro">booked.</span>
          </h1>
          <p className="surgir mt-3 text-[clamp(1.05rem,4vw,1.25rem)] text-texto/85" style={{ animationDelay: "1050ms" }}>
            That&apos;s the first line on the other page.
          </p>

          {/* O evento, no jeito do calendário do celular */}
          <div className="surgir mt-9 w-full max-w-[400px] overflow-hidden rounded-[20px] bg-[#1c1c1e] text-left ring-1 ring-white/10" style={{ animationDelay: "1200ms" }}>
            <div className="flex gap-3 px-5 py-4">
              <span aria-hidden className="w-[4px] shrink-0 rounded-full bg-teal" />
              <div className="min-w-0">
                <div className="text-[19px] font-semibold text-white">Discovery Consultation</div>
                <div className="mt-1 text-[15px] text-white/65">Breath Ambassadors · Lake Orion, MI</div>
                <div className="mt-1 text-[15px] text-white/65">{quando || "As in your confirmation"}</div>
              </div>
            </div>
            <div className="border-t border-white/10 px-5 py-3.5 text-[15px] text-white/80">
              <span className="text-white/45">Notes · </span>Tea&apos;s on us. Bring the names of your two people.
            </div>
          </div>
        </div>
      </section>

      <section className="relative px-5 pb-16">
        <div className="mx-auto flex max-w-[640px] flex-col items-center gap-6">
          <VideoComLegenda arquivo={arquivo(10)} falas={FALAS_V3} duracao={12} legendaNoVideo className="h-[min(62dvh,560px)]" />
          <p className="text-center font-display text-[clamp(1.15rem,4.6vw,1.6rem)] font-normal leading-snug text-white" style={{ textWrap: "balance" }}>
            &ldquo;You don&apos;t have to be having a bad day to deserve support. Keep this little promise you made to yourself. <span className="text-teal-claro">I&apos;ll be cheering you on.</span>&rdquo;
          </p>
          <div className="flex items-center gap-2 text-[15px] text-suave">
            <FotoEcho size={28} /> Echo
          </div>
        </div>
      </section>

      <section className="relative bg-noite-2 px-5 py-16">
        <div className="mx-auto flex max-w-[640px] flex-col items-center gap-6">
          <h2 className="text-center font-display text-[clamp(1.3rem,5vw,1.9rem)] font-normal text-white">
            When you <span className="text-teal-claro">walk in</span>
          </h2>
          <VideoComLegenda arquivo={arquivo(11)} falas={FALAS_A3} duracao={30} className="h-[min(62dvh,560px)]" />
        </div>
      </section>

      <section className="relative px-5 py-16">
        <Ceu qtd={60} semente={18} nebulosa={false} deriva={false} className="opacity-70" />
        <div className="relative z-10 mx-auto max-w-[640px]">
          <h2 className="font-display text-[clamp(1.3rem,5vw,1.9rem)] font-normal text-white">
            Before <span className="text-teal-claro">you come</span>
          </h2>
          <ul className="mt-6 flex flex-col gap-4 text-[17px] leading-relaxed text-texto/85">
            <li><strong className="font-semibold text-white">It&apos;s not a breathwork session.</strong> It&apos;s a conversation, a cup of tea and a tour.</li>
            <li><strong className="font-semibold text-white">Share as much or as little as you want.</strong></li>
            <li><strong className="font-semibold text-white">Think of your two people.</strong> Who would you love to give an evening of rest to?</li>
            <li><strong className="font-semibold text-white">If you start to talk yourself out of it,</strong> that&apos;s okay. Come anyway. This hour is for you.</li>
          </ul>
          <div className="mt-12 flex items-center justify-center gap-3">
            <FotoEcho size={44} />
            <p className="font-mao text-[26px] text-teal-claro">See you under the stars.</p>
          </div>
        </div>
      </section>
    </main>
  )
}
