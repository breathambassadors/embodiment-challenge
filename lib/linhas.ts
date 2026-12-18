import type { Estado, Noite } from "./estado"

// As linhas da página "What is still happening" do diário, escritas pelas escolhas dela.
// No presente: é o que AINDA acontece, não o que aconteceu uma vez.

export const LINHA_ECHO: Record<number, string> = {
  2: "My heart races and my mind won't stop, even when nothing is wrong.",
  4: "I say yes when everything in me wants to say no.",
  5: "A voice in my head says I'm not enough, and part of me believes it.",
  6: "I feel stuck, like nothing will ever change.",
  7: "I feel unloved, even by people who say they love me.",
  8: "I keep wondering what all of this is for. I just want peace.",
  9: "I don't feel like myself. Up at 3 a.m., rage out of nowhere. I think it's my hormones.",
}

export const LINHA_NOITE: Record<Noite, string> = {
  phone: "When it finally gets quiet, I scroll until I'm numb.",
  wine: "When it finally gets quiet, I pour a glass of wine.",
  tv: "When it finally gets quiet, I turn on the TV.",
  chore: "When it finally gets quiet, I find one more chore or task.",
  nothing: "When it finally gets quiet, I lie awake replaying the day.",
}

export function linhasDaDireita(e: Estado | null): [string, string] {
  return [
    (e?.echo && LINHA_ECHO[e.echo]) || "My mind won't slow down, even when I finally can.",
    e?.noite ? LINHA_NOITE[e.noite] : "I know better, and it's still happening.",
  ]
}
