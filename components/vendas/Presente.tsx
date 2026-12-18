"use client"

// O presente: uma jogada, garantida. Ela respira de novo (segura o círculo e solta),
// a onda teal cruza o céu e as três estrelas viram três ingressos da Bit of Bliss.

import { useEffect, useRef, useState } from "react"
import { CirculoDeRespirar } from "@/components/circulo"
import { Ceu } from "@/components/cena"
import { gravar, useEstado } from "@/lib/estado"

const ESTRELAS = [
  { x: 20, y: 34, rotulo: "for you" },
  { x: 50, y: 20, rotulo: "for someone you love" },
  { x: 80, y: 34, rotulo: "for someone you love" },
]

const INGRESSOS = ["YOU", "SOMEONE YOU LOVE", "SOMEONE YOU LOVE"]

function sino(ctx: AudioContext | null, freq: number) {
  if (!ctx) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = "sine"
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6)
  o.connect(g).connect(ctx.destination)
  o.start()
  o.stop(ctx.currentTime + 1.7)
}

function Estrela({ acesa, atraso }: { acesa: boolean; atraso: number }) {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden className={acesa ? "acender" : ""} style={{ animationDelay: `${atraso}ms` }}>
      <path
        d="M12 1.5l2.4 7.4h7.8l-6.3 4.6 2.4 7.4L12 16.3l-6.3 4.6 2.4-7.4L1.8 8.9h7.8z"
        fill={acesa ? "#ffe6a8" : "#ffffff"}
        opacity={acesa ? 1 : 0.4}
        style={{ filter: acesa ? "drop-shadow(0 0 8px #ffd27a)" : undefined }}
      />
    </svg>
  )
}

export function Ingresso({ para, atraso = 0 }: { para: string; atraso?: number }) {
  return (
    <div
      className="virar-ingresso relative flex w-full max-w-[340px] overflow-hidden rounded-[14px] bg-[linear-gradient(135deg,#f7f1e4,#ece2cd)] text-tinta shadow-[0_18px_40px_-14px_rgb(0_0_0/0.75)]"
      style={{ animationDelay: `${atraso}ms` }}
    >
      <div className="flex-1 border-r-2 border-dashed border-tinta/20 px-4 py-3.5">
        <div className="font-display text-[15px] font-semibold tracking-[0.14em] text-[#0b7f6b]">BIT OF BLISS</div>
        <div className="mt-0.5 text-[14px] text-tinta/80">Relaxation Session · 90 minutes</div>
        <div className="mt-2 text-[12px] font-bold uppercase tracking-[0.12em] text-violeta">Admit one: {para}</div>
      </div>
      <div className="flex w-[64px] flex-col items-center justify-center gap-1 bg-teal/10">
        <span className="font-mao text-[22px] leading-none text-[#0b7f6b]">$129</span>
        <span className="text-[10px] uppercase tracking-wider text-tinta/50">gift</span>
      </div>
      <span aria-hidden className="absolute -top-2.5 right-[56px] h-5 w-5 rounded-full bg-noite" />
      <span aria-hidden className="absolute -bottom-2.5 right-[56px] h-5 w-5 rounded-full bg-noite" />
    </div>
  )
}

export function Presente() {
  const estado = useEstado()
  const [fase, setFase] = useState<"convite" | "acendendo" | "revelado">("convite")
  const [jaJogou, setJaJogou] = useState(false)
  const [acesas, setAcesas] = useState(0)
  const ctxRef = useRef<AudioContext | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const voltou = jaJogou || (fase === "convite" && !!estado?.jogou)

  // O cookie também guarda a jogada (outro navegador do mesmo aparelho, localStorage limpo).
  useEffect(() => {
    if (estado?.jogou) return
    let vivo = true
    fetch("/api/jogada")
      .then((r) => r.json())
      .then((j) => {
        if (vivo && j?.jogou) setJaJogou(true)
      })
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [estado?.jogou])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const preparar = () => {
    // O som dos sinos nasce no toque (o navegador só libera áudio num gesto).
    if (!ctxRef.current) {
      try {
        const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        ctxRef.current = new C()
      } catch {
        ctxRef.current = null
      }
    }
    ctxRef.current?.resume().catch(() => {})
  }

  const soltar = () => {
    if (fase !== "convite" || voltou) return
    setFase("acendendo")
    gravar({ jogou: true })
    fetch("/api/jogada", { method: "POST" }).catch(() => {})
    const notas = [784, 988, 1175]
    notas.forEach((f, k) => {
      timers.current.push(
        setTimeout(() => {
          setAcesas(k + 1)
          sino(ctxRef.current, f)
        }, 700 + k * 750),
      )
    })
    timers.current.push(setTimeout(() => setFase("revelado"), 700 + 3 * 750 + 700))
  }

  const mostrarIngressos = fase === "revelado" || voltou

  // Nada trava: se ela não segurar o círculo, o presente se revela sozinho uns 10 s depois de aparecer na tela.
  const raiz = useRef<HTMLDivElement | null>(null)
  const soltarRef = useRef(soltar)
  useEffect(() => {
    soltarRef.current = soltar
  })
  useEffect(() => {
    const el = raiz.current
    if (!el || mostrarIngressos || fase !== "convite") return
    let espera: ReturnType<typeof setTimeout> | undefined
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!espera) espera = setTimeout(() => soltarRef.current(), 10000)
        } else if (espera) {
          clearTimeout(espera)
          espera = undefined
        }
      },
      { threshold: 0.6 },
    )
    obs.observe(el)
    return () => {
      obs.disconnect()
      if (espera) clearTimeout(espera)
    }
  }, [mostrarIngressos, fase])

  return (
    <div ref={raiz} className="flex flex-col items-center gap-6">
      {!mostrarIngressos && (
        <>
          <div className="text-center">
            <p className="text-[18px] text-texto/85">Remember the breath you took with Amy?</p>
            <p className="mt-1 text-[clamp(1.2rem,4.6vw,1.5rem)] font-semibold leading-snug text-white">
              Hold the circle, breathe in one more time, <span className="text-teal-claro">and let it go.</span>
            </p>
          </div>
          <div className="relative h-[200px] w-full max-w-[560px] overflow-hidden rounded-[28px] bg-[radial-gradient(ellipse_at_50%_0%,#1b2147,#0a0c1a_70%)] ring-1 ring-white/10">
            <Ceu qtd={70} semente={88} nebulosa={false} deriva={false} />
            {ESTRELAS.map((e, k) => (
              <div key={k} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5" style={{ left: `${e.x}%`, top: `${e.y + 12}%` }}>
                <Estrela acesa={acesas > k} atraso={0} />
                <span className={`w-[96px] text-center font-mao text-[17px] leading-[1.05] transition-opacity duration-500 ${acesas > k ? "text-[#ffe6a8] opacity-100" : "text-white opacity-70"}`}>
                  {e.rotulo}
                </span>
              </div>
            ))}
          </div>
          <div className="-mt-4">
            <CirculoDeRespirar rotulo="Hold to breathe in, let go to reveal your gift" tamanho={118} aoSegurar={preparar} aoSoltar={soltar} desativado={fase !== "convite"} />
          </div>
        </>
      )}

      {mostrarIngressos && (
        <div className="flex w-full flex-col items-center gap-5">
          {voltou && fase === "convite" ? (
            <div className="surgir text-center">
              <p className="text-[clamp(1.25rem,4.8vw,1.6rem)] font-semibold leading-snug text-white">
                Your three tickets are waiting for you <span className="text-teal-claro">at the studio.</span>
              </p>
              <p className="mt-1 text-[17px] text-texto/85">Pick your hour below, and bring the names of your two people.</p>
            </div>
          ) : (
            <div className="surgir flex flex-col gap-1 text-center" aria-live="polite" style={{ textWrap: "balance" }}>
              <p className="text-[clamp(1.25rem,4.8vw,1.6rem)] font-semibold leading-snug text-white">
                Three tickets to our next <span className="text-teal-claro">Bit of Bliss Relaxation Session.</span>
              </p>
              <p className="text-[18px] text-texto/90">
                One for <strong className="text-white">you.</strong> Two for <strong className="text-white">people you love.</strong>
              </p>
              <p className="text-[18px] text-texto/90">
                $129 each. <strong className="text-vela">$387 in gifts, just for showing up.</strong>
              </p>
            </div>
          )}
          <div className="flex w-full flex-col items-center gap-3">
            {INGRESSOS.map((p, k) => (
              <Ingresso key={k} para={p} atraso={200 + k * 250} />
            ))}
          </div>
          <ul className="w-full max-w-[460px] space-y-1.5 text-[15.5px] leading-snug text-texto/80">
            <li>· A 90-minute relaxation experience at our studio.</li>
            <li>
              · Your tickets are secured <strong className="text-white">in person, at your Discovery Consultation.</strong>
            </li>
            <li>· Come knowing which two people you&apos;d like to gift. With their permission, we&apos;ll ask for their email and phone so we can send them the studio waivers.</li>
            <li>
              · It&apos;s not tied to joining anything. <strong className="text-white">It&apos;s tied to showing up.</strong>
            </li>
          </ul>
          <div className="w-full max-w-[460px] rounded-xl bg-papel px-5 py-3 shadow-[0_12px_30px_-14px_rgb(0_0_0/0.7)]">
            <div className="font-mao text-[18px] font-bold leading-none text-[#0b7f6b]">What is still happening</div>
            <p className="escrever mt-1 font-mao text-[21px] leading-[28px] text-tinta" style={{ animationDelay: "1200ms" }}>
              Something good, for me and two people I love.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
