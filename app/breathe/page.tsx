"use client"

import { useEffect, useRef, useState } from "react"
import { Botao, Ceu, falaNoTempo, useIr, useTempo, type Fala } from "@/components/cena"
import { CirculoDeRespirar } from "@/components/circulo"
import { Pendente } from "@/components/kit/base"
import { arquivo } from "@/lib/arquivos"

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

// No question here: it was asked in /pause. The breath is the same one, again and longer (repetition is the mechanism).
type Fase = "antes" | "pratica" | "depois"

export default function Breathe() {
  const ir = useIr("/inside")
  const [fase, setFase] = useState<Fase>("antes")
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [passo, setPasso] = useState(0)
  const { t: tempo, acabou } = useTempo(fase === "pratica", DURACAO, A1.link ? audio : null)

  useEffect(() => {
    if (acabou && fase === "pratica") {
      const id = setTimeout(() => setFase("depois"), 1200)
      return () => clearTimeout(id)
    }
  }, [acabou, fase])

  useEffect(() => {
    if (fase === "depois") audioRef.current?.pause()
  }, [fase])

  // The closing lines, one at a time.
  useEffect(() => {
    if (fase !== "depois" || passo >= 3) return
    const id = setTimeout(() => setPasso((p) => p + 1), passo === 0 ? 500 : 3200)
    return () => clearTimeout(id)
  }, [fase, passo])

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
            Same breath. <span className="text-teal-claro">Longer this time.</span>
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
            onClick={() => setFase("depois")}
            className="inline-flex min-h-[44px] items-center px-4 text-[14.5px] text-suave underline decoration-white/20 underline-offset-4 hover:text-texto"
          >
            Continue when you&apos;re ready
          </button>
        </div>
      )}

      {fase === "depois" && (
        <div className="relative z-10 mx-auto flex min-h-dvh max-w-[34rem] flex-col items-center justify-center gap-5 px-6 py-12 text-center" aria-live="polite">
          {passo >= 1 && (
            <p className="surgir text-[clamp(1.35rem,5.6vw,2rem)] leading-snug text-white">
              Twice now. <strong className="font-semibold text-teal-claro">That&apos;s how a new echo starts: again.</strong>
            </p>
          )}
          {passo >= 2 && (
            <p className="surgir text-[clamp(1.15rem,4.6vw,1.45rem)] leading-snug text-texto/90">
              Now imagine it in a room built for it, held by a highly trained, trauma-informed team.
            </p>
          )}
          {passo >= 3 && (
            <>
              <p className="surgir text-[clamp(1.2rem,4.8vw,1.55rem)] font-semibold leading-snug text-white">Want to see where it happens?</p>
              <Botao onClick={ir} atraso={500}>
                Show me the room
              </Botao>
            </>
          )}
        </div>
      )}
    </main>
  )
}
