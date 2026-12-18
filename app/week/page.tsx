"use client"

// /week: one question, "which of these happened to you this week?", on a quiet night screen.
// No character: each card gets one honest sentence back. Then the hand-off to the 30 seconds.

import { useEffect, useRef, useState } from "react"
import { Botao, Ceu, Escolhas, Resposta, useIr, type Opcao } from "@/components/cena"
import { gravar } from "@/lib/estado"

// What the client's people actually live: high-functioning stress, anxiety and panic with no cause,
// people-pleasing, the "not enough" voice, feeling stuck, feeling unloved, wanting peace, and
// perimenopause/menopause ("not feeling like myself": see pesquisa.md). The three that show up most in
// the client's own Google reviews come first. Lived words, never diagnoses.
// The ids feed the journal (lib/linhas.ts) and the sales page (Vendas.tsx); 1 and 3 were removed.
const OPCOES: Opcao[] = [
  { id: "2", forte: "My heart raced and my mind wouldn’t stop,", resto: "and nothing was even wrong." },
  { id: "5", forte: "A voice in my head said I’m not enough.", resto: "Part of me believed it." },
  { id: "6", forte: "I felt stuck,", resto: "like nothing would ever change." },
  { id: "9", forte: "I didn’t feel like myself.", resto: "Up at 3 a.m., rage out of nowhere. I think it’s my hormones." },
  { id: "4", forte: "I said yes", resto: "when everything in me wanted to say no." },
  { id: "7", forte: "I felt unloved,", resto: "even by people who say they love me." },
  { id: "8", forte: "I wondered what all of this is for.", resto: "I just wanted some peace." },
]

const REACOES: Record<string, string> = {
  "2": "Nothing was wrong, and your body sounded the alarm anyway. Remember that. It matters.",
  "4": "Because letting someone down feels worse than running yourself into the ground.",
  "5": "That voice sounds like you. It isn't you. You'll see where it came from.",
  "6": "Stuck, even after everything you've tried. That doesn't mean you can't change. It means something hasn't been reached yet.",
  "7": "Loved on paper, but not felt. That ache is real. And you are not too much.",
  "8": "Not more success. Not more answers. Peace. That's not too much to ask.",
  "9": "Your body changed the rules, and nobody told you the new ones. You're not imagining it.",
}

export default function Semana() {
  const ir = useIr("/pause")
  const [escolha, setEscolha] = useState<string | null>(null)
  const [convite, setConvite] = useState(false)
  const fimRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!escolha) return
    const t = setTimeout(() => setConvite(true), 2400)
    return () => clearTimeout(t)
  }, [escolha])

  useEffect(() => {
    if (escolha) fimRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [escolha, convite])

  const escolher = (id: string) => {
    setEscolha(id)
    gravar({ echo: Number(id) })
  }

  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-noite">
      <Ceu qtd={70} semente={11} />
      <div className="relative z-10 mx-auto flex max-w-[34rem] flex-col gap-5 px-5 pb-14 pt-[max(2.5rem,8dvh)]">
        <div className="surgir">
          <p className="text-[15.5px] text-suave">It isn&apos;t only the evenings.</p>
          <h1 className="mt-2 font-display text-[clamp(1.35rem,5.6vw,2rem)] font-normal leading-tight text-white">
            Which of these happened to you <span className="text-teal-claro">this week</span>?
          </h1>
          <p className="mt-2 text-[15.5px] text-suave">Tap the one that feels most true. There&apos;s no wrong answer.</p>
        </div>

        <Escolhas opcoes={OPCOES} escolhida={escolha} aoEscolher={escolher} />

        {escolha && <Resposta>{REACOES[escolha]}</Resposta>}
        {/* Safety net: whoever picks "stuck" sees, quietly, where to get help right now. */}
        {escolha === "6" && (
          <p className="surgir pl-1 text-[14px] leading-snug text-suave" style={{ animationDelay: "400ms" }}>
            If it ever feels like too much, you can call or text{" "}
            <a href="tel:988" className="font-semibold text-white underline decoration-teal-claro/60 underline-offset-2">988</a>, any time.
          </p>
        )}
        {convite && (
          <>
            <div className="surgir mt-2 flex flex-col gap-1.5 text-[clamp(1.15rem,4.6vw,1.4rem)] leading-snug text-white">
              <p>You don&apos;t have to fix any of that tonight.</p>
              <p className="surgir" style={{ animationDelay: "1400ms" }}>
                Instead, I&apos;d invite you to <strong className="font-semibold text-teal-claro">let yourself feel something different.</strong> It takes 30 seconds.
              </p>
            </div>
            <Botao onClick={ir} atraso={2400} className="self-center">
              Show me
            </Botao>
          </>
        )}
        <div ref={fimRef} />
      </div>
    </main>
  )
}
