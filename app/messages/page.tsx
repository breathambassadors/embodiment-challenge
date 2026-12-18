"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useIr, type Fala } from "@/components/cena"
import { IconeCamera, IconeEmoji, IconeImagem, IconeInfo, IconeMicrofone, IconePausa, IconePlay, IconeTelefone, IconeVideo, IconeVoltar, Moldura, Pendente, formatarDuracao } from "@/components/kit/base"
import { T } from "@/components/kit/textos"
import { arquivo, FOTO_AMY, type Arquivo } from "@/lib/arquivos"
import { useEstado, type Noite } from "@/lib/estado"

// ── As notas de voz ──────────────────────────────────────────────────────────

type IdNota = "vn1" | "vn2" | "vn3"

// Amy's three voice notes (FILES 13, 14 and 15). Until she records them, each shows its full transcript.
const NOTAS: Record<IdNota, { arquivo: Arquivo; duracao: number; falas: Fala[] }> = {
  vn1: {
    arquivo: arquivo(13),
    duracao: 45,
    falas: [
      { de: 0, texto: "An echo is a sound that keeps coming back, long after whatever made it is gone." },
      { de: 7, texto: "That's what's on your second page. The racing mind. The yes you didn't mean." },
      { de: 12, texto: "Those aren't flaws. They're echoes." },
      { de: 15, texto: "Something happened, a long time ago, maybe over and over. And your body learned a pattern from it." },
      { de: 22, texto: "Maybe it was 'hold everything together.' Maybe it was 'my needs come last.'" },
      { de: 28, texto: "Back then, it protected you." },
      { de: 30, texto: "Now it keeps coming back on its own. Before you can think. And it's played so long it feels like the truth about who you are." },
      { de: 38, texto: "It isn't." },
      { de: 39, texto: "What happened to you is part of your story. But it is not your identity." },
    ],
  },
  vn2: {
    arquivo: arquivo(14),
    duracao: 40,
    falas: [
      { de: 0, texto: "Here's the thing about an echo." },
      { de: 4, texto: "You can know exactly where it comes from. You can name the wall it bounced off." },
      { de: 10, texto: "It still comes back." },
      { de: 12, texto: "Understanding lives in the part of you that explains." },
      { de: 17, texto: "Echoes live in the part that reacts before you think." },
      { de: 21, texto: "That part didn't learn its patterns by being told. It learned them by feeling them. Again and again." },
      { de: 27, texto: "So that's the only way it learns new ones." },
      { de: 32, texto: "Those thirty seconds we just did? That was a tiny new one." },
    ],
  },
  vn3: {
    arquivo: arquivo(15),
    duracao: 38,
    falas: [
      { de: 0, texto: "You make a new echo by creating a new feeling in your body. Safe. Calm. Allowed to rest." },
      { de: 8, texto: "And then you feel it again. And again." },
      { de: 11, texto: "In a place built for it, with people taking care of you while you do." },
      { de: 15, texto: "Until the new one is the one that comes back on its own." },
      { de: 18, texto: "We call it Echo Rewiring. Discover the old echoes. Rewire them. Embody the new ones." },
      { de: 25, texto: "You already felt a tiny one. Let's do it again. Longer this time." },
      { de: 31, texto: "Ninety seconds. Same breath. That's how it starts. Again." },
    ],
  },
}

const BARRAS = Array.from({ length: 30 }, (_, i) => 0.3 + Math.abs(Math.sin(i * 1.7) * 0.5 + Math.sin(i * 0.6) * 0.25))

function NotaDeVoz({ id, tocar, aoTocar, aoParar, aoFim }: { id: IdNota; tocar: boolean; aoTocar: () => void; aoParar: () => void; aoFim: () => void }) {
  const nota = NOTAS[id]
  const ref = useRef<HTMLAudioElement>(null)
  const [t, setT] = useState(0)
  const [ouviu, setOuviu] = useState(false)
  const fim = useRef(aoFim)
  useEffect(() => {
    fim.current = aoFim
  }, [aoFim])

  // Só toca com o arquivo de verdade: sem ele, a nota mostra o aviso e a transcrição inteira, sem relógio.
  useEffect(() => {
    if (!tocar || !nota.arquivo.link) {
      ref.current?.pause()
      return
    }
    const a = ref.current
    if (a) {
      a.play().catch(() => aoParar())
      const tempo = () => setT(a.currentTime)
      const acabou = () => {
        setOuviu(true)
        fim.current()
      }
      a.addEventListener("timeupdate", tempo)
      a.addEventListener("ended", acabou)
      return () => {
        a.removeEventListener("timeupdate", tempo)
        a.removeEventListener("ended", acabou)
      }
    }
  }, [tocar, nota.arquivo.link, aoParar])

  const pendente = !nota.arquivo.link
  const progresso = ouviu && !tocar ? 1 : t / nota.duracao
  const linhas = pendente || ouviu ? nota.falas : tocar || t > 0 ? nota.falas.filter((f) => f.de <= t) : []

  return (
    <div className="flex max-w-[82%] flex-col gap-1.5">
      <div className="flex items-center gap-2.5 rounded-[22px] bg-[#efefef] px-3 py-2.5">
        {!pendente && (
          <button
            type="button"
            onClick={tocar ? aoParar : aoTocar}
            aria-label={tocar ? T.a11yPausa : T.a11yReproducir}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-black"
          >
            {tocar ? <IconePausa size={20} /> : <IconePlay size={20} />}
          </button>
        )}
        {nota.arquivo.link ? (
          <span className="flex h-7 flex-1 items-center gap-[2px]" aria-hidden>
            {BARRAS.map((h, i) => (
              <span
                key={i}
                className="w-[3px] rounded-full transition-colors"
                style={{ height: `${h * 100}%`, background: i / BARRAS.length <= progresso ? "#262626" : "#26262640" }}
              />
            ))}
          </span>
        ) : (
          <Pendente numero={nota.arquivo.numero} className="flex-1 rounded-lg !p-2 [&>span]:text-[10.5px]" />
        )}
        {!pendente && <span className="shrink-0 text-[13px] tabular-nums text-black/60">{formatarDuracao(tocar ? nota.duracao - t : nota.duracao)}</span>}
        {nota.arquivo.link && <audio ref={ref} src={nota.arquivo.link} preload="auto" />}
      </div>
      {linhas.length > 0 && (
        <div className="rounded-2xl border border-black/[0.06] bg-white px-3 py-2 text-[14px] leading-snug text-black/75" aria-live="polite">
          <div className="mb-0.5 text-[11px] font-semibold uppercase tracking-wide text-black/40">Transcript</div>
          {linhas.map((f) => (
            <p key={f.de} className={pendente ? "" : "entrar-kit"}>
              {f.texto}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}

// ── A foto da onda ───────────────────────────────────────────────────────────

function FotoOnda() {
  return (
    <div className="w-[230px] overflow-hidden rounded-[18px] bg-[#0b0e1d]" role="img" aria-label="An old echo in faint grey rings beside one bright teal new echo">
      <svg viewBox="0 0 230 190" className="block h-auto w-full">
        <defs>
          <radialGradient id="g-nova" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#43d6b8" stopOpacity="0.45" />
            <stop offset="1" stopColor="#43d6b8" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx="62" cy="88" r={10 + i * 8} fill="none" stroke="#9aa0b4" strokeOpacity={0.55 - i * 0.07} strokeWidth="1.4" />
        ))}
        <circle cx="62" cy="88" r="4" fill="#9aa0b4" />
        <circle cx="168" cy="88" r="46" fill="url(#g-nova)" />
        <circle cx="168" cy="88" r="34" fill="none" stroke="#43d6b8" strokeWidth="3" />
        <circle cx="168" cy="88" r="4" fill="#43d6b8" />
        <text x="62" y="170" textAnchor="middle" fill="#9aa0b4" fontSize="13" fontFamily="system-ui, sans-serif">old echo</text>
        <text x="168" y="170" textAnchor="middle" fill="#43d6b8" fontSize="13" fontWeight="600" fontFamily="system-ui, sans-serif">new echo</text>
      </svg>
    </div>
  )
}

// ── O roteiro ────────────────────────────────────────────────────────────────

type Escolha = { t: string; r: string }
type Passo =
  | { tipo: "texto"; texto: string }
  | { tipo: "noite" }
  | { tipo: "audio"; id: IdNota }
  | { tipo: "foto" }
  | { tipo: "cartao" }
  | { tipo: "escolha"; opcoes: Escolha[] }
  | { tipo: "final" }

const ROTEIRO: Passo[] = [
  { tipo: "texto", texto: "Hi, it's Amy. From the thirty seconds." },
  { tipo: "texto", texto: "Before anything else. How are you? Really." },
  {
    tipo: "escolha",
    opcoes: [
      { t: "Honestly? Tired.", r: "I believe you. The kind of tired sleep doesn't fix." },
      { t: "I'm fine.", r: "That's what we all say. You don't have to be fine here." },
      { t: "Nobody's asked me that in a while.", r: "Then I'm really glad I did." },
    ],
  },
  { tipo: "texto", texto: "That second page in your journal. The one that still reads the same." },
  { tipo: "texto", texto: "I want to tell you what an echo is." },
  { tipo: "audio", id: "vn1" },
  {
    tipo: "escolha",
    opcoes: [
      { t: "That's exactly it.", r: "I know. You've been carrying it a long time." },
      { t: "So it was never willpower?", r: "Never. Look at your first page. That's more willpower than most people ever use." },
      { t: "Then why didn't understanding it help?", r: "Best question you could ask. Listen." },
    ],
  },
  { tipo: "noite" },
  { tipo: "audio", id: "vn2" },
  { tipo: "foto" },
  { tipo: "texto", texto: "You can't think an old echo away. You make a new one, and repeat it." },
  {
    tipo: "escolha",
    opcoes: [
      { t: "How do you make a new one?", r: "Like this." },
      { t: "That's why nothing stuck.", r: "That's why. It was never you." },
    ],
  },
  { tipo: "audio", id: "vn3" },
  { tipo: "cartao" },
  { tipo: "texto", texto: "Find a spot where you can sit for a minute and a half. Headphones if you have them. 🎧" },
  { tipo: "final" },
]

const NOITE: Record<Noite | "nada", string> = {
  phone: "And the scrolling at 10:47? That's an echo too. Your body asking for quiet the only way it learned how.",
  wine: "And the glass of wine at 10:47? That's an echo too. Your body asking for quiet the only way it learned how.",
  tv: "And the TV at 10:47? That's an echo too. Your body asking for quiet the only way it learned how.",
  chore: "And that one more chore or task at 10:47? That's an echo too. Your body still on duty for everyone else, the only way it learned how.",
  nothing: "And lying awake replaying the day? That's an echo too. Your body still on guard, the only way it learned how.",
  nada: "Even the way you try to quiet the noise is an echo. Your body asking for quiet the only way it learned how.",
}

type Msg = { n: number; de: "amy" | "eu"; tipo: "texto" | "audio" | "foto" | "cartao"; texto?: string; audio?: IdNota }

export default function Mensagens() {
  const ir = useIr("/breathe")
  const estado = useEstado()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [passo, setPasso] = useState(0)
  const [digitando, setDigitando] = useState(false)
  const [tocando, setTocando] = useState<IdNota | null>(null)
  const [opcoes, setOpcoes] = useState<Escolha[] | null>(null)
  const [final, setFinal] = useState<"nao" | "botao" | "enviado">("nao")
  const [saindo, setSaindo] = useState(false)
  const rolarRef = useRef<HTMLDivElement>(null)
  const contador = useRef(0)
  // Quem está lendo manda no ritmo: rolar para cima segura a conversa, e qualquer gesto adia a resposta automática.
  const [segurar, setSegurar] = useState(false)
  const atividade = useRef(0)
  const gesto = useRef(0)

  useEffect(() => {
    const el = rolarRef.current
    if (!el) return
    atividade.current = Date.now()
    const marcar = () => {
      atividade.current = Date.now()
      gesto.current = Date.now()
    }
    const rolou = () => {
      // Só conta a rolagem feita por ela, não a do próprio roteiro.
      if (Date.now() - gesto.current > 1200) return
      atividade.current = Date.now()
      setSegurar(el.scrollHeight - el.scrollTop - el.clientHeight > 80)
    }
    const eventos = ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"] as const
    eventos.forEach((e) => el.addEventListener(e, marcar, { passive: true }))
    el.addEventListener("scroll", rolou, { passive: true })
    return () => {
      eventos.forEach((e) => el.removeEventListener(e, marcar))
      el.removeEventListener("scroll", rolou)
    }
  }, [])

  // Nada trava: parada lá em cima por 30 s sem mexer, a conversa volta a andar.
  useEffect(() => {
    if (!segurar) return
    const id = setInterval(() => {
      if (Date.now() - atividade.current > 30000) setSegurar(false)
    }, 1000)
    return () => clearInterval(id)
  }, [segurar])

  const noiteTexto = NOITE[estado?.noite ?? "nada"]

  const somar = useCallback((m: Omit<Msg, "n">) => {
    contador.current += 1
    const n = contador.current
    setMsgs((l) => [...l, { ...m, n }])
  }, [])

  // O roteiro anda sozinho. Nota de voz nova espera a anterior terminar (um som por vez).
  useEffect(() => {
    const p = ROTEIRO[passo]
    if (!p || segurar) return
    // Depois de uma nota ainda pendente, tempo para ler a transcrição antes de a conversa seguir.
    const anterior = ROTEIRO[passo - 1]
    const notaPendente = anterior?.tipo === "audio" && !NOTAS[anterior.id].arquivo.link ? NOTAS[anterior.id] : null
    const timers: ReturnType<typeof setTimeout>[] = []
    const depois = (ms: number, f: () => void) => timers.push(setTimeout(f, ms))

    if (p.tipo === "escolha") {
      depois(notaPendente ? 8000 : 2800, () => setOpcoes(p.opcoes))
    } else if (p.tipo === "final") {
      depois(900, () => setFinal("botao"))
    } else {
      if (p.tipo === "audio" && tocando) return
      const texto = p.tipo === "texto" ? p.texto : p.tipo === "noite" ? noiteTexto : ""
      const espera = p.tipo === "audio" ? 1700 : Math.min(2200, 900 + texto.length * 16)
      const leitura = notaPendente ? notaPendente.duracao * 600 : 0
      depois(leitura + 450, () => setDigitando(true))
      depois(leitura + 450 + espera, () => {
        setDigitando(false)
        if (p.tipo === "audio") {
          somar({ de: "amy", tipo: "audio", audio: p.id })
          if (NOTAS[p.id].arquivo.link) setTocando(p.id)
        } else if (p.tipo === "foto") somar({ de: "amy", tipo: "foto" })
        else if (p.tipo === "cartao") somar({ de: "amy", tipo: "cartao" })
        else somar({ de: "amy", tipo: "texto", texto })
        setPasso((x) => x + 1)
      })
    }
    return () => timers.forEach(clearTimeout)
  }, [passo, tocando, segurar, noiteTexto, somar])

  const escolher = useCallback(
    (e: Escolha) => {
      setSegurar(false)
      setOpcoes(null)
      somar({ de: "eu", tipo: "texto", texto: e.t })
      setTimeout(() => setDigitando(true), 700)
      setTimeout(() => {
        setDigitando(false)
        somar({ de: "amy", tipo: "texto", texto: e.r })
        setPasso((x) => x + 1)
      }, 2000)
    },
    [somar],
  )

  // Nada trava: a primeira resposta só sai sozinha depois de 30 s sem nenhum gesto (ler, rolar, tocar adia).
  useEffect(() => {
    if (!opcoes || tocando) return
    atividade.current = Date.now()
    let feito = false
    const id = setInterval(() => {
      if (!feito && Date.now() - atividade.current > 30000) {
        feito = true
        escolher(opcoes[0])
      }
    }, 1000)
    return () => clearInterval(id)
  }, [opcoes, tocando, escolher])

  const pronto = () => {
    if (final !== "botao") return
    setFinal("enviado")
    somar({ de: "eu", tipo: "texto", texto: "I'm ready to breathe" })
    setTimeout(() => setSaindo(true), 1500)
    setTimeout(ir, 2300)
  }

  useEffect(() => {
    const el = rolarRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [msgs, digitando, opcoes, final])

  const ultimaMinha = useMemo(() => [...msgs].reverse().find((m) => m.de === "eu")?.n, [msgs])

  return (
    <Moldura hora="10:52" fundo="#06070f">
      <div className={`flex h-full flex-col bg-white transition-opacity duration-700 ${saindo ? "opacity-0" : "opacity-100"}`}>
        {/* Cabeçalho do Direct */}
        <header className="flex items-center gap-2 border-b border-black/[0.06] px-2 py-2">
          <span className="flex h-10 w-8 items-center justify-center text-black" aria-hidden>
            <IconeVoltar size={26} />
          </span>
          <span className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={FOTO_AMY} alt="" className="h-9 w-9 rounded-full object-cover object-top" />
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#30c85e]" />
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[16px] font-semibold text-black">Amy Davenport</span>
            <span className="block truncate text-[12.5px] text-black/50">{T.ativo}</span>
          </span>
          <span className="flex items-center gap-4 pr-2 text-black" aria-hidden>
            <IconeTelefone size={24} />
            <IconeVideo size={26} />
            <IconeInfo size={24} />
          </span>
        </header>

        <div ref={rolarRef} className="sem-barra-kit flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-3 pb-3 pt-4">
          {/* O topo da conversa: o perfil dela */}
          <div className="mb-4 flex flex-col items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={FOTO_AMY} alt="Amy Davenport" className="h-[86px] w-[86px] rounded-full object-cover object-top" />
            <div className="mt-2 text-[17px] font-semibold text-black">Amy Davenport</div>
            <div className="text-[13.5px] text-black/55">Breath Ambassadors · Lake Orion, MI</div>
            <div className="text-[13.5px] text-black/55">Instagram</div>
            <span className="mt-3 rounded-lg bg-[#efefef] px-4 py-1.5 text-[13.5px] font-semibold text-black">View profile</span>
          </div>
          <div className="mb-2 text-center text-[12px] font-medium text-black/45">{T.hoje} 10:52 PM</div>

          {msgs.map((m, i) => {
            const proxima = msgs[i + 1]
            const fimDoGrupo = !proxima || proxima.de !== m.de
            if (m.de === "eu") {
              return (
                <div key={m.n} className="entrar-kit flex flex-col items-end">
                  <div className="max-w-[76%] rounded-[22px] bg-[linear-gradient(135deg,#7638fa,#5b51d8_45%,#3b6cf5)] px-3.5 py-2 text-[15.5px] leading-snug text-white">{m.texto}</div>
                  {m.n === ultimaMinha && (msgs[msgs.length - 1]?.de === "amy" || digitando || final === "enviado") && (
                    <div className="entrar-kit mt-0.5 pr-1 text-[12px] text-black/45" style={{ animationDelay: "500ms" }}>
                      {T.visto}
                    </div>
                  )}
                </div>
              )
            }
            return (
              <div key={m.n} className={`entrar-kit flex items-end gap-2 ${fimDoGrupo ? "mb-2" : ""}`}>
                <span className="w-7 shrink-0">
                  {fimDoGrupo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={FOTO_AMY} alt="" className="h-7 w-7 rounded-full object-cover object-top" />
                  )}
                </span>
                {m.tipo === "texto" && <div className="max-w-[76%] rounded-[22px] bg-[#efefef] px-3.5 py-2 text-[15.5px] leading-snug text-black">{m.texto}</div>}
                {m.tipo === "audio" && m.audio && (
                  <NotaDeVoz
                    id={m.audio}
                    tocar={tocando === m.audio}
                    aoTocar={() => setTocando(m.audio!)}
                    aoParar={() => setTocando((x) => (x === m.audio ? null : x))}
                    aoFim={() => setTocando((x) => (x === m.audio ? null : x))}
                  />
                )}
                {m.tipo === "foto" && <FotoOnda />}
                {m.tipo === "cartao" && (
                  <div className="max-w-[80%] rounded-[20px] border border-[#00ab8e]/40 bg-[#effaf7] px-4 py-3 text-black">
                    <div className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-[#0b7f6b]">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                        <path d="M16 3l5 5-3 1-4 4 1 5-2 2-4-4-5 5-1-1 5-5-4-4 2-2 5 1 4-4z" />
                      </svg>
                      Pinned
                    </div>
                    <div className="text-[17px] font-bold">Echo Rewiring</div>
                    <p className="mt-1 text-[14.5px] leading-snug text-black/75">
                      You can&apos;t think an old echo away. You feel a new one, again and again, until it&apos;s the one that comes back.
                    </p>
                  </div>
                )}
              </div>
            )
          })}

          {digitando && (
            <div className="entrar-kit flex items-end gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={FOTO_AMY} alt="" className="h-7 w-7 rounded-full object-cover object-top" />
              <div className="flex gap-1 rounded-[22px] bg-[#efefef] px-4 py-3.5" aria-label={T.digitando}>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="pontinho-kit h-2 w-2 rounded-full bg-black/40" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Respostas prontas, acima da caixa de mensagem */}
        {(opcoes || final === "botao") && (
          <div className="flex flex-wrap justify-end gap-2 px-3 pb-2">
            {opcoes?.map((o, i) => (
              <button
                key={o.t}
                type="button"
                onClick={() => escolher(o)}
                className="entrar-kit min-h-[44px] rounded-[22px] border border-[#3b6cf5]/35 bg-white px-4 text-[15px] font-medium text-[#3b5cf0] active:bg-[#eef2ff]"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                {o.t}
              </button>
            ))}
            {final === "botao" && (
              <button
                type="button"
                onClick={pronto}
                className="entrar-kit min-h-[48px] rounded-[24px] bg-[linear-gradient(135deg,#7638fa,#5b51d8_45%,#3b6cf5)] px-5 text-[16px] font-semibold text-white shadow-[0_8px_20px_-10px_rgb(0_0_0/0.35)]"
              >
                I&apos;m ready to breathe
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 px-3 pb-3 pt-1">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3797f0] text-white" aria-hidden>
            <IconeCamera size={20} />
          </span>
          <span className="flex h-11 flex-1 items-center gap-3 rounded-full bg-[#efefef] px-4 text-[15px] text-black/45">
            <span className="flex-1">{T.mensagemIg}</span>
            <span className="flex items-center gap-3 text-black" aria-hidden>
              <IconeMicrofone size={21} />
              <IconeImagem size={21} />
              <IconeEmoji size={21} />
            </span>
          </span>
        </div>
      </div>
    </Moldura>
  )
}
