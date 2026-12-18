"use client"

// As próximas quatro semanas: ela arrasta pelo mês e vê o próprio eco das 10:47 tocar de novo,
// semana após semana. Sem culpa e sem relógio falso: o eco é o que ecos fazem, a escassez é a real
// (os programas lotam uns dois meses antes, os ingressos só existem na consulta), e ela reescreve a semana 1.

import { useEffect, useRef, useState } from "react"
import { useEstado, type Noite } from "@/lib/estado"

const ECO_NOITE: Record<Noite, string> = {
  phone: "I scrolled until I was numb.",
  wine: "I poured a glass of wine.",
  tv: "I turned on the TV.",
  chore: "I found one more chore or task.",
  nothing: "I lay awake replaying the day.",
}
const ECO_PADRAO = "I knew better, and it still happened."

const TINTA = [1, 0.88, 0.76, 0.64]

export function MesmoEco() {
  const estado = useEstado()
  const linha = estado?.noite ? ECO_NOITE[estado.noite] : ECO_PADRAO
  const [semana, setSemana] = useState(0)
  const [reescrita, setReescrita] = useState(false)
  const mexeu = useRef(false)
  const raiz = useRef<HTMLDivElement>(null)
  const virada = useRef<HTMLDivElement>(null)
  const lista = useRef<HTMLOListElement>(null)

  // Nada trava: se ela não arrastar, o mês passa sozinho, uma semana por vez, depois de uns segundos na tela.
  useEffect(() => {
    const el = raiz.current
    if (!el) return
    let espera: ReturnType<typeof setTimeout> | undefined
    let passo: ReturnType<typeof setInterval> | undefined
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || espera || mexeu.current) return
        espera = setTimeout(() => {
          if (mexeu.current) return
          passo = setInterval(() => {
            setSemana((s) => {
              if (s >= 4 || mexeu.current) {
                clearInterval(passo)
                return s
              }
              return s + 1
            })
          }, 1100)
        }, 7000)
      },
      { threshold: 0.55 },
    )
    obs.observe(el)
    return () => {
      obs.disconnect()
      if (espera) clearTimeout(espera)
      if (passo) clearInterval(passo)
    }
  }, [])

  const completo = semana >= 4

  useEffect(() => {
    if (completo) virada.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [completo])

  // O toque primeiro traz as semanas para a tela; a reescrita acontece à vista dela, e só ela decide seguir.
  const reescrever = () => {
    lista.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    setTimeout(() => setReescrita(true), 550)
  }

  return (
    <div ref={raiz} className="mx-auto max-w-[860px]">
      <p className="text-[15px] font-medium text-teal-claro">The next four weeks</p>
      <h2 className="mt-2 font-display text-[clamp(1.5rem,5.4vw,2.4rem)] font-normal leading-[1.15] text-white" style={{ textWrap: "balance" }}>
        Same time next week, <span className="text-teal-claro">what plays at 10:47?</span>
      </h2>
      <p className="mt-3 max-w-[40rem] text-[17px] leading-relaxed text-texto/85">Drag through the next month and watch.</p>

      <label className="mt-6 block">
        <span className="sr-only">Move through the next four weeks</span>
        <input
          type="range"
          min={0}
          max={4}
          step={1}
          value={semana}
          onChange={(e) => {
            mexeu.current = true
            setSemana(Number(e.target.value))
          }}
          aria-valuetext={semana === 0 ? "Tonight" : `Week ${semana}`}
          className="eco-trilho w-full"
        />
        <span className="mt-1 flex justify-between text-[13.5px] text-suave" aria-hidden>
          <span>Tonight</span>
          <span>Four weeks from now</span>
        </span>
      </label>

      <ol ref={lista} className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[1, 2, 3, 4].map((k) => {
          const aberta = semana >= k
          const nova = reescrita && k === 1
          return (
            <li
              key={k}
              className={`relative min-h-[132px] overflow-hidden rounded-2xl px-4 py-3.5 ring-1 transition-[opacity,transform] duration-500 ${
                nova ? "bg-papel ring-transparent" : "bg-noite-3 ring-white/10"
              } ${!aberta ? "translate-y-1 opacity-35" : reescrita && k > 1 ? "opacity-60" : "opacity-100"}`}
            >
              <div className={`flex items-baseline justify-between text-[12.5px] font-semibold uppercase tracking-[0.12em] ${nova ? "text-[#0b7f6b]" : "text-suave"}`}>
                <span>Week {k}</span>
                <span className="tabular-nums tracking-normal">10:47</span>
              </div>
              {nova ? (
                <p key="nova" className="escrever mt-2 font-mao text-[22px] leading-[1.1] text-tinta" style={{ animationDelay: "350ms" }}>I booked an hour for me.</p>
              ) : reescrita ? (
                <p key="branca" className="escrever mt-2 font-mao text-[20px] leading-[1.1] text-texto/80" style={{ animationDelay: `${1300 + (k - 2) * 500}ms` }}>Still unwritten.</p>
              ) : aberta ? (
                <p key="eco" className="escrever mt-2 font-mao text-[20px] leading-[1.12] text-texto" style={{ opacity: TINTA[k - 1] }}>
                  {linha}
                  {k > 1 && <span className="mt-1 block text-[16px] text-teal-claro/80">Again.</span>}
                </p>
              ) : null}
            </li>
          )
        })}
      </ol>

      {completo && (
        <div ref={virada} className="surgir mt-8 max-w-[44rem]">
          {!reescrita ? (
            <>
              <p className="text-[18px] leading-relaxed text-texto/90">
                That isn&apos;t a failure, and it isn&apos;t who you are. <strong className="font-semibold text-white">It&apos;s an echo doing what echoes do.</strong> It keeps playing until a new one is felt, again and again.
              </p>
              <p className="mt-3 text-[18px] leading-relaxed text-texto/90">
                And you don&apos;t have to wait for a hard week to start.
              </p>
              <div className="mt-6 rounded-2xl border border-vela/30 bg-vela/[0.07] px-5 py-4 text-[16.5px] leading-relaxed text-texto/90">
                <strong className="font-semibold text-vela">Worth knowing:</strong> our programs typically fill about two months in advance. Your consultation is your first opportunity to secure a space, and it&apos;s the only place your three gift tickets are waiting.
              </div>
              <button
                type="button"
                onClick={reescrever}
                className="mt-6 inline-flex min-h-[56px] items-center justify-center rounded-full bg-violeta px-8 text-[17.5px] font-semibold tracking-wide text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.16)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                Rewrite week one
              </button>
            </>
          ) : (
            <div aria-live="polite">
              <p className="surgir text-[18px] leading-relaxed text-texto/90" style={{ animationDelay: "2900ms" }}>
                <strong className="font-semibold text-white">That&apos;s the first new line.</strong> The rest stay unwritten until you write them. Let&apos;s find your hour.
              </p>
              <button
                type="button"
                onClick={() => document.getElementById("presente")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="surgir mt-6 inline-flex min-h-[56px] items-center justify-center rounded-full bg-violeta px-8 text-[17.5px] font-semibold tracking-wide text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.16)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                style={{ animationDelay: "3500ms" }}
              >
                Pick my free hour
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
