"use client"

import { useId, useState } from "react"

const PERGUNTAS: { p: string; r: string }[] = [
  { p: "Will you talk about the program?", r: "Yes. Once the hour has been about you, we'll walk you through the Embodiment Challenge™: what it includes, the schedule and the investment, in plain numbers. What you won't get is a hard sell. Pressure doesn't work for what we do here." },
  { p: "How much does the Embodiment Challenge cost?", r: "We share the full investment, in plain numbers, at your consultation, along with everything it includes, so you can decide with all the facts and none of the guessing. Payment plan options are available, and we'll walk you through those too." },
  { p: "Is there a special offer?", r: "Yes. If you decide to join, there's an enrollment discount, good for 24 hours after your consultation. If you need more time, that's okay too: you can still join at the regular investment." },
  { p: "Is the consultation a breathwork session?", r: "No. It's a conversation, a cup of tea, a feel for the room and a tour. If a moment of breath or grounding would help you, we'll offer it. You're always in control." },
  { p: "Will I have to talk about my trauma?", r: "No. Share as little or as much as you choose. In the Challenge itself, nobody has to tell their story out loud." },
  { p: "What if it's too intense for me?", r: "You're in control the whole time, with a trained, trauma-informed team beside you. The consultation is a calm hour. You can ask anything about what sessions feel like." },
  { p: "Is this religious?", r: "No. Our work is science-based. All faiths are welcome, and none is required." },
  { p: "Is it worth the drive?", r: "It's one hour, and you get every answer in person. Clients come to us from across Oakland, Macomb and Genesee counties. And you leave with three gift tickets." },
  { p: "How does the program fit into a busy life?", r: "Four weeks, 12 sessions, on Monday, Tuesday and Wednesday evenings. We'll walk you through the full schedule at your consultation." },
  { p: "Is this only for women?", r: "No. The Embodiment Challenge is for adults 18 and over." },
  { p: "Does this replace therapy or medication?", r: "No. It complements the work you've already done and the care you already have. It never replaces medical or mental health care." },
  { p: "What should I bring?", r: "Just yourself, and the names of the two people you'd like to gift your extra Bit of Bliss tickets to." },
  { p: "How do the gift tickets work?", r: "Everyone who comes to their Discovery Consultation can receive three tickets to our next Bit of Bliss Relaxation Session, a 90-minute experience: one for you and two to give. They're secured in person, at the consultation. With your recipients' permission, we'll ask for their email and phone to send the studio waivers." },
]

export function Faq() {
  const [aberta, setAberta] = useState<number | null>(0)
  const base = useId()
  return (
    <div className="divide-y divide-white/10 rounded-[22px] border border-white/10 bg-white/[0.03]">
      {PERGUNTAS.map((q, i) => {
        const on = aberta === i
        const id = `${base}-${i}`
        return (
          <div key={q.p}>
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={id}
                onClick={() => setAberta(on ? null : i)}
                className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-[17px] font-medium text-white hover:text-teal-claro"
              >
                {q.p}
                <span aria-hidden className={`shrink-0 text-[22px] leading-none text-teal-claro transition-transform duration-300 ${on ? "rotate-45" : ""}`}>
                  +
                </span>
              </button>
            </h3>
            {on && (
              <div id={id} role="region" className="aparecer max-w-[64ch] px-5 pb-5 text-[16px] leading-relaxed text-texto/80">
                {q.r}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
