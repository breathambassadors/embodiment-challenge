import { BotaoHome } from "@/components/BotaoHome"
import AtalhoJaPassei from "@/components/AtalhoJaPassei"
import { Ceu, MarcaBA, Vela } from "@/components/cena"

export default function Home() {
  return (
    <main className="relative flex h-dvh min-h-[560px] flex-col items-center overflow-hidden bg-noite px-6">
      <Ceu qtd={110} semente={3} />
      <Vela className="-bottom-40 left-1/2 h-[420px] w-[620px] -translate-x-1/2" />

      <header className="surgir relative z-10 flex items-center gap-2.5 pt-[max(1.25rem,3.2dvh)]">
        <MarcaBA size={22} />
        <span className="whitespace-nowrap font-display text-[9.5px] font-light tracking-[0.16em] text-suave sm:text-[11px] sm:tracking-[0.3em]">BREATH AMBASSADORS · LAKE ORION</span>
      </header>

      <section className="relative z-10 flex w-full max-w-[34rem] flex-1 flex-col items-center justify-center gap-[clamp(0.9rem,2.6dvh,1.75rem)] text-center lg:max-w-[46rem]">
        {/* O celular que já começa a tocar: o objeto quente que anuncia /tonight (sem rosto, sem silhueta). */}
        <div className="surgir relative" style={{ animationDelay: "120ms" }} aria-hidden>
          <div className="absolute -inset-6 rounded-full bg-[radial-gradient(closest-side,rgb(243_181_98/0.22),transparent)]" />
          <div className="relative flex h-[clamp(92px,17dvh,190px)] w-[clamp(50px,9.3dvh,104px)] flex-col items-center rounded-[clamp(10px,1.9dvh,20px)] border border-white/20 bg-[linear-gradient(180deg,#f4c39a,#bd8aa6_60%,#4c4f86)] px-[9%] pt-[11%] shadow-[0_12px_30px_-8px_rgb(0_0_0/0.8)]">
            <span className="font-semibold leading-none text-white drop-shadow-sm" style={{ fontSize: "clamp(11px,2.3dvh,24px)" }}>5:47</span>
            <span className="mt-[12%] flex w-full flex-col gap-[clamp(2px,0.5dvh,5px)]">
              {[0, 1, 2].map((k) => (
                <span key={k} className="tocar-aviso block h-[clamp(7px,1.45dvh,15px)] w-full rounded-[3px] bg-white/70" style={{ animationDelay: `${700 + k * 380}ms` }} />
              ))}
            </span>
            <span className="absolute -right-2 -top-2 flex h-[clamp(18px,3dvh,30px)] min-w-[clamp(18px,3dvh,30px)] items-center justify-center rounded-full bg-[#ff3b30] px-1 font-semibold text-white shadow" style={{ fontSize: "clamp(10px,1.7dvh,16px)" }}>
              11
            </span>
          </div>
        </div>

        <p
          className="surgir max-w-[30rem] font-display text-[clamp(0.98rem,min(4.2vw,2.4dvh),1.25rem)] leading-snug text-teal-claro"
          style={{ animationDelay: "200ms", textWrap: "balance" }}
        >
          For the woman who holds everything together <strong className="font-semibold text-white">and still can&apos;t shut her mind off.</strong>
        </p>

        <h1
          className="surgir font-display text-[clamp(1.45rem,min(6.4vw,4.6dvh),2.5rem)] lg:text-[clamp(2rem,5.4dvh,3.4rem)] font-normal leading-[1.14] tracking-[-0.01em] text-white"
          style={{ animationDelay: "220ms", textWrap: "balance" }}
        >
          You&apos;ve tried everything to feel better. <span className="block text-teal-claro">What if you&apos;ve been missing something?</span>
        </h1>

        <p
          className="surgir max-w-[30rem] font-display text-[clamp(1rem,min(4.4vw,2.5dvh),1.4rem)] leading-snug text-white/90"
          style={{ animationDelay: "300ms", textWrap: "balance" }}
        >
          You didn&apos;t think your way into this. <span className="block text-teal-claro">You can&apos;t think your way out of it.</span>
        </p>

        <p
          className="surgir max-w-[30rem] text-[clamp(1rem,min(4.3vw,2.5dvh),1.25rem)] leading-snug text-texto/85"
          style={{ animationDelay: "380ms", textWrap: "pretty" }}
        >
          About 10 minutes. A few taps. <strong className="font-semibold text-white">And 30 seconds just for you.</strong>
        </p>
      </section>

      <footer className="surgir relative z-10 flex w-full max-w-[22rem] flex-col items-center gap-[clamp(0.5rem,1.6dvh,0.9rem)] pb-[max(1.25rem,3.4dvh)]" style={{ animationDelay: "460ms" }}>
        <p className="flex items-center gap-2 text-[14px] text-suave">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M3 14v-2a9 9 0 0 1 18 0v2" />
            <rect x="3" y="14" width="4" height="7" rx="1.5" />
            <rect x="17" y="14" width="4" height="7" rx="1.5" />
          </svg>
          Turn your sound on. Your phone&apos;s about to get busy.
        </p>
        <BotaoHome
          className="inline-flex min-h-[56px] w-full items-center justify-center rounded-full bg-violeta px-6 py-2 text-[clamp(16px,4.5vw,18px)] font-semibold leading-tight tracking-wide text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.16)] transition-transform duration-200 ease-out hover:scale-[1.02] active:scale-[0.98]"
        >
          Show Me What I&apos;m Missing
        </BotaoHome>
        <AtalhoJaPassei className="inline-flex min-h-[44px] items-center px-3 text-[14px] text-suave underline decoration-white/20 underline-offset-4 hover:text-texto">
          I&apos;ve been here before
        </AtalhoJaPassei>
      </footer>
    </main>
  )
}
