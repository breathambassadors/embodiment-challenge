"use client"

import { useEffect, useRef, useState } from "react"
import { BalaoEcho, Botao, Ceu, Escolhas, useIr, type Fala, type Opcao } from "@/components/cena"
import { VideoComLegenda } from "@/components/midia"
import { VIDEO_ECHO } from "@/components/BotaoHome"
import { arquivo } from "@/lib/arquivos"
import { gravar } from "@/lib/estado"

const b = (t: string) => <strong className="font-semibold text-teal-claro">{t}</strong>

const FALAS_V1: Fala[] = [
  { de: 0, texto: <>You know exactly why you feel this way. {b("And you still feel it.")}</> },
  { de: 3, texto: <>Hi. I&apos;m Echo. Yes, {b("a talking dog.")}</> },
  { de: 7, texto: <>Stay with me. The people you&apos;re about to meet are {b("very real.")}</> },
  { de: 11, texto: <>I notice the one nobody else notices. The one who {b("holds everything together.")}</> },
  { de: 17, texto: <>Who answers every text, remembers every appointment, fixes whatever breaks.</> },
  { de: 22, texto: <>The one who&apos;s done the work. The therapy. The books. The podcasts.</> },
  { de: 28, texto: <>And is still {b("tired in a way sleep doesn't fix.")}</> },
  { de: 32, texto: <>If that&apos;s you, you&apos;re not broken.</> },
  { de: 35, texto: <>And there&apos;s a reason they named me Echo. {b("I'll tell you soon.")}</> },
  { de: 39, texto: <>First, tell me something. What happened to you this week?</> },
]

// What the client's people actually live: high-functioning stress, anxiety and panic with no cause,
// people-pleasing, the "not enough" voice, feeling stuck, feeling unloved, wanting peace, and
// perimenopause/menopause ("not feeling like myself" is the phrase midlife women use: see pesquisa.md).
// Order: the three that show up most in the client's own Google reviews come first (racing mind and
// anxiety, the "not enough" voice, feeling stuck). Lived words, never diagnoses.
// The ids feed the journal (lib/linhas.ts) and the sales page (Vendas.tsx); 1 and 3 were removed.
const OPCOES: Opcao[] = [
  { id: "2", forte: "My heart raced and my mind wouldn’t stop,", resto: "and nothing was even wrong." },
  { id: "5", forte: "A voice in my head said I’m not enough.", resto: "Part of me believed it." },
  { id: "6", forte: "I felt stuck,", resto: "like nothing would ever change." },
  { id: "9", forte: "I didn’t feel like myself.", resto: "Up at 3 a.m., rage out of nowhere. I think it’s my hormones." },
  { id: "4", forte: "I said yes", resto: "when everything in me wanted to say no." },
  { id: "7", forte: "I felt unloved,", resto: "even by people who say they love me." },
  { id: "8", forte: "I wondered what all of this is for.", resto: "I just wanted some peace." },
]

const REACOES: Record<string, string> = {
  "2": "Nothing was wrong, and your body sounded the alarm anyway. Remember that. It matters.",
  "4": "Because letting someone down feels worse than running yourself into the ground. I know that one.",
  "5": "That voice sounds like you. It isn't you. We'll get to where it came from.",
  "6": "Stuck, even after everything you've tried. That doesn't mean you can't change. It means something hasn't been reached yet.",
  "7": "Loved on paper, but not felt. That ache is real. And you are not too much.",
  "8": "Not more success. Not more answers. Peace. That's not too much to ask.",
  "9": "Your body changed the rules, and nobody told you the new ones. You're not imagining it.",
}

export default function Echo() {
  const ir = useIr("/tonight")
  const [escolha, setEscolha] = useState<string | null>(null)
  const [convite, setConvite] = useState(false)
  const fimRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!escolha) return
    const t = setTimeout(() => setConvite(true), 2400)
    return () => clearTimeout(t)
  }, [escolha])

  useEffect(() => {
    if (escolha) fimRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [escolha, convite])

  const escolher = (id: string) => {
    setEscolha(id)
    gravar({ echo: Number(id) })
  }

  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-noite">
      <Ceu qtd={70} semente={11} />
      <div className="relative z-10 mx-auto flex max-w-[1100px] flex-col gap-8 px-5 pb-14 pt-6 lg:flex-row lg:items-start lg:gap-16 lg:px-10 lg:pt-12">
        <div className="lg:sticky lg:top-10 lg:w-[380px] lg:shrink-0">
          <VideoComLegenda liberado={VIDEO_ECHO} arquivo={arquivo(2)} falas={FALAS_V1} duracao={45} sozinho legendaNoVideo className={arquivo(2).link ? "h-[min(52dvh,460px)] lg:h-[min(72dvh,640px)]" : "h-[min(34dvh,300px)] lg:h-[min(52dvh,460px)]"} />
        </div>

        <div className="flex w-full max-w-[34rem] flex-col gap-5 self-center lg:self-auto lg:pt-6">
          <div className="surgir" style={{ animationDelay: "500ms" }}>
            <h1 className="font-display text-[clamp(1.35rem,5.6vw,2rem)] font-normal leading-tight text-white">
              Which of these happened to you <span className="text-teal-claro">this week</span>?
            </h1>
            <p className="mt-2 text-[15.5px] text-suave">Tap the one that feels most true. There&apos;s no wrong answer.</p>
          </div>

          <Escolhas opcoes={OPCOES} escolhida={escolha} aoEscolher={escolher} />

          {escolha && <BalaoEcho>&ldquo;{REACOES[escolha]}&rdquo;</BalaoEcho>}
          {/* Rede de segurança: quem marca "hopeless" vê, discreto, onde pedir ajuda agora. */}
          {escolha === "6" && (
            <p className="surgir pl-[50px] text-[14px] leading-snug text-suave" style={{ animationDelay: "400ms" }}>
              If it ever feels like too much, you can call or text{" "}
              <a href="tel:988" className="font-semibold text-white underline decoration-teal-claro/60 underline-offset-2">988</a>, any time.
            </p>
          )}
          {convite && (
            <>
              <BalaoEcho>
                &ldquo;Let me show you an ordinary evening. <strong className="font-semibold text-white">Tell me if it sounds familiar.</strong>&rdquo;
              </BalaoEcho>
              <Botao onClick={ir} atraso={500} className="self-center lg:self-start">
                Show me the evening
              </Botao>
            </>
          )}
          <div ref={fimRef} />
        </div>
      </div>
    </main>
  )
}
