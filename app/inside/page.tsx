"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Ceu, MarcaBA, useIr, type Fala } from "@/components/cena"
import { IconeAviao, IconeCoracao, IconeFechar, IconePontosH, IconeTelefoneCheio, Moldura, Pendente } from "@/components/kit/base"
import { PrintAvaliacao } from "@/components/print"
import { arquivo } from "@/lib/arquivos"
import { AVALIACOES } from "@/lib/provas"

const V2 = arquivo(7)
const CLIPE = "https://cdn.renewalrealm.net/embodiment-challenge/midia/estudio.mp4"
// Trilha dos stories (FreePD, domínio público: "Kalimba Relaxation Music"), já com nível baixo e fades no arquivo.
const MUSICA = "https://cdn.renewalrealm.net/embodiment-challenge/midia/stories-musica.mp3"
const GINA = AVALIACOES[0]

const FALAS_V2: Fala[] = [
  { de: 0, texto: <>This is where <b className="text-teal-claro">new echoes</b> get made.</> },
  { de: 2.6, texto: <>Shoes off. Phone down. Heart open.</> },
  { de: 6.2, texto: <>Come on. Let me show you around.</> },
]

const d = (t: string) => <b className="font-bold text-teal-claro">{t}</b>

type Quadro =
  | { tipo: "v2" }
  // encaixe: foto larga (de grupo) inteira, sobre ela mesma desfocada, como o Instagram mostra foto horizontal.
  | { tipo: "foto"; img: string; escuro?: boolean; encaixe?: boolean; texto: ReactNode[]; pos?: string }
  | { tipo: "enquete"; img?: string; clipe?: boolean; pergunta: string; opcoes: [string, string]; depois?: ReactNode[] }
  | { tipo: "clipe"; texto: ReactNode[] }
  | { tipo: "gina" }
  | { tipo: "imprensa" }

const QUADROS: Quadro[] = [
  { tipo: "v2" },
  { tipo: "foto", img: "/estudio/sala-estrelas.webp", texto: [<>Lake Orion, Michigan.</>, <>{d("A room built for one thing: feeling it.")}</>] },
  { tipo: "foto", img: "/estudio/lugar.webp", texto: [<>Your spot. A bolster. A blanket. An eye mask.</>, <>{d("Your own headphones.")}</>] },
  { tipo: "enquete", img: "/estudio/lugar.webp", pergunta: "Do I have to share my story?", opcoes: ["Out loud? No thanks", "I hope not"] },
  {
    tipo: "foto",
    img: "/estudio/cliente-1.webp",
    pos: "top-[16%]",
    texto: [<>{d("No.")} Nobody has to say their story out loud. Ever.</>, <>Eyes covered. Headphones on. {d("Your own experience.")}</>, <>Alone, together.</>],
  },
  { tipo: "clipe", texto: [<>Candlelight. Blankets. Quiet. {d("Nobody is watching you.")}</>] },
  { tipo: "enquete", clipe: true, pergunta: "What if it gets too intense?", opcoes: ["I'd want to stop", "I'd cry in front of people"] },
  {
    tipo: "foto",
    img: "/estudio/facilitadora.webp",
    texto: [<>{d("You're in control")} the whole time.</>, <>It can feel intense. It can also feel completely safe.</>, <>A trained, trauma-informed team is in the room with you, every minute.</>],
  },
  { tipo: "foto", img: "/estudio/toque.webp", texto: [<>Some people want a hand on their shoulder. Some don&apos;t.</>, <>{d("Optional, consent-based, always your choice.")}</>] },
  {
    tipo: "enquete",
    img: "/estudio/cliente-2.webp",
    pergunta: "Is this basically yoga?",
    opcoes: ["Kind of?", "No idea"],
    depois: [<>{d("No poses.")} Science-based breath and somatic work.</>, <>All faiths welcome. None required.</>],
  },
  { tipo: "foto", img: "/provas/formatura-3.webp", encaixe: true, texto: [<>{d("800+ graduates.")} This is what the last night looks like.</>] },
  { tipo: "gina" },
  { tipo: "imprensa" },
  {
    tipo: "foto",
    img: "/estudio/sala-estrelas.webp",
    escuro: true,
    pos: "top-1/2 -translate-y-1/2",
    texto: [<>{d("The Embodiment Challenge™")}</>, <>4 weeks. 12 sessions. Monday, Tuesday and Wednesday evenings.</>, <>Created right here in Lake Orion.</>, <>{d("But nobody starts here.")}</>],
  },
]

const DUR_FOTO = 5.5

function Textos({ linhas, pos = "bottom-[17%]" }: { linhas: ReactNode[]; pos?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-5 flex flex-col items-center gap-1.5 text-center ${pos}`}>
      {linhas.map((l, i) => (
        <p
          key={i}
          className="surgir text-[17px] font-semibold leading-[1.45] text-white [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
          style={{ animationDelay: `${250 + i * 650}ms` }}
        >
          <span className="rounded-md bg-black/60 px-2 py-0.5">{l}</span>
        </p>
      ))}
    </div>
  )
}

function Enquete({ pergunta, opcoes, voto, aoVotar }: { pergunta: string; opcoes: [string, string]; voto: number | null; aoVotar: (i: number) => void }) {
  return (
    <div className="surgir absolute inset-x-8 top-[34%] z-20 overflow-hidden rounded-2xl bg-white text-center shadow-[0_10px_40px_rgb(0_0_0/0.4)]" onClick={(e) => e.stopPropagation()}>
      <div className="bg-[linear-gradient(90deg,#7638fa,#d6249f,#fd5949)] px-4 py-3 text-[17px] font-bold leading-snug text-white">{pergunta}</div>
      <div className="grid grid-cols-2 divide-x divide-black/10">
        {opcoes.map((o, i) => (
          <button
            key={o}
            type="button"
            disabled={voto !== null}
            onClick={() => aoVotar(i)}
            className={`flex min-h-[58px] items-center justify-center gap-1 px-2 text-[15.5px] font-bold ${
              voto === i ? "text-[#7638fa]" : voto !== null ? "text-black/35" : "text-[#3b5cf0]"
            }`}
          >
            {voto === i && <span className="text-[#7638fa]">✓</span>}
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Inside() {
  const ir = useIr("/amy")
  const [aberto, setAberto] = useState(false)
  const [i, setI] = useState(0)
  const [t, setT] = useState(0)
  const [dur, setDur] = useState(12)
  const [votos, setVotos] = useState<Record<number, number>>({})
  const [ligacao, setLigacao] = useState(false)
  const v2Ref = useRef<HTMLVideoElement>(null)
  const clipeRef = useRef<HTMLVideoElement>(null)
  const musicaRef = useRef<HTMLAudioElement>(null)
  const querMusicaRef = useRef(false)
  const rampaRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const q = QUADROS[i]
  const esperandoVoto = q.tipo === "enquete" && votos[i] === undefined
  // Um som por vez (som-e-video, regra 10): a música entra depois do vídeo da Echo e sai quando a Amy liga.
  const querMusica = aberto && q.tipo !== "v2" && !ligacao

  // Rampa de volume (no iPhone o volume é só leitura: lá a música só entra e para).
  const rampa = useCallback((de: number, ate: number, ms: number, fim?: () => void) => {
    const m = musicaRef.current
    if (!m) return
    if (rampaRef.current) clearInterval(rampaRef.current)
    const inicio = performance.now()
    m.volume = de
    rampaRef.current = setInterval(() => {
      const p = Math.min(1, (performance.now() - inicio) / ms)
      m.volume = de + (ate - de) * p
      if (p >= 1) {
        if (rampaRef.current) clearInterval(rampaRef.current)
        rampaRef.current = null
        fim?.()
      }
    }, 50)
  }, [])

  const tocarMusica = useCallback(() => {
    const m = musicaRef.current
    if (!m || !m.paused) return
    m.muted = false
    m.play().catch(() => {})
    rampa(0, 1, 900)
  }, [rampa])

  useEffect(() => {
    querMusicaRef.current = querMusica
    const m = musicaRef.current
    if (!m) return
    if (querMusica) tocarMusica()
    // Muda e tocando = o carimbo do toque de abrir, que ele mesmo pausa.
    else if (!m.paused && !m.muted) {
      if (ligacao) rampa(m.volume, 0, 1500, () => m.pause())
      else {
        if (rampaRef.current) clearInterval(rampaRef.current)
        m.pause()
      }
    }
  }, [querMusica, ligacao, tocarMusica, rampa])

  // Sai da etapa (inclusive pelo bfcache): a música para.
  useEffect(() => {
    const m = musicaRef.current
    if (m && m.readyState === 0) m.load()
    const sair = () => musicaRef.current?.pause()
    window.addEventListener("pagehide", sair)
    return () => {
      window.removeEventListener("pagehide", sair)
      if (rampaRef.current) clearInterval(rampaRef.current)
      sair()
    }
  }, [])

  const duracaoDo = useCallback(
    (k: number) => {
      const x = QUADROS[k]
      if (x.tipo === "v2") return V2.link ? dur : 12
      if (x.tipo === "clipe") return 10
      if (x.tipo === "enquete") return x.depois ? 6 : 1.8
      if (x.tipo === "gina" || x.tipo === "imprensa") return 7
      return x.texto.length > 2 ? 7 : DUR_FOTO
    },
    [dur],
  )

  const avancar = useCallback(() => {
    setT(0)
    setI((k) => {
      if (k + 1 < QUADROS.length) return k + 1
      setLigacao(true)
      return k
    })
  }, [])

  const voltar = () => {
    setT(0)
    setI((k) => Math.max(0, k - 1))
  }

  // O relógio do story: anda enquanto o quadro está aberto; para na enquete até o voto.
  useEffect(() => {
    if (!aberto || ligacao) return
    if (esperandoVoto) {
      // Nada trava: sem voto, o story segue sozinho.
      const id = setTimeout(avancar, 12000)
      return () => clearTimeout(id)
    }
    const total = duracaoDo(i)
    const inicio = performance.now()
    const id = setInterval(() => {
      const s = (performance.now() - inicio) / 1000
      if (s >= total) {
        clearInterval(id)
        avancar()
      } else setT(s)
    }, 100)
    return () => clearInterval(id)
  }, [aberto, i, esperandoVoto, ligacao, duracaoDo, avancar])

  // O clipe do estúdio: toca mudo no quadro 6 e fica parado no último quadro no 7.
  useEffect(() => {
    const c = clipeRef.current
    if (!c) return
    if (q.tipo === "clipe") {
      c.currentTime = 0
      c.play().catch(() => {})
    } else {
      c.pause()
    }
  }, [q.tipo])

  useEffect(() => {
    const v = v2Ref.current
    if (!v) return
    if (aberto && q.tipo === "v2") v.play().catch(() => {})
    else v.pause()
  }, [aberto, q.tipo])

  const abrir = () => {
    // Carimba a música neste toque (regra 8): toca muda e pausa, para poder entrar sozinha depois do vídeo da Echo.
    // Fica muda até a hora de tocar, para não disputar a saída de som com o vídeo (regra 10).
    const m = musicaRef.current
    if (m) {
      m.muted = true
      m.play()
        .then(() => {
          if (!querMusicaRef.current) m.pause()
          else m.muted = false
        })
        .catch(() => {})
    }
    // play() síncrono no toque que abre os stories.
    const v = v2Ref.current
    if (v) {
      v.currentTime = 0
      v.play().catch(() => {})
    }
    if (!V2.link) tocarMusica()
    setAberto(true)
  }

  return (
    <Moldura hora="11:01" escuro fundo="#06070f">
      <div className="relative flex h-full flex-col bg-black">
        {/* A tela antes: o anel dos stories */}
        {!aberto && (
          <div className="absolute inset-0 z-30 bg-[#070915]">
            <Ceu qtd={60} semente={52} />
            <div className="relative flex flex-col items-center pt-24">
              <button type="button" onClick={abrir} className="surgir flex flex-col items-center gap-2" aria-label="Open breathambassadors story">
                <span className="rounded-full bg-[conic-gradient(from_210deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5,#feda75)] p-[3px]">
                  <span className="block rounded-full bg-[#070915] p-[3px]">
                    <span className="flex h-[86px] w-[86px] items-center justify-center rounded-full bg-white">
                      <MarcaBA size={62} />
                    </span>
                  </span>
                </span>
                <span className="text-[14px] text-white/90">breathambassadors</span>
              </button>
              <p className="surgir mt-8 text-[15px] text-white/60" style={{ animationDelay: "400ms" }}>
                Tap the circle to step inside
              </p>
            </div>
          </div>
        )}

        {/* O quadro */}
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-b-xl" onClick={(e) => {
          if (ligacao || esperandoVoto) return
          const r = e.currentTarget.getBoundingClientRect()
          if (e.clientX - r.left < r.width * 0.3) voltar()
          else {
            // Saindo do vídeo da Echo num toque: a música entra no próprio toque.
            if (q.tipo === "v2") tocarMusica()
            avancar()
          }
        }}>
          {/* Mídias sempre no DOM, para tocar no toque */}
          <audio ref={musicaRef} src={MUSICA} preload="auto" loop />
          {V2.link && (
            <video
              ref={v2Ref}
              src={V2.link}
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => setDur(Math.min(15, e.currentTarget.duration || 12))}
              className={`absolute inset-0 h-full w-full object-cover ${q.tipo === "v2" ? "opacity-100" : "opacity-0"}`}
            />
          )}
          <video
            ref={clipeRef}
            src={CLIPE}
            muted
            playsInline
            preload="metadata"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${q.tipo === "clipe" || (q.tipo === "enquete" && q.clipe) ? "opacity-100" : "opacity-0"} ${q.tipo === "enquete" ? "brightness-50" : ""}`}
          />

          {q.tipo === "v2" && !V2.link && (
            // Sem o vídeo: o rótulo no lugar dele e a fala inteira fora do quadro, legível.
            <div className="absolute inset-0 flex flex-col bg-[#070915] px-5 pt-20 pb-8">
              <Pendente numero={V2.numero} className="min-h-0 flex-1 rounded-2xl ring-1 ring-white/10" />
              <div className="mt-4 space-y-1.5 text-center text-[17px] font-semibold leading-snug text-white">
                {FALAS_V2.map((l) => (
                  <p key={l.de}>{l.texto}</p>
                ))}
              </div>
            </div>
          )}

          {q.tipo === "foto" && q.encaixe && (
            <div key={i} className="aparecer absolute inset-0 bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={q.img} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-[0.55]" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={q.img} alt="" className="absolute inset-x-0 top-[22%] w-full" />
            </div>
          )}

          {((q.tipo === "foto" && !q.encaixe) || (q.tipo === "enquete" && q.img)) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={q.tipo === "foto" ? q.img : (q as { img: string }).img}
              alt=""
              className={`aparecer absolute inset-0 h-full w-full object-cover ${q.tipo === "enquete" || (q.tipo === "foto" && q.escuro) ? "brightness-[0.45]" : ""}`}
            />
          )}

          {q.tipo === "gina" && (
            <div key={i} className="aparecer absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_50%_30%,#1b2040,#05060c)] px-5">
              <p className="text-[19px] font-semibold text-white">
                Gina, <b className="text-teal-claro">in her own words.</b>
              </p>
              <PrintAvaliacao prova={GINA} className="w-full max-w-[330px]" />
            </div>
          )}

          {q.tipo === "imprensa" && (
            <div key={i} className="aparecer absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_30%,#1b2040,#05060c)] px-5 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/provas/wdiv.webp" alt="Breath Ambassadors on Live in the D, WDIV Local 4" className="w-full max-w-[330px] rounded-xl" />
              <p className="text-[15.5px] font-semibold text-white">
                As seen on <b className="text-teal-claro">Live in the D</b>, WDIV Local 4.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/provas/lor.webp" alt="Lake Orion Review, Best of the Best 2026" className="max-h-[34%] w-auto max-w-[330px] rounded-xl object-contain" />
              <p className="text-[15.5px] font-semibold text-white">
                <b className="text-teal-claro">Best of the Best 2026</b>, Readers&apos; Choice 1st Place, Lake Orion Review.
              </p>
            </div>
          )}

          {/* Gradiente do topo, como no app */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent" />

          {q.tipo === "foto" && <Textos key={`t${i}`} linhas={q.texto} pos={q.pos} />}
          {q.tipo === "clipe" && <Textos key={`t${i}`} linhas={q.texto} />}
          {q.tipo === "enquete" && (
            <Enquete key={`e${i}`} pergunta={q.pergunta} opcoes={q.opcoes} voto={votos[i] ?? null} aoVotar={(o) => { setVotos((v) => ({ ...v, [i]: o })); setT(0) }} />
          )}
          {q.tipo === "enquete" && q.depois && votos[i] !== undefined && <Textos key={`d${i}`} linhas={q.depois} />}
          {/* The V2 video carries its own captions (burned in), so no caption overlay here. */}

          {/* Barras de progresso e cabeçalho */}
          <div className="absolute inset-x-0 top-0 z-10 px-2 pt-2 lg:pt-10">
            <div className="flex gap-[3px]">
              {QUADROS.map((_, k) => (
                <span key={k} className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/35">
                  <span
                    className="block h-full w-full origin-left bg-white"
                    style={{ transform: `scaleX(${k < i ? 1 : k > i ? 0 : esperandoVoto ? 0 : Math.min(1, t / duracaoDo(i))})` }}
                  />
                </span>
              ))}
            </div>
            <div className="mt-2.5 flex items-center gap-2 px-1">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
                <MarcaBA size={24} />
              </span>
              <span className="text-[14px] font-semibold text-white">breathambassadors</span>
              <span className="text-[14px] text-white/60">2h</span>
              <span className="ml-auto flex items-center gap-3 text-white" aria-hidden>
                <IconePontosH size={22} />
                <IconeFechar size={24} />
              </span>
            </div>
          </div>
        </div>

        {/* A barra de baixo dos stories */}
        <div className="flex items-center gap-3 px-3 pb-4 pt-3 text-white" aria-hidden>
          <span className="flex h-11 flex-1 items-center rounded-full border border-white/50 px-4 text-[15px] text-white/85">Send message</span>
          <IconeCoracao size={26} />
          <IconeAviao size={25} />
        </div>

        {/* A ligação da Amy entra por cima dos stories */}
        {ligacao && (
          <div className="absolute inset-x-2 top-2 z-40 lg:top-10">
            <div className="descer flex items-center gap-3 rounded-[26px] bg-[#1c1c1e]/95 p-3 shadow-[0_18px_40px_-10px_rgb(0_0_0/0.9)] ring-1 ring-white/10 backdrop-blur-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={arquivo(8).link ?? "/estudio/amy.webp"} alt="" className="h-12 w-12 rounded-full object-cover object-top" />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-[12.5px] text-white/55">mobile</span>
                <span className="block truncate text-[17px] font-semibold text-white">Amy Davenport</span>
              </span>
              <button
                type="button"
                onClick={ir}
                aria-label="Answer the call from Amy Davenport"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-[#30d158] text-white"
              >
                <IconeTelefoneCheio size={24} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Moldura>
  )
}
