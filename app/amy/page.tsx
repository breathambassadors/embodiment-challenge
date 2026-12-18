"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { falaNoTempo, useIr, useTempo, type Fala } from "@/components/cena"
import {
  IconeAltoFalante,
  IconeContatos,
  IconeMais,
  IconeMudo,
  IconeTeclado,
  IconeTelefoneCheio,
  IconeVideo,
  Moldura,
  Pendente,
} from "@/components/kit/base"
import { T } from "@/components/kit/textos"
import { arquivo } from "@/lib/arquivos"

const A2 = arquivo(9)
const FOTO = arquivo(8).link ?? "/estudio/amy.webp"
const DURACAO = 85

const ROTEIRO: { de: number; texto: string }[] = [
  { de: 0, texto: "Hi, it's Amy, from Breath Ambassadors. Echo told me you made it all the way here." },
  { de: 6, texto: "And that you breathed with me. I'm really glad." },
  { de: 10.5, texto: "I want to tell you about one hour. An hour where you get to put everything else aside and focus on yourself." },
  { de: 18.5, texto: "It's called a Discovery Consultation, and it's time set aside just for you." },
  { de: 24, texto: "You walk in, someone greets you at the door with a smile, a hug if that feels right for you, and a cup of warm tea." },
  { de: 33.5, texto: "You sit with one of our certified, trauma-informed team for about an hour." },
  { de: 38.5, texto: "You share as much or as little as you want." },
  { de: 42.5, texto: "You feel the room. We show you around our healing space." },
  { de: 47.5, texto: "It's not a breathwork session. It's an opportunity to feel heard, understood and supported." },
  { de: 53, texto: "And yes, we'll talk about the program. Every detail, including the investment, in plain numbers." },
  { de: 59, texto: "But nobody's going to push you. Pressure doesn't work for what we do here." },
  { de: 64, texto: "It has to be in person. You can't feel our space through a screen." },
  { de: 69.5, texto: "My only goal is that you walk out less stressed than when you walked in." },
  { de: 76, texto: "You've spent so long taking care of everyone. Let us take care of you for an hour." },
  { de: 82.5, texto: "I'd love to meet you." },
]

/** A legenda ao vivo, em pedaços de 2 a 4 palavras, distribuídos no tempo de cada fala. */
function emPedacos(linhas: { de: number; texto: string }[], fim: number): Fala[] {
  const out: Fala[] = []
  linhas.forEach((l, i) => {
    const ate = linhas[i + 1]?.de ?? fim
    const palavras = l.texto.split(" ")
    const grupos: string[] = []
    for (let k = 0; k < palavras.length; ) {
      const resto = palavras.length - k
      const n = resto <= 4 ? resto : resto === 5 ? 3 : 3
      grupos.push(palavras.slice(k, k + n).join(" "))
      k += n
    }
    const passo = (ate - l.de) / grupos.length
    grupos.forEach((g, j) => out.push({ de: l.de + j * passo, texto: g }))
  })
  return out
}

type Fase = "tocando" | "chamada" | "encerrada"

export default function Amy() {
  const ir = useIr("/salespage")
  const [fase, setFase] = useState<Fase>("tocando")
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [botao, setBotao] = useState(false)
  const legendas = useMemo(() => emPedacos(ROTEIRO, DURACAO), [])
  const { t, acabou } = useTempo(fase === "chamada" && !!A2.link, DURACAO, A2.link ? audio : null)

  useEffect(() => {
    if (acabou && fase === "chamada") {
      const a = setTimeout(() => setFase("encerrada"), 400)
      return () => clearTimeout(a)
    }
  }, [acabou, fase])

  // Com o áudio: o botão vem depois que a chamada termina. Sem ele: a fala fica inteira na tela e o botão vem junto
  // (a cliente não viu o botão que esperava 4 s).
  useEffect(() => {
    if (fase === "encerrada" || (!A2.link && fase === "chamada")) {
      const a = setTimeout(() => setBotao(true), A2.link ? 1500 : 600)
      return () => clearTimeout(a)
    }
  }, [fase])

  useEffect(() => () => audioRef.current?.pause(), [])

  const atender = () => {
    const a = audioRef.current
    if (a) a.play().catch(() => {})
    setFase("chamada")
  }

  const fala = falaNoTempo(legendas, t)
  const relogio = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`

  return (
    <Moldura hora="11:04" escuro fundo="#06070f">
      <div className="relative flex h-full flex-col overflow-hidden bg-black text-white">
        {A2.link && (
          <audio
            ref={(a) => {
              audioRef.current = a
              setAudio(a)
            }}
            src={A2.link}
            preload="auto"
          />
        )}

        {/* O pôster do contato: a foto da Amy, como no iPhone */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={FOTO}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover object-top transition-[opacity,transform] duration-700 ${fase === "tocando" ? "opacity-100" : "scale-110 opacity-35 blur-xl"}`}
        />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.55)_0%,transparent_30%,transparent_55%,rgb(0_0_0/0.85)_100%)]" />

        {fase === "tocando" ? (
          <>
            <div className="relative z-10 px-6 pt-14 text-center">
              <div className="text-[14px] text-white/75">{T.sonando}</div>
              <h1 className="mt-1 text-[38px] font-semibold leading-none tracking-tight">Amy Davenport</h1>
              <div className="mt-2 text-[14.5px] text-white/80">Breath Ambassadors · Lake Orion, MI</div>
              <div className="mx-auto mt-4 w-fit rounded-2xl bg-white/15 px-4 py-2 text-[15px] backdrop-blur-md">Hi, it&apos;s Amy. Got a minute?</div>
            </div>
            <div className="relative z-10 mt-auto flex flex-col items-center gap-2 pb-14">
              <button
                type="button"
                onClick={atender}
                aria-label={`${T.aceptar} the call from Amy Davenport`}
                className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#30d158] shadow-[0_10px_30px_-6px_rgb(48_209_88/0.7)] transition-transform active:scale-95"
              >
                <IconeTelefoneCheio size={34} />
              </button>
              <span className="text-[15px] font-medium">{T.aceptar}</span>
            </div>
          </>
        ) : (
          <>
            <div className="relative z-10 px-6 pt-14 text-center">
              <div className="mx-auto mb-3 h-20 w-20 overflow-hidden rounded-full ring-2 ring-white/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={FOTO} alt="" className="h-full w-full object-cover object-top" />
              </div>
              <h1 className="text-[30px] font-semibold leading-none tracking-tight">Amy Davenport</h1>
              <div className="mt-2 text-[16px] tabular-nums text-white/75">{fase === "encerrada" ? T.chamadaEncerrada : A2.link ? relogio : "Amy’s message"}</div>
              {!A2.link && <Pendente numero={A2.numero} className="mx-auto mt-4 w-fit rounded-xl !px-4 !py-2" />}
            </div>

            {!A2.link ? (
              <div className="relative z-10 flex min-h-0 flex-1 flex-col px-5 pt-4 pb-6">
                <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-black/55 px-5 py-4 text-[16.5px] leading-relaxed text-white/95">
                  {ROTEIRO.map((l) => (
                    <p key={l.de} className="mb-2 last:mb-0">{l.texto}</p>
                  ))}
                </div>
                <div className="flex min-h-[72px] items-end justify-center pt-4">
                  {botao && (
                    <button
                      type="button"
                      onClick={ir}
                      className="surgir inline-flex min-h-[56px] items-center justify-center rounded-full bg-violeta px-9 text-[18px] font-semibold tracking-wide text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.16)]"
                    >
                      See my hour
                    </button>
                  )}
                </div>
              </div>
            ) : (
            <>
            <div className="relative z-10 flex flex-1 items-center justify-center px-6">
              {fase === "chamada" && fala && (
                <p key={fala.de} className="legenda rounded-2xl bg-black/45 px-4 py-2.5 text-center text-[21px] font-medium leading-snug backdrop-blur-sm" aria-live="polite">
                  {fala.texto}
                </p>
              )}
              {botao && (
                <button
                  type="button"
                  onClick={ir}
                  className="surgir inline-flex min-h-[56px] items-center justify-center rounded-full bg-violeta px-9 text-[18px] font-semibold tracking-wide text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.16)]"
                >
                  See my hour
                </button>
              )}
            </div>

            <div className={`relative z-10 grid grid-cols-3 gap-x-6 gap-y-5 px-10 pb-6 transition-opacity duration-500 ${fase === "encerrada" ? "opacity-30" : ""}`} aria-hidden>
              {[
                [<IconeMudo key="m" size={28} />, T.silencio],
                [<IconeTeclado key="k" size={26} />, T.teclado],
                [<IconeAltoFalante key="a" size={28} />, T.altavoz],
                [<IconeMais key="p" size={28} />, T.agregar],
                [<IconeVideo key="v" size={28} />, T.video],
                [<IconeContatos key="c" size={28} />, T.contactos],
              ].map(([icone, nome], k) => (
                <span key={k} className="flex flex-col items-center gap-1.5">
                  <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-white/18 backdrop-blur-md">{icone}</span>
                  <span className="text-[12.5px] text-white/85">{nome}</span>
                </span>
              ))}
            </div>
            <div className={`relative z-10 flex justify-center pb-10 transition-opacity duration-500 ${fase === "encerrada" ? "opacity-30" : ""}`} aria-hidden>
              <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-[#ff3b30]">
                <IconeTelefoneCheio size={30} className="rotate-[135deg]" />
              </span>
            </div>
            </>
            )}
          </>
        )}
      </div>
    </Moldura>
  )
}
