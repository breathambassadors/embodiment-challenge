"use client"

// /tonight: the lock screen floods with everyone who needs her; she taps the ones that are hers and
// answers them; then the quiet names who she took care of, and the question of what she reaches for.
// Nothing locks: any number of taps is valid, and with no taps the scene moves on by itself.

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Botao, Ceu, Escolhas, Resposta, Sequencia, useIr, type Linha, type Opcao } from "@/components/cena"
import { SOM_AVISO } from "@/components/BotaoHome"
import { prepararSom, tocarSom } from "@/components/som-liberado"
import { SOM_NOTIFICACAO } from "@/lib/arquivos"
import { IconeCamera, IconeLanterna, IconeMensagens, Moldura } from "@/components/kit/base"
import { T } from "@/components/kit/textos"
import { gravar, type Noite } from "@/lib/estado"

type Notif = { de: string; msgs: string[]; resposta: string; quem: string; dela?: boolean }

// The order of the copy. `quem` is how the quiet names that person back to her.
// Roles any woman 35 to 55 holds, with or without kids or a partner: work, team, client, aging parent,
// sister, friends, neighbor, committee. Tyler has no "Mom": son, nephew or former employee, her call.
// The last one is the only message about HER (`dela`): she puts it off, and the quiet says so.
const NOTIFS: Notif[] = [
  { de: "Mark (work)", msgs: ["Quick favor. Can you look over the Henderson numbers before tomorrow's 8 a.m.?"], resposta: "I'll handle it", quem: "Work." },
  { de: "Mom", msgs: ["Honey, my appointment moved to Thursday at 10. Can you drive me?"], resposta: "I'll drive you", quem: "Your mom." },
  { de: "Jen (sister)", msgs: ["Can you call Mom? She won't listen to me about the doctor."], resposta: "I'll call her", quem: "Your sister." },
  { de: "Q4 Planning (6)", msgs: ["Who can take the Thursday deck? We're slammed."], resposta: "I've got it", quem: "Your team." },
  { de: "Steph", msgs: ["You up later? I need to vent. It's bad."], resposta: "Call me", quem: "Your friend." },
  { de: "Tyler", msgs: ["Hey, can you look at my resume tonight? Interview's tomorrow"], resposta: "Send it", quem: "Tyler." },
  { de: "Rachel (client)", msgs: ["So sorry to bother you after hours. Any chance we can move tomorrow to 7?"], resposta: "Of course", quem: "A client." },
  { de: "Dana", msgs: ["Still on for Friday? Totally fine if you need to cancel again."], resposta: "Can we rain check?", quem: "Your best friend." },
  { de: "Carol next door", msgs: ["Could you grab my mail again this week?"], resposta: "Sure", quem: "Your neighbor." },
  { de: "Fall Fundraiser Committee", msgs: ["We still need someone for the sign-up table. You're so good at it!"], resposta: "I'll do it", quem: "The committee." },
  { de: "Dr. Patel's Office", msgs: ["Reminder: you're overdue for your annual exam. Reply 1 to schedule."], resposta: "Remind me later", quem: "", dela: true },
]
const DELA = NOTIFS.findIndex((n) => n.dela)

// The clock moves forward with each answer, never past 10:30 (the quiet is 10:47).
const HORAS = ["5:47", "6:10", "6:38", "7:05", "7:31", "7:58", "8:24", "8:51", "9:17", "9:44", "10:08", "10:30"]

const pensamento = "font-mao text-[clamp(1.9rem,7vw,2.8rem)] leading-tight text-[#fff1df]"
const forte = (t: string) => <strong className="font-semibold text-teal-claro">{t}</strong>

const OPCOES: (Opcao & { id: Noite })[] = [
  { id: "nothing", forte: "Nothing.", resto: "I lie awake replaying the day." },
  { id: "phone", forte: "My phone.", resto: "I scroll until I'm numb." },
  { id: "wine", forte: "A glass of wine." },
  { id: "tv", forte: "The TV." },
  { id: "chore", forte: "One more chore or task." },
]

const REACOES: Record<Noite, string> = {
  phone: "Until the noise on the screen is louder than the noise in your head.",
  wine: "One glass to turn the volume down. Your body asking for quiet the only way it knows how.",
  tv: "Other people's voices, so you don't have to hear your own.",
  chore: "Even off the clock, you're still doing something for someone. Of course you are.",
  nothing: "Lights off, mind on. Rehearsing tomorrow, replaying today.",
}

type Fase = "intro" | "enxurrada" | "escolha" | "fechando" | "quieto" | "escuro" | "texto" | "pergunta"

const CHEGADA = 600 // ms between notifications in the flood: fast enough to feel like a flood, slow enough to read
const SAIDA = 900 // ms the "Delivered" reply stays before the notification slides away

export default function Tonight() {
  const ir = useIr("/week")
  const [fase, setFase] = useState<Fase>("intro")
  const [chegaram, setChegaram] = useState(0)
  const [respondidas, setRespondidas] = useState<number[]>([]) // in the order she tapped
  const [foram, setForam] = useState<number[]>([]) // already slid away
  const [todos, setTodos] = useState(false) // the scene moved on by itself, with no tap
  const [dica, setDica] = useState(false)
  const [escolha, setEscolha] = useState<Noite | null>(null)
  const [beat, setBeat] = useState(0)
  const fimRef = useRef<HTMLDivElement>(null)

  const noQuieto = fase === "quieto" || fase === "escuro"
  const hora = noQuieto ? "10:47" : HORAS[Math.min(respondidas.length, HORAS.length - 1)]

  // Beat 1: the framing line, then the flood.
  useEffect(() => {
    if (fase !== "intro") return
    const t = setTimeout(() => setFase("enxurrada"), 1500)
    return () => clearTimeout(t)
  }, [fase])

  useEffect(() => {
    if (fase !== "enxurrada") return
    if (chegaram >= NOTIFS.length) {
      const t = setTimeout(() => setFase("escolha"), 700)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      setChegaram((n) => n + 1)
      // The phone actually goes off: a soft chime per message (unlocked by the home tap) and a short buzz where allowed.
      tocarSom(SOM_AVISO)
      try {
        if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(35)
      } catch {
        /* no vibration: fine */
      }
    }, chegaram === 0 ? 150 : CHEGADA)
    return () => clearTimeout(t)
  }, [fase, chegaram])

  // Arrived without the home tap (direct link): the chime is created here and may stay silent. Nothing locks.
  useEffect(() => {
    prepararSom(SOM_AVISO, SOM_NOTIFICACAO)
  }, [])

  const encerrar = useCallback((semToque: boolean) => {
    setTodos(semToque)
    setFase("fechando")
  }, [])

  // Beat 2: time to read and choose, and nothing locks. No tap in 20 s → a gentle hint; at 30 s the scene
  // moves on ("all of them"). With answers but no button, it moves on 40 s after her last answer.
  useEffect(() => {
    if (fase !== "escolha") return
    if (respondidas.length === 0) {
      const a = setTimeout(() => setDica(true), 20000)
      const b = setTimeout(() => encerrar(true), 30000)
      return () => {
        clearTimeout(a)
        clearTimeout(b)
      }
    }
    const t = setTimeout(() => encerrar(false), 40000)
    return () => clearTimeout(t)
  }, [fase, respondidas.length, encerrar])

  // The button rises 3 s after her first answer, so one tap never reads as "done".
  const [botao, setBotao] = useState(false)
  useEffect(() => {
    if (botao || respondidas.length === 0) return
    const t = setTimeout(() => setBotao(true), 3000)
    return () => clearTimeout(t)
  }, [botao, respondidas.length])

  // All eleven answered: it moves on by itself after the last one slides away.
  useEffect(() => {
    if (foram.length === NOTIFS.length && (fase === "enxurrada" || fase === "escolha")) {
      const t = setTimeout(() => encerrar(false), 300)
      return () => clearTimeout(t)
    }
  }, [foram.length, fase, encerrar])

  // The unanswered ones fade out together, then the quiet.
  useEffect(() => {
    if (fase === "fechando") {
      gravar({ pessoas: todos ? "todos" : respondidas.filter((i) => i !== DELA).length })
      const t = setTimeout(() => setFase("quieto"), 650)
      return () => clearTimeout(t)
    }
    if (fase === "quieto") {
      const t = setTimeout(() => setFase("escuro"), 1000)
      return () => clearTimeout(t)
    }
    if (fase === "escuro") {
      const t = setTimeout(() => setFase("texto"), 1100)
      return () => clearTimeout(t)
    }
  }, [fase, todos, respondidas])

  const responder = (i: number) => {
    if (respondidas.includes(i) || (fase !== "enxurrada" && fase !== "escolha")) return
    setRespondidas((r) => [...r, i])
    setDica(false)
    setTimeout(() => setForam((f) => [...f, i]), SAIDA)
  }

  // Beat 3: the quiet names what she just did. Memoized so the sequence never restarts mid-way.
  const linhas = useMemo<Linha[]>(() => {
    const outras = respondidas.filter((i) => i !== DELA) // people; the doctor's office gets its own line
    const n = outras.length
    const adiou = todos || respondidas.includes(DELA)
    const quem = outras.slice(0, 4).map((i) => NOTIFS[i].quem).join(" ")
    const l: Linha[] = []
    if (todos) l.push({ conteudo: <>Tonight you took care of {forte("everyone.")}</> })
    else if (n > 0) l.push({ conteudo: <>Tonight you answered {forte(n === 1 ? "one person." : `${n} people.`)}</> })
    if (!todos && n > 0) l.push({ conteudo: n > 4 ? <>{quem} {forte(`And ${n - 4} more.`)}</> : <>{quem}</> })
    l.push(
      { conteudo: <>Nobody asked {forte("how you are.")}</>, pausa: 600 },
      {
        conteudo: adiou ? <>The only message about you? {forte("You put it off.")}</> : <>One message was about you. {forte("You never answered it.")}</>,
        pausa: 1000,
      },
      { conteudo: <>Finally, it&apos;s quiet. This time is {forte("yours.")}</> },
      { conteudo: <>I take care of everyone. Who takes care of me?</>, className: pensamento },
      { conteudo: <>Why can&apos;t I just relax?</>, className: pensamento },
      { conteudo: <>Is this really how I&apos;m going to feel <span className="text-vela">for the rest of my life?</span></>, className: pensamento, pausa: 1500 },
    )
    return l
  }, [respondidas, todos])

  useEffect(() => {
    if (!escolha) return
    const a = setTimeout(() => setBeat(1), 2600)
    const b = setTimeout(() => setBeat(2), 6200)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [escolha])

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [escolha, beat])

  if (fase === "texto" || fase === "pergunta") {
    return (
      <main className="relative min-h-dvh overflow-x-hidden bg-[#06070f]">
        <Ceu qtd={40} semente={23} nebulosa={false} className="opacity-60" />
        {fase === "texto" ? (
          <div className="relative z-10 flex min-h-dvh items-center justify-center px-6">
            <Sequencia
              linhas={linhas}
              ritmo={2000}
              aoTerminar={() => setFase("pergunta")}
              className="flex max-w-[34rem] cursor-default flex-col gap-4 text-center"
              classeLinha="text-[clamp(1.35rem,5.4vw,2rem)] leading-snug text-white"
            />
          </div>
        ) : (
          <div className="relative z-10 mx-auto flex max-w-[34rem] flex-col gap-5 px-5 pb-14 pt-[max(2.5rem,8dvh)]">
            <div className="surgir">
              <h1 className="font-display text-[clamp(1.3rem,5.4vw,1.85rem)] font-normal leading-tight text-white">
                When it finally gets quiet, <span className="text-teal-claro">what do you reach for</span> to quiet the noise in your mind?
              </h1>
            </div>
            <Escolhas
              opcoes={OPCOES}
              escolhida={escolha}
              aoEscolher={(id) => {
                setEscolha(id as Noite)
                gravar({ noite: id as Noite })
              }}
            />
            {escolha && <Resposta>{REACOES[escolha]}</Resposta>}
            {beat >= 1 && (
              <p className="surgir text-[clamp(1.15rem,4.6vw,1.4rem)] leading-snug text-white">
                You had the time. You knew you should rest.{" "}
                <strong className="font-semibold text-teal-claro">And your body still wouldn&apos;t let you.</strong>
              </p>
            )}
            {beat >= 2 && (
              <>
                <p className="surgir text-[clamp(1.15rem,4.6vw,1.4rem)] leading-snug text-white">
                  And that&apos;s just tonight. <strong className="font-semibold text-teal-claro">What about the rest of your week?</strong>
                </p>
                <Botao onClick={ir} atraso={600} className="self-center">
                  Show me my week
                </Botao>
              </>
            )}
            <div ref={fimRef} />
          </div>
        )}
      </main>
    )
  }

  const visiveis = NOTIFS.map((n, i) => ({ n, i })).filter(({ i }) => i < chegaram && !foram.includes(i))
  const podeTocar = fase === "enxurrada" || fase === "escolha"

  return (
    <Moldura hora={hora} escuro fundo="#06070f">
      <div className="relative flex h-full flex-col overflow-hidden">
        {/* Wallpaper: the kitchen window at dusk. */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#f4c39a_0%,#e9a487_28%,#bd8aa6_58%,#6c6aa0_86%,#4c4f86_100%)]" />
        <div aria-hidden className="absolute inset-x-[9%] top-[33%] bottom-[22%] rounded-t-[42%] border-[10px] border-[#3a2c3a]/45">
          <div className="absolute inset-y-0 left-1/2 w-[8px] -translate-x-1/2 bg-[#3a2c3a]/45" />
          <div className="absolute inset-x-0 top-[46%] h-[8px] bg-[#3a2c3a]/45" />
          <div className="absolute bottom-[8%] left-[12%] h-[34%] w-[26%] rounded-t-full bg-[radial-gradient(closest-side,#fbe0a8,transparent)] opacity-70" />
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-[18%] h-[5%] bg-[#3a2c3a]/40" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30 bg-black transition-opacity duration-[1100ms] ease-out"
          style={{ opacity: fase === "escuro" ? 1 : 0 }}
        />

        <div className="relative z-10 flex flex-col items-center pt-10 text-white">
          <svg width="14" height="18" viewBox="0 0 24 30" fill="currentColor" aria-hidden className="opacity-90">
            <path d="M12 2a7 7 0 0 0-7 7v4H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V15a2 2 0 0 0-2-2h-1V9a7 7 0 0 0-7-7Zm-4 7a4 4 0 0 1 8 0v4H8Z" />
          </svg>
          <div className="mt-1.5 text-[17px] font-semibold drop-shadow-sm">Tuesday</div>
          <div
            className="text-[76px] font-semibold leading-[0.95] tracking-[-0.02em] drop-shadow-[0_2px_10px_rgb(0_0_0/0.15)]"
            style={{ fontVariantNumeric: "tabular-nums" }}
            aria-live="polite"
          >
            {hora}
          </div>
        </div>

        {/* The framing line, then the prompt (it stays at the top while she answers). Plain text, no character. */}
        {!noQuieto && (
          <div className="relative z-20 px-3 pt-3">
            {fase === "intro" || fase === "enxurrada" ? (
              <div key="a" className="surgir rounded-2xl bg-black/55 px-4 py-2.5 text-[16px] leading-snug text-white backdrop-blur-md" role="status">
                An ordinary weekday. 5:47. <strong className="font-semibold">Here comes everyone.</strong>
              </div>
            ) : (
              <div key="b" className="surgir rounded-2xl bg-black/55 px-4 py-2.5 text-[16px] leading-snug text-white backdrop-blur-md" role="status">
                Tap the ones that sound like <strong className="font-semibold">your</strong> evenings. Answer them like you always do.
                {dica && (
                  <span className="surgir mt-1 block">
                    Hard to pick? <strong className="font-semibold">Usually that means all of them.</strong>
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* The stack: it runs past the bottom edge; she can scroll it. */}
        <div
          className={`relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-28 pt-3 transition-opacity duration-500 [mask-image:linear-gradient(to_bottom,black_86%,transparent)] ${
            fase === "fechando" || noQuieto ? "opacity-0" : ""
          }`}
        >
          <ul className="flex flex-col gap-2">
            {visiveis.map(({ n, i }) => {
              const respondida = respondidas.includes(i)
              return (
                <li key={i} className="descer">
                  <button
                    type="button"
                    onClick={() => responder(i)}
                    disabled={!podeTocar || respondida}
                    aria-label={`${n.de}: ${n.msgs.join(" ")}. Reply: ${n.resposta}`}
                    className={`block w-full rounded-[20px] bg-white/62 p-3 text-left text-[#111] shadow-[0_8px_30px_-12px_rgb(0_0_0/0.35)] backdrop-blur-2xl active:scale-[0.98] ${
                      respondida ? "deslizar-fora" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <IconeMensagens size={34} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-[15px] font-semibold">{n.de}</span>
                          <span className="shrink-0 text-[13px] text-black/50">{T.agora}</span>
                        </div>
                        {n.msgs.map((m) => (
                          <p key={m} className="line-clamp-2 text-[14.5px] leading-snug text-black/85">
                            {m}
                          </p>
                        ))}
                      </div>
                    </div>
                    {respondida && (
                      <div className="surgir mt-2 flex flex-col items-end gap-0.5">
                        <span className="rounded-[16px] rounded-br-[5px] bg-[#007aff] px-3 py-1.5 text-[15px] text-white">{n.resposta}</span>
                        <span className="text-[11px] font-medium text-black/50">{T.entregue}</span>
                      </div>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {botao && fase === "escolha" && (
          <div className="absolute inset-x-0 bottom-[86px] z-20 flex justify-center px-6">
            <Botao onClick={() => encerrar(false)}>That&apos;s my evening</Botao>
          </div>
        )}

        <div className="relative z-10 flex items-center justify-between px-11 pb-7 pt-2 text-white">
          <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-black/25 backdrop-blur-md" aria-label={T.lanterna}>
            <IconeLanterna size={22} />
          </span>
          <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-black/25 backdrop-blur-md" aria-label={T.camera}>
            <IconeCamera size={22} />
          </span>
        </div>
        <div aria-hidden className="relative z-10 mx-auto mb-2 h-[5px] w-[134px] rounded-full bg-white/80" />
      </div>
    </Moldura>
  )
}
