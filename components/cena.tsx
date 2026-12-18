"use client"

// As peças da cena do funil: o céu estrelado do teto do estúdio, a luz de vela,
// a marca, a Echo, o balão dela, os botões, as escolhas e as falas em sequência.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { RETRATO_ECHO } from "@/lib/arquivos"
import { useRouter } from "next/navigation"
import { comParametros } from "./parametros"

// ── Navegação ────────────────────────────────────────────────────────────────

/** Navega para a próxima etapa com os parâmetros do anúncio, com prefetch da URL exata. */
export function useIr(rota: string) {
  const router = useRouter()
  const feito = useRef(false)
  useEffect(() => {
    router.prefetch(comParametros(rota))
  }, [router, rota])
  return useCallback(() => {
    if (feito.current) return
    feito.current = true
    router.push(comParametros(rota))
  }, [router, rota])
}

// ── Céu ──────────────────────────────────────────────────────────────────────

function aleatorio(semente: number) {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Estrela = { x: number; y: number; r: number; o: number; cor: string; pisca: boolean }

export function gerarEstrelas(qtd: number, semente: number): Estrela[] {
  const rnd = aleatorio(semente)
  return Array.from({ length: qtd }, (_, i) => {
    const r = rnd()
    return {
      x: rnd() * 100,
      y: rnd() * 100,
      r: r > 0.93 ? 2.4 : r > 0.7 ? 1.6 : 1.1,
      o: 0.25 + rnd() * 0.6,
      cor: i % 11 === 0 ? "#bfe9ff" : i % 17 === 0 ? "#ffe6bf" : "#ffffff",
      pisca: i % 9 === 0,
    }
  })
}

/** O teto estrelado do estúdio: estrelas fixas (semente), algumas piscam poucas vezes, deriva lenta uma vez. */
export function Ceu({
  qtd = 90,
  semente = 7,
  className = "",
  nebulosa = true,
  deriva = true,
}: {
  qtd?: number
  semente?: number
  className?: string
  nebulosa?: boolean
  deriva?: boolean
}) {
  const estrelas = useMemo(() => gerarEstrelas(qtd, semente), [qtd, semente])
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {nebulosa && (
        <>
          <div className="absolute -left-1/4 -top-1/4 h-[70%] w-[90%] rounded-full bg-[radial-gradient(closest-side,rgb(34_48_110/0.32),transparent)]" />
          
        </>
      )}
      <div className={`absolute -inset-y-4 inset-x-0 ${deriva ? "deriva" : ""}`}>
        {estrelas.map((e, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${e.x}%`,
              top: `${e.y}%`,
              width: e.r,
              height: e.r,
              background: e.cor,
              opacity: e.o,
              boxShadow: e.r > 2 ? `0 0 6px 1px ${e.cor}80` : undefined,
              ["--o" as string]: e.o,
              animation: e.pisca ? `cintilar ${3 + (i % 5)}s ease-in-out ${(i % 7) * 0.6}s 3` : undefined,
            }}
          />
        ))}
      </div>
    </div>
  )
}

/** A luz de uma vela, baixa e quente, num canto da tela. */
export function Vela({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute ${className}`}>
      <div className="chama h-full w-full rounded-full bg-[radial-gradient(closest-side,rgb(243_181_98/0.2),rgb(243_181_98/0.06)_45%,transparent)]" />
    </div>
  )
}

// ── Marca ────────────────────────────────────────────────────────────────────

/** O ícone da Breath Ambassadors (círculo com os dois losangos), desenhado em traço. */
export function MarcaBA({ size = 40, className = "", cor = "#00ab8e" }: { size?: number; className?: string; cor?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden fill="none" stroke={cor} strokeLinejoin="round">
      <circle cx="50" cy="50" r="46" strokeWidth="2.2" />
      <path d="M41 17 L24 47 L41 77 L58 47 Z" strokeWidth="5.5" />
      <path d="M59 17 L42 47 L59 77 L76 47 Z" strokeWidth="5.5" />
    </svg>
  )
}

/** O logotipo em texto, para fundo escuro. */
export function LogoBA({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <MarcaBA size={44} />
      <div className="leading-none">
        <div className="font-display text-[15px] font-light tracking-[0.28em] text-texto">BREATH</div>
        <div className="mt-1 font-display text-[10px] font-light tracking-[0.32em] text-suave">AMBASSADORS</div>
      </div>
    </div>
  )
}

// ── Echo ─────────────────────────────────────────────────────────────────────

export function FotoEcho({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={RETRATO_ECHO}
      alt="Echo"
      width={size}
      height={size}
      className={`shrink-0 rounded-full object-cover object-[50%_32%] ring-1 ring-white/15 ${className}`}
      style={{ width: size, height: size }}
    />
  )
}

/** O balão da Echo: foto pequena, o nome em teal e a fala. */
export function BalaoEcho({ children, className = "", atraso = 0 }: { children: ReactNode; className?: string; atraso?: number }) {
  return (
    <div className={`surgir flex items-start gap-3 ${className}`} style={{ animationDelay: `${atraso}ms` }} role="status">
      <FotoEcho size={38} className="mt-0.5" />
      <div className="rounded-2xl rounded-tl-md border border-white/10 bg-noite-3/80 px-4 py-3 text-[16px] leading-relaxed text-texto shadow-[0_10px_30px_-12px_rgb(0_0_0/0.6)]">
        <div className="mb-0.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-claro">Echo</div>
        {children}
      </div>
    </div>
  )
}

// ── Botões ───────────────────────────────────────────────────────────────────

export function Botao({
  children,
  onClick,
  className = "",
  atraso = 0,
}: {
  children: ReactNode
  onClick: () => void
  className?: string
  atraso?: number
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`surgir group relative inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-violeta px-8 text-[17px] font-semibold tracking-wide text-white shadow-[0_10px_24px_-10px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.16)] transition-transform duration-200 ease-out hover:scale-[1.02] active:scale-[0.98] ${className}`}
      style={{ animationDelay: `${atraso}ms` }}
    >
      {children}
    </button>
  )
}

export type Opcao = { id: string; forte: string; resto?: string; antes?: string }

/** Cartões tocáveis. Depois da escolha, a escolhida fica marcada e as outras se apagam. */
export function Escolhas({
  opcoes,
  escolhida,
  aoEscolher,
  className = "",
  compacto = false,
}: {
  opcoes: Opcao[]
  escolhida?: string | null
  aoEscolher: (id: string) => void
  className?: string
  compacto?: boolean
}) {
  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      {opcoes.map((o, i) => {
        const marcada = escolhida === o.id
        const apagada = !!escolhida && !marcada
        return (
          <button
            key={o.id}
            type="button"
            disabled={!!escolhida}
            onClick={() => aoEscolher(o.id)}
            aria-pressed={marcada}
            className={`surgir min-h-[48px] w-full rounded-2xl border text-left leading-snug transition-[opacity,transform] duration-300 ${
              compacto ? "px-4 py-3 text-[15.5px]" : "px-5 py-3.5 text-[16.5px]"
            } ${
              marcada
                ? "border-violeta-claro/70 bg-violeta/25 text-white"
                : apagada
                  ? "border-white/5 bg-white/[0.02] text-suave opacity-40"
                  : "border-white/12 bg-white/[0.045] text-texto hover:border-violeta-claro/50 hover:bg-violeta/10 active:scale-[0.99]"
            }`}
            style={{ animationDelay: `${120 + i * 70}ms` }}
          >
            {o.antes}
            <strong className="font-semibold text-white">{o.forte}</strong>
            {o.resto ? ` ${o.resto}` : ""}
          </button>
        )
      })}
    </div>
  )
}

// ── Falas em sequência ───────────────────────────────────────────────────────

export type Linha = { conteudo: ReactNode; pausa?: number; className?: string }

/**
 * Linhas que entram uma por vez (texto animado). Um toque na tela adianta a próxima.
 * `aoTerminar` roda um pouco depois da última.
 */
export function Sequencia({
  linhas,
  aoTerminar,
  ritmo = 1900,
  className = "",
  classeLinha = "",
}: {
  linhas: Linha[]
  aoTerminar?: () => void
  ritmo?: number
  className?: string
  classeLinha?: string
}) {
  const [n, setN] = useState(1)
  const fim = useRef(aoTerminar)
  useEffect(() => {
    fim.current = aoTerminar
  }, [aoTerminar])
  useEffect(() => {
    const atual = linhas[n - 1]
    const espera = ritmo + (atual?.pausa ?? 0)
    if (n < linhas.length) {
      const t = setTimeout(() => setN((x) => x + 1), espera)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => fim.current?.(), espera)
    return () => clearTimeout(t)
  }, [n, linhas, ritmo])
  return (
    <div
      className={className}
      onClick={() => setN((x) => Math.min(linhas.length, x + 1))}
      aria-live="polite"
    >
      {linhas.slice(0, n).map((l, i) => (
        <p key={i} className={`surgir ${classeLinha} ${l.className ?? ""}`}>
          {l.conteudo}
        </p>
      ))}
    </div>
  )
}

// ── Tempo de mídia (arquivo ou relógio) ──────────────────────────────────────

/**
 * Os segundos de uma fala: do próprio arquivo, quando ele existe; senão, de um relógio
 * com a duração do roteiro (o arquivo está pendente e a etapa nunca trava).
 */
export function useTempo(ativo: boolean, duracao: number, elemento: HTMLMediaElement | null) {
  const [t, setT] = useState(0)
  const [acabou, setAcabou] = useState(false)
  useEffect(() => {
    if (!ativo) return
    if (elemento) {
      const tempo = () => setT(elemento.currentTime)
      const fim = () => setAcabou(true)
      elemento.addEventListener("timeupdate", tempo)
      elemento.addEventListener("ended", fim)
      return () => {
        elemento.removeEventListener("timeupdate", tempo)
        elemento.removeEventListener("ended", fim)
      }
    }
    const inicio = performance.now()
    const id = setInterval(() => {
      const s = (performance.now() - inicio) / 1000
      if (s >= duracao) {
        setT(duracao)
        setAcabou(true)
        clearInterval(id)
      } else setT(s)
    }, 200)
    return () => clearInterval(id)
  }, [ativo, duracao, elemento])
  return { t, acabou }
}

export type Fala = { de: number; texto: ReactNode }

/** A linha da legenda no tempo t (cada fala vale até a próxima começar). */
export function falaNoTempo(falas: Fala[], t: number): Fala | null {
  let atual: Fala | null = null
  for (const f of falas) if (t >= f.de) atual = f
  return atual
}
