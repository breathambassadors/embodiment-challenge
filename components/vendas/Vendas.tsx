"use client"

import { useState, type ReactNode } from "react"
import { Ceu, FotoAmy, LogoBA, Vela } from "@/components/cena"
import { PrintAvaliacao } from "@/components/print"
import { AVALIACOES } from "@/lib/provas"
import { useEstado, type Noite } from "@/lib/estado"
import { linhasDaDireita } from "@/lib/linhas"
import { Agenda } from "./Agenda"
import { Faq } from "./Faq"
import { MesmoEco } from "./MesmoEco"
import { Presente } from "./Presente"

// ── Peças ────────────────────────────────────────────────────────────────────

const ECHO: Record<number, string> = {
  2: "your heart raced and your mind wouldn't stop, and nothing was even wrong",
  4: "you said yes when everything in you wanted to say no",
  5: "a voice in your head said you're not enough, and part of you believed it",
  6: "you felt stuck, like nothing would ever change",
  7: "you felt unloved, even by people who say they love you",
  8: "you wondered what all of this is for, and just wanted some peace",
  9: "you didn't feel like yourself: up at 3 a.m., rage out of nowhere",
}
const NOITE: Record<Noite, string> = {
  phone: "you scrolled until you were numb",
  wine: "you poured a glass of wine",
  tv: "you turned on the TV",
  chore: "you found one more chore or task",
  nothing: "you lay awake replaying the day",
}
const NOTOU: Record<number, string> = {
  1: "your shoulders dropped",
  2: "your mind got a little quieter",
  3: "you felt something move",
  4: "you felt a little calmer",
  5: "you made one tiny new echo, even if you barely felt it",
}

const forte = (t: ReactNode) => <strong className="font-semibold text-teal-claro">{t}</strong>

function irPara(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
}

function BotaoHora({ alvo, className = "" }: { alvo: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => irPara(alvo)}
      className={`inline-flex min-h-[58px] items-center justify-center rounded-full bg-violeta px-10 text-[18px] font-semibold tracking-wide text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.16)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] ${className}`}
    >
      Pick my free hour
    </button>
  )
}

function Titulo({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-display text-[clamp(1.5rem,5.4vw,2.4rem)] font-normal leading-[1.15] text-white ${className}`} style={{ textWrap: "balance" }}>{children}</h2>
}

function Secao({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative scroll-mt-4 px-5 py-[clamp(3.5rem,9vw,6.5rem)] ${className}`}>
      <div className="relative z-10 mx-auto max-w-[1080px]">{children}</div>
    </section>
  )
}

// ── Página ───────────────────────────────────────────────────────────────────

const RECEBE: [string, string][] = [
  ["A warm welcome at the door and a cup of tea.", "For once, someone takes care of you first."],
  ["About 60 minutes with a certified, trauma-informed member of our team,", "focused only on you: where you are, what you've tried, what you want to feel."],
  ["Share as much or as little as you choose.", "You never have to tell your story to be understood."],
  ["A feel for the room, in your own body.", "The starry ceiling, the candlelight, the quiet 432 Hz music. All intentionally designed to help you relax the moment you walk in. It isn't a breathwork session, but if you need a moment to breathe, we will guide that breath with you."],
  ["A tour of the studio,", "so your first evening of the Challenge never feels like walking into the unknown."],
  ["Every detail of the Embodiment Challenge™, including the investment, in plain numbers.", "No guessing."],
  ["The first opportunity to secure a space", "in our next available program. They typically fill about two months in advance."],
  ["Our intention: you walk out less stressed than when you walked in.", ""],
]

// video: laço mudo que toca sozinho (autoPlay muted playsInline); img vira o pôster enquanto carrega.
const PORTA: { img: string; video?: string; texto: ReactNode; pos?: string }[] = [
  { img: "/estudio/sala-cortinas.webp", texto: <>You walk up. {forte("Someone's already at the door.")}</> },
  { img: "/estudio/cha.webp", video: "https://cdn.renewalrealm.net/embodiment-challenge/midia/cha-loop.mp4", texto: <>{forte("Tea's ready.")} Welcome, get comfy.</> },
  { img: "/estudio/amy.webp", texto: <>One person. One hour. {forte("Only you.")}</>, pos: "50% 30%" },
  { img: "/estudio/sala-estrelas.webp", texto: <>Then we walk you through the room {forte("where new echoes get made.")}</> },
  { img: "/estudio/lugar.webp", texto: <>Your future spot, if you want it. {forte("Ask us anything.")}</> },
]

const VIDEOS = [
  { nome: "Gina", src: "https://cdn.renewalrealm.net/embodiment-challenge/midia/depoimento-gina.mp4" },
  { nome: "Chris", src: "https://cdn.renewalrealm.net/embodiment-challenge/midia/depoimento-chris.mp4" },
]

/** "after answering 3 people, ": quantas notificações ela respondeu em /tonight (vazio se não há registro). */
function cuidou(p: number | "todos" | undefined) {
  if (p === "todos") return <>after taking care of {forte("everyone")}, </>
  if (typeof p === "number" && p > 0) return <>after answering {forte(p === 1 ? "one person" : `${p} people`)}, </>
  return null
}

export function Vendas() {
  const estado = useEstado()
  const [video, setVideo] = useState(0)

  const n = estado?.tentou?.length ?? 0
  const pagina = [
    estado?.echo && ECHO[estado.echo] ? <>This week, {forte(`${ECHO[estado.echo]}.`)}</> : <>This week, you held it all together again.</>,
    estado?.noite ? <>At 10:47, {cuidou(estado.pessoas)}when it finally got quiet, {forte(`${NOITE[estado.noite]}.`)}</> : <>When it finally got quiet, your mind didn&apos;t.</>,
    n > 0 ? <>You&apos;ve already filled one page, with {forte(`${n} ${n === 1 ? "thing" : "things"} you've done for yourself.`)}</> : <>You&apos;ve already filled one page, with years of real work.</>,
    estado?.notou ? <>And a few minutes ago, {forte(`${NOTOU[estado.notou]}.`)}</> : <>And a few minutes ago, you took thirty seconds just for you.</>,
  ]

  return (
    <main className="relative overflow-x-hidden bg-noite">
      {/* 1 + 2. A ponte e a primeira dobra, sob o mesmo céu */}
      <section className="relative overflow-hidden px-5 pb-16 pt-[max(2rem,6dvh)] lg:pb-24">
        <Ceu qtd={130} semente={5} />
        <Vela className="-bottom-48 -left-40 h-[460px] w-[460px]" />
        <div className="relative z-10 mx-auto grid max-w-[1080px] gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16">
          <div>
            <div className="surgir mb-7 flex flex-col gap-2 text-[clamp(1.02rem,3.9vw,1.18rem)] leading-snug text-texto/85" aria-label="Your page so far">
              {pagina.map((l, i) => (
                <p key={i} className="surgir" style={{ animationDelay: `${150 + i * 220}ms` }}>
                  {l}
                </p>
              ))}
              <p className="surgir text-white" style={{ animationDelay: "1050ms" }}>
                That was your first new echo. <strong className="font-semibold text-white underline decoration-teal-claro/60 decoration-2 underline-offset-4">Here&apos;s where the next ones begin.</strong>
              </p>
            </div>

            <p className="surgir text-[15px] font-medium text-teal-claro" style={{ animationDelay: "1200ms" }}>
              Your Discovery Consultation · Breath Ambassadors, Lake Orion
            </p>
            <h1 className="surgir mt-3 font-display text-[clamp(1.85rem,7.2vw,3.5rem)] font-normal leading-[1.08] tracking-[-0.01em] text-white" style={{ animationDelay: "1300ms", textWrap: "balance" }}>
              You&apos;ve filled one page. <span className="text-teal-claro">The other one starts when you walk in.</span>
            </h1>
            <p className="surgir mt-5 max-w-[36rem] text-[clamp(1.05rem,4vw,1.25rem)] leading-relaxed text-texto/85" style={{ animationDelay: "1400ms", textWrap: "pretty" }}>
              One free hour at our Lake Orion studio, <strong className="font-semibold text-white">all about you.</strong> Tea at the door, a team that listens, a room you have to feel to believe, and straight answers about the program.
            </p>
            <div className="surgir mt-7 flex flex-col items-start gap-2.5" style={{ animationDelay: "1500ms" }}>
              <BotaoHora alvo="presente" className="w-full sm:w-auto" />
              <span className="pl-1 text-[14.5px] text-suave">60 minutes · in person · free</span>
            </div>
          </div>

          <div className="surgir relative" style={{ animationDelay: "600ms" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/estudio/sala-estrelas.webp" alt="The Breath Ambassadors studio under its starry ceiling, mats and glowing headphones" className="aspect-[4/5] w-full rounded-[26px] object-cover shadow-[0_30px_70px_-25px_rgb(0_0_0/0.9)] ring-1 ring-white/10" />
            <div className="absolute -bottom-6 -left-3 w-[68%] max-w-[260px] -rotate-2 rounded-xl bg-papel px-4 py-3 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.8)] sm:-left-6">
              <div className="font-mao text-[19px] font-bold leading-none text-[#0b7f6b]">What is still happening</div>
              <div className="mt-1.5 h-px bg-tinta/15" />
              {estado &&
                linhasDaDireita(estado).map((l) => (
                  <p key={l} className="escrever mt-1 font-mao text-[17px] leading-[22px] text-tinta" style={{ animationDelay: "900ms" }}>
                    {l}
                  </p>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2b. As próximas quatro semanas: o eco dela tocando de novo, sem culpa e sem relógio falso */}
      <Secao className="bg-noite">
        <MesmoEco />
      </Secao>

      {/* 3. O que acontece na sua hora */}
      <Secao className="bg-noite-2">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <Titulo>What happens in <span className="text-teal-claro">your hour</span></Titulo>
            <div className="mt-8 hidden rounded-[22px] border border-teal/30 bg-teal/[0.06] p-6 lg:block">
              <EsteHora />
            </div>
          </div>
          <ul className="flex flex-col gap-4">
            {RECEBE.map(([a, b], i) => (
              <li key={i} className="ao-ver flex gap-4">
                <span aria-hidden className="mt-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal/20 text-[13px] text-teal-claro">✦</span>
                <p className="text-[17px] leading-relaxed text-texto/85">
                  <strong className="font-semibold text-white">{a}</strong> {b}
                </p>
              </li>
            ))}
          </ul>
          <div className="rounded-[22px] border border-teal/30 bg-teal/[0.06] p-6 lg:hidden">
            <EsteHora />
          </div>
        </div>
      </Secao>

      {/* 4. Da porta para dentro */}
      <Secao>
        <Ceu qtd={60} semente={61} nebulosa={false} deriva={false} className="opacity-60" />
        <Titulo className="text-center">Your hour, <span className="text-teal-claro">from the door in</span></Titulo>
        <ol className="mx-auto mt-10 grid max-w-[980px] gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          {PORTA.map((p, i) => (
            <li key={i} className="ao-ver overflow-hidden rounded-[22px] bg-noite-2 ring-1 ring-white/10">
              {p.video ? (
                <video src={p.video} poster={p.img} autoPlay muted loop playsInline preload="metadata" aria-hidden className="aspect-[4/5] w-full object-cover" style={{ objectPosition: p.pos }} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.img} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" style={{ objectPosition: p.pos }} />
              )}
              <p className="px-4 py-4 text-[16px] leading-snug text-texto/90">
                <span className="mr-1.5 font-mao text-[20px] text-teal-claro">{i + 1}.</span>
                {p.texto}
              </p>
            </li>
          ))}
        </ol>
      </Secao>

      {/* 5. Prova */}
      <Secao className="bg-noite-2">
        <Titulo>In their <span className="text-teal-claro">own words</span></Titulo>
        <p className="mt-3 text-[17px] text-texto/80">
          5.0 <span className="text-vela">★</span> on Google, <strong className="text-white">122 reviews.</strong> Here are a few, exactly as they wrote them.
        </p>
        <div className="sem-barra -mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4" role="list" aria-label="Google reviews">
          {AVALIACOES.map((a) => (
            <figure key={a.nome} role="listitem" className="flex w-[82vw] max-w-[360px] shrink-0 snap-start flex-col gap-3">
              <PrintAvaliacao prova={a} />
              <figcaption className="text-[15.5px] leading-snug text-texto/85">
                <span className="text-teal-claro">“</span>
                {a.trecho}
                <span className="text-teal-claro">”</span>
                <span className="mt-1 block text-[14px] text-suave">{a.nome}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-1 text-[13.5px] text-suave">Swipe for more →</p>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <h3 className="font-display text-[clamp(1.2rem,4.4vw,1.7rem)] font-normal leading-tight text-white">
              Real people. Our real studio. <span className="text-teal-claro">Unedited.</span>
            </h3>
            <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Testimonials">
              {VIDEOS.map((v, i) => (
                <button
                  key={v.nome}
                  type="button"
                  role="tab"
                  aria-selected={video === i}
                  onClick={() => setVideo(i)}
                  className={`min-h-[44px] rounded-full border px-5 text-[16px] ${video === i ? "border-violeta-claro bg-violeta/25 text-white" : "border-white/15 text-texto/80 hover:border-violeta-claro/60"}`}
                >
                  {v.nome}
                </button>
              ))}
            </div>
          </div>
          <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[22px] bg-black ring-1 ring-white/10">
            <video key={VIDEOS[video].src} src={`${VIDEOS[video].src}#t=0.5`} controls playsInline preload="metadata" className="aspect-[9/16] max-h-[70dvh] w-full bg-black object-contain" />
          </div>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {[
            { img: "/provas/lor.webp", alt: "Lake Orion Review, Best of the Best 2026", texto: <>{forte("Best of the Best 2026")} · Readers&apos; Choice 1st Place · Lake Orion Review</> },
            { img: "/provas/wdiv.webp", alt: "Breath Ambassadors on Live in the D, WDIV Local 4", texto: <>Featured on {forte("Live in the D")}, WDIV Local 4</> },
            { img: "/provas/formatura-2.webp", alt: "A graduating class holding a Bliss Mode Activated banner", texto: <>{forte("800+ graduates,")} created right here in Lake Orion</> },
          ].map((r) => (
            <figure key={r.img} className="ao-ver overflow-hidden rounded-[20px] bg-noite ring-1 ring-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.img} alt={r.alt} loading="lazy" className={`aspect-[4/3] w-full bg-white ${r.img.includes("lor") ? "object-contain" : "object-cover"}`} />
              <figcaption className="px-4 py-3 text-[15px] leading-snug text-texto/85">{r.texto}</figcaption>
            </figure>
          ))}
        </div>
      </Secao>

      {/* 6. A oferta, o presente e o calendário */}
      <Secao id="presente">
        <Ceu qtd={90} semente={77} nebulosa deriva={false} />
        <div className="mx-auto flex max-w-[640px] flex-col items-center text-center">
          <p className="text-[17px] text-texto/80">Your Discovery Consultation</p>
          <p className="mt-1 font-display text-[clamp(3rem,13vw,5rem)] font-normal leading-none text-white">Free.</p>
          <figure className="mt-8 flex items-start gap-4 rounded-[22px] border border-white/10 bg-white/[0.04] p-5 text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/estudio/amy.webp" alt="Amy Davenport" className="h-14 w-14 shrink-0 rounded-full object-cover object-[50%_25%]" />
            <blockquote className="text-[16.5px] leading-relaxed text-texto/90">
              &ldquo;There is never any charge for the consultation. We invest a full hour of our time so that you can experience whether the depth of support we offer is the right fit for you. We start supporting you before you even become our client.&rdquo;
              <footer className="mt-2 font-mao text-[20px] text-teal-claro">Amy, founder</footer>
            </blockquote>
          </figure>
          <p className="mt-12 font-display text-[clamp(1.3rem,5vw,1.9rem)] font-normal text-white">And you won&apos;t leave empty-handed.</p>
        </div>
        <div className="mt-8 py-4">
          <Presente />
        </div>

        <div id="agenda" className="mt-16 scroll-mt-4">
          <Titulo className="text-center">
            Pick <span className="text-teal-claro">your hour</span>
          </Titulo>
          <p className="mx-auto mt-3 max-w-[34rem] text-center text-[17px] leading-snug text-texto/85">
            Programs typically fill about <strong className="text-white">two months in advance.</strong> Your consultation gives you the first opportunity to secure a space.
          </p>
          <div className="mx-auto mt-7 max-w-[760px]">
            <Agenda />
            <p className="mt-3 text-center text-[14.5px] text-suave">Free · 60 minutes · in person at our Lake Orion studio · no payment needed to book</p>
          </div>
        </div>
      </Secao>

      {/* 7. A promessa e a garantia */}
      <Secao className="bg-noite-2">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Titulo>
              Our promise for <span className="text-teal-claro">your hour</span>
            </Titulo>
            <ul className="mt-7 flex flex-col gap-4 text-[17px] leading-relaxed text-texto/85">
              <li><strong className="font-semibold text-white">There&apos;s never any pressure, only deep support.</strong> Pressure doesn&apos;t work for what we do here.</li>
              <li><strong className="font-semibold text-white">You&apos;re in full control.</strong> Share as little or as much as you choose.</li>
              <li><strong className="font-semibold text-white">You&apos;ll be seen, heard and fully held,</strong> wherever you are on your healing path.</li>
              <li><strong className="font-semibold text-white">Every detail in plain numbers,</strong> including the investment.</li>
            </ul>
          </div>
          <div className="rounded-[24px] border border-vela/30 bg-vela/[0.05] p-6 sm:p-8">
            <h3 className="font-display text-[clamp(1.1rem,4vw,1.4rem)] font-normal leading-snug text-white">When you join the Challenge: our Transformation Guarantee</h3>
            <p className="mt-4 text-[16.5px] leading-relaxed text-texto/85">
              Come to every session. Do the work and the practice between sessions. Keep an open mind and engage. If you still don&apos;t feel transformed in any way,{" "}
              <strong className="font-semibold text-white">you continue in our Pathway program at no extra charge for 30 days.</strong> It isn&apos;t a refund. It&apos;s more support, because new echoes are built by repetition.
            </p>
          </div>
        </div>
        <p className="mt-10 max-w-[62ch] text-[14px] leading-relaxed text-suave">
          Breath Ambassadors supports people through their own healing process. Our programs complement, and never replace, medical or mental health care.
        </p>
      </Secao>

      {/* 8. Perguntas */}
      <Secao>
        <div className="mx-auto max-w-[760px]">
          <Titulo className="mb-8 text-center">Questions you might have</Titulo>
          <Faq />
        </div>
      </Secao>

      {/* 9. Fecho */}
      <Secao className="bg-noite-2 pb-10">
        <Ceu qtd={70} semente={99} nebulosa deriva={false} />
        <div className="mx-auto flex max-w-[560px] flex-col items-center gap-6 text-center">
          <FotoAmy size={96} />
          <p className="font-display text-[clamp(1.25rem,5vw,1.8rem)] font-normal leading-snug text-white" style={{ textWrap: "balance" }}>
            &ldquo;You&apos;ve spent years taking care of everyone. <span className="text-teal-claro">This hour is for you.</span> I&apos;d love to meet you.&rdquo;
          </p>
          <BotaoHora alvo="agenda" />
        </div>
        <footer className="mx-auto mt-20 flex max-w-[1080px] flex-col items-center gap-3 border-t border-white/10 pt-10 text-center text-[14px] text-suave">
          <LogoBA />
          <p>Lake Orion, Michigan</p>
          <p className="tracking-wide">Science • Breath • Transformation</p>
          <p className="font-mao text-[20px] text-teal-claro">Breathe In, Bliss Out.</p>
          <p className="max-w-[34rem] text-[13px] leading-relaxed">
            Breath Ambassadors supports individuals through their own healing process. Our programs are not a replacement for medical or mental health care.
          </p>
          <p className="max-w-[34rem] text-[13px] leading-relaxed">
            In crisis or thinking about harming yourself? Call or text{" "}
            <a href="tel:988" className="font-semibold text-white underline decoration-teal-claro/60 underline-offset-2">988</a>, the Suicide &amp; Crisis Lifeline, any time.
          </p>
          <p className="text-[13px]">© 2026 Breath Ambassadors</p>
        </footer>
      </Secao>
    </main>
  )
}

function EsteHora() {
  return (
    <>
      <p className="font-display text-[11px] font-light tracking-[0.22em] text-teal-claro">WHAT THIS HOUR OPENS</p>
      <p className="mt-3 text-[18px] font-semibold text-white">The Embodiment Challenge™</p>
      <p className="mt-2 text-[16px] leading-relaxed text-texto/85">
        Four weeks. 12 in-person sessions. Monday, Tuesday and Wednesday evenings, at our studio in Lake Orion, built for exactly this.{" "}
        <strong className="text-white">Discover</strong> the old echoes. <strong className="text-white">Rewire</strong> them. <strong className="text-white">Embody</strong> the new ones. For adults 18 and over.
      </p>
    </>
  )
}
