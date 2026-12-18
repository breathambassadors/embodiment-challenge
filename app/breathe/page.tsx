"use client"

import { useEffect, useRef, useState } from "react"
import { BalaoEcho, Botao, Ceu, Escolhas, FotoEcho, falaNoTempo, useIr, useTempo, type Fala, type Opcao } from "@/components/cena"
import { CirculoDeRespirar } from "@/components/circulo"
import { Pendente } from "@/components/kit/base"
import { arquivo } from "@/lib/arquivos"
import { gravar } from "@/lib/estado"

const A1 = arquivo(6)
const DURACAO = 90

const t = (s: string) => <strong className="font-semibold text-teal-claro">{s}</strong>
const mao = "font-mao text-[1.35em]"

const GUIA: Fala[] = [
  { de: 0, texto: <>Ninety seconds. {t("Just for you.")}</> },
  { de: 6, texto: <>There&apos;s {t("no right")} way.</> },
  { de: 13, texto: <>Breathe {t("in")}…</> },
  { de: 18, texto: <>and {t("out")}… like a sigh.</> },
  { de: 24, texto: <>In… and {t("longer out")}.</> },
  { de: 36, texto: <>A hand on your heart, {t("if you'd like.")}</> },
  { de: 44, texto: <span className={mao}>I&apos;m allowed to <span className="text-teal-claro">rest.</span></span> },
  { de: 56, texto: <span className={mao}>I&apos;m allowed to rest.</span> },
  { de: 68, texto: <>Notice what&apos;s {t("different.")}</> },
  { de: 78, texto: <>You just made something {t("new.")}</> },
]

const OPCOES: Opcao[] = [
  { id: "1", forte: "My shoulders dropped." },
  { id: "2", forte: "My mind got a little quieter." },
  { id: "3", forte: "I felt emotional." },
  { id: "4", forte: "I felt a little calmer." },
  { id: "5", forte: "Honestly, not much yet." },
]

const REACOES: Record<string, string> = {
  "1": "That's your body saying 'oh, we're allowed to do that?' Yes. You are.",
  "2": "Ninety seconds of quiet. On a phone. Imagine what a whole evening does.",
  "3": "That's okay. That's often what it feels like when something you've been holding finally gets a little room.",
  "4": "A little is a lot when your body has been on duty this long.",
  "5": "That's completely normal. One breath on a phone is one tiny echo. That's exactly why it's done in a room built for it, again and again.",
}

type Fase = "antes" | "pratica" | "pergunta"

export default function Breathe() {
  const ir = useIr("/inside")
  const [fase, setFase] = useState<Fase>("antes")
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [escolha, setEscolha] = useState<string | null>(null)
  const [convite, setConvite] = useState(false)
  const fimRef = useRef<HTMLDivElement>(null)
  const { t: tempo, acabou } = useTempo(fase === "pratica", DURACAO, A1.link ? audio : null)

  useEffect(() => {
    if (acabou && fase === "pratica") {
      const id = setTimeout(() => setFase("pergunta"), 1200)
      return () => clearTimeout(id)
    }
  }, [acabou, fase])

  useEffect(() => {
    if (fase === "pergunta") audioRef.current?.pause()
  }, [fase])

  useEffect(() => {
    if (!escolha) return
    const id = setTimeout(() => setConvite(true), 2600)
    return () => clearTimeout(id)
  }, [escolha])

  useEffect(() => {
    if (escolha) fimRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [escolha, convite])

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

  const guia = falaNoTempo(GUIA, tempo)

  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-[#070915]">
      <Ceu qtd={120} semente={41} />
      {A1.link && (
        <audio
          ref={(a) => {
            audioRef.current = a
            setAudio(a)
          }}
          src={A1.link}
          preload="auto"
        />
      )}

      {fase === "antes" && (
        <div className="relative z-10 flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
          <h1 className="surgir font-display text-[clamp(1.6rem,6.6vw,2.6rem)] font-normal leading-tight text-white" style={{ textWrap: "balance" }}>
            Ninety seconds that are <span className="text-teal-claro">only yours.</span>
          </h1>
          <p className="surgir max-w-[24rem] text-[17px] leading-snug text-texto/85" style={{ animationDelay: "200ms" }}>
            Hold the circle as you breathe in. Let go as you breathe out.
          </p>
          <Botao onClick={comecar} atraso={450}>
            Begin with Amy
          </Botao>
        </div>
      )}

      {fase === "pratica" && (
        <div className="relative z-10 flex min-h-dvh flex-col items-center justify-between px-6 pb-6 pt-[max(1.5rem,5dvh)] text-center">
          {!A1.link ? <Pendente numero={A1.numero} className="aparecer rounded-xl !px-4 !py-2.5" /> : <span />}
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
          <div className="surgir flex items-center gap-3">
            <FotoEcho size={40} />
            <h1 className="font-display text-[clamp(1.4rem,5.8vw,2rem)] font-normal leading-tight text-white">What did you notice?</h1>
          </div>
          <Escolhas
            opcoes={OPCOES}
            escolhida={escolha}
            aoEscolher={(id) => {
              setEscolha(id)
              gravar({ notou: Number(id) })
            }}
          />
          {escolha && <BalaoEcho>&ldquo;{REACOES[escolha]}&rdquo;</BalaoEcho>}
          {convite && (
            <>
              <BalaoEcho>
                &ldquo;That was <strong className="font-semibold text-white">one new echo.</strong> Ninety seconds. Now imagine it in a room built for it, held by people who know what they&apos;re doing.{" "}
                <strong className="font-semibold text-white">Want to see where it happens?</strong>&rdquo;
              </BalaoEcho>
              <Botao onClick={ir} atraso={500} className="self-center">
                Show me the room
              </Botao>
            </>
          )}
          <div ref={fimRef} />
        </div>
      )}
    </main>
  )
}
