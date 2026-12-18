"use client"

// /pause: the fast win (Hormozi). Thirty seconds of breath with Amy's voice, about two minutes in, before any
// explanation. Then the free win reveals the bigger problem: it was real, and tonight it will probably be back. Why?

import { useEffect, useMemo, useRef, useState } from "react"
import { Botao, Ceu, Escolhas, Resposta, Sequencia, falaNoTempo, useIr, useTempo, type Fala, type Linha, type Opcao } from "@/components/cena"
import { CirculoDeRespirar } from "@/components/circulo"
import { Pendente } from "@/components/kit/base"
import { arquivo } from "@/lib/arquivos"
import { gravar } from "@/lib/estado"

const A0 = arquivo(12)
const DURACAO = 30

const t = (s: string) => <strong className="font-semibold text-teal-claro">{s}</strong>

const GUIA: Fala[] = [
  { de: 0, texto: <>Thirty seconds. {t("Nothing to fix.")}</> },
  { de: 5, texto: <>Breathe {t("in")}…</> },
  { de: 11, texto: <>and {t("out")}… like a sigh.</> },
  { de: 17, texto: <>In… and {t("longer out.")}</> },
  { de: 24, texto: <>Notice what&apos;s {t("different.")}</> },
]

// The ids feed the sales page bridge (Vendas.tsx, NOTOU).
const OPCOES: Opcao[] = [
  { id: "1", forte: "My shoulders dropped." },
  { id: "2", forte: "My mind got a little quieter." },
  { id: "3", forte: "I felt emotional." },
  { id: "4", forte: "I felt a little calmer." },
  { id: "5", forte: "Honestly, not much yet." },
]

const REACOES: Record<string, string> = {
  "1": "That's your body saying 'oh, we're allowed to do that?' Yes. You are.",
  "2": "Thirty seconds of quiet. On a phone. Imagine what a whole evening does.",
  "3": "That's okay. That's often what it feels like when something you've been holding finally gets a little room.",
  "4": "A little is a lot when your body has been on duty this long.",
  "5": "That's completely normal. Thirty seconds on a phone is a very small thing. Stay with it.",
}

type Fase = "antes" | "pratica" | "pergunta" | "verdade" | "fim"

export default function Pausa() {
  const ir = useIr("/journal")
  const [fase, setFase] = useState<Fase>("antes")
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [escolha, setEscolha] = useState<string | null>(null)
  const fimRef = useRef<HTMLDivElement>(null)
  const { t: tempo, acabou } = useTempo(fase === "pratica", DURACAO, A0.link ? audio : null)

  useEffect(() => {
    if (acabou && fase === "pratica") {
      const id = setTimeout(() => setFase("pergunta"), 1200)
      return () => clearTimeout(id)
    }
  }, [acabou, fase])

  useEffect(() => {
    if (fase !== "pratica") audioRef.current?.pause()
  }, [fase])

  // After her answer: time to read it, then the honest part.
  useEffect(() => {
    if (!escolha) return
    const id = setTimeout(() => setFase("verdade"), 4200)
    return () => clearTimeout(id)
  }, [escolha])

  useEffect(() => {
    if (escolha) fimRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [escolha])

  useEffect(() => () => audioRef.current?.pause(), [])

  const comecar = () => {
    // play() síncrono no toque.
    const a = audioRef.current
    if (a) {
      a.currentTime = 0
      a.play().catch(() => {})
    }
    setFase("pratica")
  }

  // Tactic 4: the free win reveals the bigger problem. Memoized so the sequence never restarts.
  const verdade = useMemo<Linha[]>(
    () => [
      { conteudo: <>Whatever shifted, it didn&apos;t come from figuring anything out. {t("It came from your body.")}</> },
      { conteudo: <>Now the honest part.</> },
      { conteudo: <>Tonight at 10:47, {t("the old pattern will probably be back.")}</>, pausa: 1000 },
      { conteudo: <>Not because the breath didn&apos;t work.</> },
      { conteudo: <>Because something in you keeps playing the same thing, {t("no matter how much you know.")}</>, pausa: 1500 },
      { conteudo: <>So why does it keep coming back?</> },
      { conteudo: <>Let&apos;s start here. {t("What have you already tried?")}</> },
    ],
    [],
  )

  const guia = falaNoTempo(GUIA, tempo)

  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-[#070915]">
      <Ceu qtd={120} semente={43} />
      {A0.link && (
        <audio
          ref={(a) => {
            audioRef.current = a
            setAudio(a)
          }}
          src={A0.link}
          preload="auto"
        />
      )}

      {fase === "antes" && (
        <div className="relative z-10 flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
          <h1 className="surgir font-display text-[clamp(1.6rem,6.6vw,2.6rem)] font-normal leading-tight text-white" style={{ textWrap: "balance" }}>
            Thirty seconds. <span className="text-teal-claro">Nothing to fix.</span>
          </h1>
          <p className="surgir max-w-[24rem] text-[17px] leading-snug text-texto/90" style={{ animationDelay: "250ms", textWrap: "balance" }}>
            <strong className="font-semibold text-white">Amy Davenport</strong>, a certified 9D Breathwork Master Facilitator and founder of Breath Ambassadors in Lake Orion, MI, will breathe with you.
          </p>
          <p className="surgir max-w-[24rem] text-[16px] leading-snug text-suave" style={{ animationDelay: "450ms" }}>
            Hold the circle as you breathe in. Let go as you breathe out.
          </p>
          <Botao onClick={comecar} atraso={700}>
            Breathe with Amy
          </Botao>
        </div>
      )}

      {fase === "pratica" && (
        <div className="relative z-10 flex min-h-dvh flex-col items-center justify-between px-6 pb-6 pt-[max(1.5rem,5dvh)] text-center">
          {!A0.link ? <Pendente numero={A0.numero} className="aparecer rounded-xl !px-4 !py-2.5" /> : <span />}
          <div className="flex flex-col items-center gap-[clamp(1rem,4dvh,2.5rem)]">
            <CirculoDeRespirar rotulo="Hold to breathe in, let go to breathe out" tamanho={150} />
            <p className="flex min-h-[2.6em] max-w-[22rem] items-center justify-center text-[clamp(1.3rem,5.4vw,1.75rem)] leading-snug text-white" aria-live="polite">
              {guia && (
                <span key={guia.de} className="aparecer">
                  {guia.texto}
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFase("pergunta")}
            className="inline-flex min-h-[44px] items-center px-4 text-[14.5px] text-suave underline decoration-white/20 underline-offset-4 hover:text-texto"
          >
            Continue when you&apos;re ready
          </button>
        </div>
      )}

      {fase === "pergunta" && (
        <div className="relative z-10 mx-auto flex max-w-[34rem] flex-col gap-5 px-5 pb-14 pt-[max(2.5rem,9dvh)]">
          <h1 className="surgir font-display text-[clamp(1.4rem,5.8vw,2rem)] font-normal leading-tight text-white">What did you notice?</h1>
          <Escolhas
            opcoes={OPCOES}
            escolhida={escolha}
            aoEscolher={(id) => {
              setEscolha(id)
              gravar({ notou: Number(id) })
            }}
          />
          {escolha && <Resposta>{REACOES[escolha]}</Resposta>}
          <div ref={fimRef} />
        </div>
      )}

      {(fase === "verdade" || fase === "fim") && (
        <div className="relative z-10 flex min-h-dvh flex-col items-center justify-center gap-8 px-6 py-12">
          <Sequencia
            linhas={verdade}
            ritmo={3000}
            aoTerminar={() => setFase("fim")}
            className="flex max-w-[34rem] cursor-default flex-col gap-4 text-center"
            classeLinha="text-[clamp(1.3rem,5.2vw,1.9rem)] leading-snug text-white"
          />
          {fase === "fim" && <Botao onClick={ir}>Open the journal</Botao>}
        </div>
      )}
    </main>
  )
}
