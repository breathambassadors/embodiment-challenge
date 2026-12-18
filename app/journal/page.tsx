"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Ceu, Resposta, Vela, useIr } from "@/components/cena"
import { FOTO_AMY } from "@/lib/arquivos"
import { IconeInstagram } from "@/components/kit/base"
import { gravar, useEstado } from "@/lib/estado"
import { linhasDaDireita } from "@/lib/linhas"

const TENTATIVAS: { id: string; nome: string; linha: string }[] = [
  { id: "therapy", nome: "Therapy", linha: "Therapy gave me words for what I feel." },
  { id: "medication", nome: "Medication", linha: "Medication gave me steadier ground." },
  { id: "emdr", nome: "EMDR", linha: "EMDR helped me process what happened." },
  { id: "ketamine", nome: "Ketamine therapy", linha: "Ketamine therapy showed me my mind can shift." },
  { id: "books", nome: "Books", linha: "Books taught me why I do what I do." },
  { id: "podcasts", nome: "Podcasts", linha: "Podcasts kept me company and taught me the language." },
  { id: "programs", nome: "Personal development programs", linha: "Programs gave me goals and tools." },
  { id: "yoga", nome: "Yoga", linha: "Yoga gave me moments of stillness." },
  { id: "retreats", nome: "Retreats", linha: "Retreats gave me a few days of peace." },
  { id: "apps", nome: "Meditation apps", linha: "Apps gave me ten quiet minutes at a time." },
  { id: "groups", nome: "Support groups", linha: "Support groups showed me I'm not the only one." },
  { id: "breathwork", nome: "Other breathwork", linha: "Other breathwork gave me a taste of release." },
  { id: "own", nome: "Figuring it out on my own", linha: "Doing it on my own made me strong." },
]

const VIRADA = "I didn't fail at healing. I've been filling one page. Now it's time to fill the other."

type Fase = "lista" | "revelar" | "virada" | "echo" | "aviso"

function Pagina({
  titulo,
  sub,
  canto,
  brilho,
  apagada,
  children,
  rolarRef,
  lado,
}: {
  titulo: string
  /** Onde aquela página vive ("in my head" / "in my body"): aparece escrita à mão na revelação. */
  sub?: string
  canto?: ReactNode
  brilho?: boolean
  apagada?: boolean
  children: ReactNode
  rolarRef?: React.Ref<HTMLDivElement>
  lado: "esq" | "dir"
}) {
  return (
    <section
      className={`relative flex min-h-0 flex-col overflow-hidden bg-papel ${
        lado === "esq"
          ? "bg-[linear-gradient(180deg,#f6f1e6,#efe7d6)] md:bg-[linear-gradient(90deg,#f6f1e6_70%,#e3d9c4)]"
          : "bg-[linear-gradient(0deg,#f6f1e6,#efe7d6)] md:bg-[linear-gradient(270deg,#f6f1e6_70%,#e3d9c4)]"
      }`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-[900ms]"
        style={{ opacity: brilho ? 1 : 0, boxShadow: "inset 0 0 22px 2px rgb(67 214 184 / 0.4)" }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-[#141220] transition-opacity duration-[900ms]" style={{ opacity: apagada ? 0.5 : 0 }} />
      <header className="flex flex-col gap-0.5 px-5 pt-3 md:flex-row md:items-baseline md:justify-between md:gap-2 md:px-6 md:pt-5">
        <div className="flex items-baseline gap-2">
          <h2 className="font-mao text-[25px] font-bold leading-none text-[#0b7f6b] md:text-[28px]">{titulo}</h2>
          {sub && (
            <span className="escrever shrink-0 rounded-full bg-teal/15 px-2 py-0.5 font-mao text-[17px] leading-none text-[#0b7f6b] md:text-[18px]">
              {sub}
            </span>
          )}
        </div>
        {canto}
      </header>
      <div
        ref={rolarRef}
        className="sem-barra relative min-h-0 flex-1 overflow-y-auto px-5 pb-3 pt-1 md:px-6"
        style={{
          backgroundImage: "repeating-linear-gradient(180deg, transparent 0 27px, rgb(35 50 74 / 0.13) 27px 28px)",
          backgroundAttachment: "local",
        }}
      >
        {children}
      </div>
    </section>
  )
}

function Escrita({ children, atraso = 0, className = "" }: { children: ReactNode; atraso?: number; className?: string }) {
  return (
    <p className={`escrever font-mao text-[20px] leading-[28px] text-tinta md:text-[22px] ${className}`} style={{ animationDelay: `${atraso}ms` }}>
      {children}
    </p>
  )
}

export default function Journal() {
  const ir = useIr("/messages")
  const estado = useEstado()
  const [marcadas, setMarcadas] = useState<string[]>([])
  const [fase, setFase] = useState<Fase>("lista")
  const [passo, setPasso] = useState(0)
  const [batida, setBatida] = useState(0)
  const esqRef = useRef<HTMLDivElement>(null)
  const topoRef = useRef<HTMLDivElement>(null)
  const fimRef = useRef<HTMLDivElement>(null)

  const n = marcadas.length
  const linhasEsq = TENTATIVAS.filter((t) => marcadas.includes(t.id))

  const [linha1, linha2] = linhasDaDireita(estado)

  const alternar = (id: string) => {
    if (fase !== "lista") return
    setMarcadas((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))
  }

  // A página da esquerda rola até a última linha escrita.
  useEffect(() => {
    const el = esqRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [n, fase])

  // A virada dita sem enigma: a 1ª página (o que ela entende) mora na cabeça; a outra (o que ainda acontece)
  // mora no corpo. "First page" e "other page", nunca esquerda e direita: no celular as páginas ficam empilhadas.
  const forteR = (t: ReactNode) => <strong className="font-semibold text-teal-claro">{t}</strong>
  const REVELA: { t: ReactNode; pausa?: number }[] = [
    { t: <>Look at your first page. {forteR(`${n} ${n === 1 ? "thing" : "things"} you've done for yourself.`)}</> },
    { t: <>Each one taught you something real. That was brave work.</> },
    { t: <>And all of it lives in one place: {forteR("what you understand.")}</>, pausa: 2500 },
    { t: <>Now look at the other page. {forteR("What is still happening.")}</> },
    { t: <>Years of work. Maybe decades. {forteR("This page still reads the same.")}</> },
    { t: <>Not because you did it wrong.</> },
    { t: <>Because this page isn&apos;t written by what you know. {forteR("It's written by your body, before you can even think.")}</>, pausa: 3500 },
  ]
  const PASSO_CABECA = 2
  const PASSO_CORPO = 6
  const total = REVELA.length
  const pausaAtual = REVELA[passo]?.pausa ?? 0

  useEffect(() => {
    if (fase !== "revelar") return
    const t = setTimeout(() => {
      if (passo + 1 < total) setPasso(passo + 1)
      else setFase("virada")
    }, 3800 + pausaAtual) // time to read each line and think about it (client asked for more)
    return () => clearTimeout(t)
  }, [fase, passo, total, pausaAtual])

  useEffect(() => {
    if (fase === "virada") {
      const a = setTimeout(() => setBatida(1), 2500)
      const b = setTimeout(() => setBatida(2), 5000)
      const c = setTimeout(() => setFase("echo"), 9500)
      return () => [a, b, c].forEach(clearTimeout)
    }
    if (fase === "echo") {
      const t = setTimeout(() => setFase("aviso"), 14000) // three bubbles, one after another
      return () => clearTimeout(t)
    }
  }, [fase])

  useEffect(() => {
    if (fase === "revelar" && passo === 0) topoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    else if (fase !== "lista") fimRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [fase, passo, batida])

  const concluir = () => {
    gravar({ tentou: marcadas })
    setFase("revelar")
  }

  const olharDireita = fase === "revelar" && passo >= 3
  const olharEsquerda = fase === "revelar" && passo < 3
  const depois = fase === "virada" || fase === "echo" || fase === "aviso"
  const naCabeca = depois || (fase === "revelar" && passo >= PASSO_CABECA)
  const noCorpo = depois || (fase === "revelar" && passo >= PASSO_CORPO)
  const temEscolhas = Boolean(estado?.echo || estado?.noite)

  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-[#12101a]">
      {/* A manta tecida, escura, embaixo do diário. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgb(255 255 255 / 0.028) 0 2px, transparent 2px 7px), repeating-linear-gradient(-45deg, rgb(255 255 255 / 0.022) 0 2px, transparent 2px 7px)",
        }}
      />
      <Ceu qtd={24} semente={31} nebulosa={false} className="opacity-50" />
      <Vela className="-right-32 -top-32 h-[380px] w-[380px]" />

      <div ref={topoRef} className="relative z-10 mx-auto flex max-w-[860px] flex-col gap-5 px-3 pb-16 pt-4 md:px-6 md:pt-10">
        {/* O diário */}
        <div
          className={`subir-livro relative z-10 rounded-[20px] bg-[linear-gradient(135deg,#0d8a74,#06594b)] p-2 shadow-[0_30px_70px_-20px_rgb(0_0_0/0.85)] md:p-3 ${
            fase === "lista" ? "sticky top-2" : ""
          }`}
        >
          <div className="relative grid h-[min(50dvh,440px)] grid-rows-2 overflow-hidden rounded-[13px] md:h-[min(58dvh,480px)] md:grid-cols-2 md:grid-rows-1">
            <Pagina
              lado="esq"
              titulo="What I understand"
              sub={naCabeca ? "in my head" : undefined}
              rolarRef={esqRef}
              brilho={olharEsquerda && passo === 0}
              apagada={olharDireita}
              canto={
                n > 0 ? (
                  <span key={n} className="escrever shrink-0 font-mao text-[17px] leading-none text-[#0b7f6b]">
                    {n} {n === 1 ? "thing" : "things"} I&apos;ve done for myself
                  </span>
                ) : undefined
              }
            >
              {n === 0 && fase === "lista" && <p className="font-mao text-[19px] leading-[28px] text-tinta/35">…</p>}
              {linhasEsq.map((t) => (
                <Escrita key={t.id}>{t.linha}</Escrita>
              ))}
              {(fase === "virada" || fase === "echo" || fase === "aviso") && (
                <Escrita className="mt-1 font-bold text-[#0b7f6b]" atraso={200}>
                  {VIRADA}
                </Escrita>
              )}
            </Pagina>
            <Pagina lado="dir" titulo="What is still happening" sub={noCorpo ? "in my body" : undefined} brilho={olharDireita} apagada={olharEsquerda && passo > 0}>
              {estado && (
                <>
                  <Escrita atraso={900}>{linha1}</Escrita>
                  <Escrita atraso={1700}>{linha2}</Escrita>
                </>
              )}
            </Pagina>
            {/* A fita teal no meio */}
            <div aria-hidden className="pointer-events-none absolute hidden bg-teal md:block shadow-[0_1px_3px_rgb(0_0_0/0.3)] md:left-1/2 md:top-[58%] md:h-[42%] md:w-[5px] md:-translate-x-1/2 md:translate-y-0" />
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/15 md:inset-x-auto md:inset-y-0 md:left-1/2 md:top-0 md:h-auto md:w-px" />
          </div>
        </div>

        {fase === "lista" && (
          <>
            <Resposta atraso={600}>
              This is your journal. The page called <strong className="font-semibold text-white">What is still happening</strong>{" "}
              {temEscolhas ? (
                <>
                  already holds two lines. <strong className="font-semibold text-white">You wrote them tonight.</strong>
                </>
              ) : (
                "holds what keeps coming back."
              )}
            </Resposta>
            <Resposta atraso={2600}>
              The other one is <strong className="font-semibold text-white">What I understand.</strong> Tap everything you&apos;ve tried, and each one gets written down with what it gave you.
            </Resposta>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Everything you've tried">
              {TENTATIVAS.map((t, i) => {
                const on = marcadas.includes(t.id)
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => alternar(t.id)}
                    className={`surgir inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-[15.5px] transition-[transform,opacity] duration-200 active:scale-[0.97] ${
                      on ? "border-teal-claro/80 bg-teal/25 text-white" : "border-white/15 bg-white/[0.05] text-texto hover:border-violeta-claro/60"
                    }`}
                    style={{ animationDelay: `${2900 + i * 45}ms` }}
                  >
                    {on && <span aria-hidden className="text-teal-claro">✓</span>}
                    {t.nome}
                  </button>
                )
              })}
            </div>
            {n > 0 && (
              <div className="sticky bottom-4 z-20 flex justify-center">
                <button
                  type="button"
                  onClick={concluir}
                  className="surgir inline-flex min-h-[54px] items-center justify-center rounded-full bg-violeta px-9 text-[17px] font-semibold tracking-wide text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.16)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  That&apos;s my list
                </button>
              </div>
            )}
          </>
        )}

        {fase === "revelar" && (
          <div className="flex flex-col gap-2 px-2 text-center" aria-live="polite">
            {REVELA.slice(0, passo + 1).map((l, i) => (
              <p key={i} className="surgir text-[clamp(1.2rem,4.8vw,1.6rem)] leading-snug text-white">
                {l.t}
              </p>
            ))}
          </div>
        )}

        {(fase === "virada" || fase === "echo" || fase === "aviso") && (
          <div style={{ textWrap: "balance" }} className="flex flex-col gap-1 px-2 text-center font-display text-[clamp(1.35rem,5.6vw,2.5rem)] font-normal leading-[1.18] text-white" aria-live="polite">
            <p className="surgir">I didn&apos;t fail at healing.</p>
            {batida >= 1 && <p className="surgir">I&apos;ve been filling one page.</p>}
            {batida >= 2 && <p className="surgir text-teal-claro">Now it&apos;s time to fill the other.</p>}
          </div>
        )}

        {(fase === "echo" || fase === "aviso") && (
          // The bridge to /messages: the body wrote the other page, so the body writes the new lines,
          // and every line there has a name: an echo. Amy's voice notes explain what an echo is and how a new one is made.
          <div className="mx-auto flex max-w-[34rem] flex-col gap-3">
            <Resposta>
              And that first page? Not wasted. <strong className="font-semibold text-white">It&apos;s what makes the other one possible.</strong>
            </Resposta>
            <Resposta atraso={4500}>
              But your body wrote that other page. <strong className="font-semibold text-white">So your body has to write the new lines.</strong> Knowing more won&apos;t do it.
            </Resposta>
            <Resposta atraso={9000}>
              Every line on that page has a name. <strong className="font-semibold text-white">It&apos;s an echo.</strong>
            </Resposta>
          </div>
        )}
        <div ref={fimRef} />
      </div>

      {fase === "aviso" && (
        <div className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-[max(0.6rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={ir}
            className="descer w-full max-w-[420px] rounded-[22px] bg-[#2b2b33]/85 p-3.5 text-left text-white shadow-[0_18px_40px_-12px_rgb(0_0_0/0.8)] ring-1 ring-white/10 backdrop-blur-2xl"
          >
            <span className="flex items-start gap-3">
              <span className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={FOTO_AMY} alt="" className="h-[38px] w-[38px] rounded-full object-cover object-top" />
                <span className="absolute -bottom-1 -right-1 rounded-[6px] bg-[#2b2b33] p-[1px]">
                  <IconeInstagram size={16} />
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[15px] font-semibold">Amy Davenport</span>
                  <span className="shrink-0 text-[13px] text-white/55">now</span>
                </span>
                <span className="block text-[15px] text-white/85">Hi, it&apos;s Amy. Can I ask you something?</span>
              </span>
            </span>
            <span className="mt-3 flex min-h-[44px] items-center justify-center rounded-[14px] bg-violeta text-[16px] font-semibold">Open Amy&apos;s message</span>
          </button>
        </div>
      )}
    </main>
  )
}
