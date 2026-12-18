"use client"

// A base do kit: moldura do celular, o lugar de um arquivo de produção, avatar e ícones.
// Cópia do kit da fábrica, só com as peças que este funil usa.

import type { CSSProperties, ReactNode } from "react"
import { T } from "./textos"

// ── Arquivo de produção ──────────────────────────────────────────────────────

/** Um arquivo de produção (vídeo, áudio, foto). Sem link, a tela mostra só o aviso. */
export type ArquivoKit = { numero: number; link?: string }

/**
 * O lugar de um arquivo que ainda não chegou: só o aviso, centralizado, na cor de
 * destaque do funil. Nada mais dentro.
 */
export function Pendente({ numero, className = "", estilo }: { numero: number; className?: string; estilo?: CSSProperties }) {
  return (
    <div
      role="img"
      aria-label={T.arquivoAria(numero)}
      className={`flex items-center justify-center p-4 text-center ${className}`}
      style={{ background: "var(--kit-pendente-fundo, #1b1714)", color: "var(--kit-destaque, #f2b140)", ...estilo }}
    >
      <span className="max-w-[16em] text-[13px] font-bold uppercase leading-snug tracking-[0.08em]">{T.arquivo(numero)}</span>
    </div>
  )
}

/** A duração no jeito dos apps (0:08, 1:05). */
export function formatarDuracao(segundos: number) {
  const t = Math.max(0, Math.round(segundos))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`
}

// ── Moldura do celular ───────────────────────────────────────────────────────

/**
 * As telas que imitam app moram aqui. Celular: a tela inteira do aparelho, sem barra
 * de status (o celular já tem a dele). Desktop: moldura de celular centralizada, com a
 * barra de status falsa, que só existe ali (`hidden lg:flex`).
 * O translateZ faz o `fixed` dos filhos caber na moldura.
 */
export function Moldura({
  hora,
  escuro = false,
  fundo,
  children,
}: {
  hora: string
  /** Barra de status com texto branco (Stories, ligação, tela de bloqueio). */
  escuro?: boolean
  fundo?: string
  children: ReactNode
}) {
  return (
    <div className="min-h-dvh lg:flex lg:items-center lg:justify-center lg:py-6" style={{ background: fundo ?? "var(--kit-bancada, #141110)" }}>
      <div
        className={`relative mx-auto flex h-dvh w-full max-w-[440px] flex-col overflow-hidden [transform:translateZ(0)] lg:h-[min(880px,calc(100dvh-3rem))] lg:max-w-[400px] lg:rounded-[46px] lg:border-[11px] lg:border-[#0e0c0b] lg:shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)] ${
          escuro ? "bg-black text-white" : "bg-white text-[#111b21]"
        }`}
        style={{ fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif" }}
      >
        <EstiloKit />
        <div
          className={`absolute inset-x-0 top-0 z-50 hidden h-9 items-center justify-between px-7 text-[13px] font-semibold lg:flex ${escuro ? "text-white" : "text-[#111]"}`}
          aria-hidden
        >
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{hora}</span>
          <span className="flex items-center gap-1.5">
            <IconeSinal />
            <IconeWifi />
            <IconeBateria />
          </span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col lg:[&>*:first-child]:pt-9">{children}</div>
      </div>
    </div>
  )
}

/** As animações do kit. Param com "menos movimento". */
export function EstiloKit() {
  return (
    <style>{`
@keyframes kit-entrar { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes kit-pontinho { 0%, 60%, 100% { opacity: .35; transform: translateY(0) } 30% { opacity: 1; transform: translateY(-3px) } }
@keyframes kit-descer { from { opacity: 0; transform: translateY(-120%) } to { opacity: 1; transform: none } }
.entrar-kit { animation: kit-entrar .28s cubic-bezier(.2,.7,.2,1) both }
.pontinho-kit { animation: kit-pontinho 1.1s ease-in-out infinite }
.descer-kit { animation: kit-descer .42s cubic-bezier(.2,.8,.2,1) both }
.sem-barra-kit { scrollbar-width: none } .sem-barra-kit::-webkit-scrollbar { display: none }
@media (prefers-reduced-motion: reduce) { .entrar-kit, .pontinho-kit, .descer-kit { animation: none !important } }
`}</style>
  )
}

// ── Ícones (SVG, traço de app) ───────────────────────────────────────────────

type P = { className?: string; size?: number }
const s = (size = 24) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const })

export const IconeSinal = () => (
  <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
)
export const IconeWifi = () => (
  <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor"><path d="M7.5 2.2c2.2 0 4.2.8 5.7 2.2l1.1-1.1A9.6 9.6 0 0 0 7.5.6 9.6 9.6 0 0 0 .7 3.3l1.1 1.1A8 8 0 0 1 7.5 2.2Zm0 3.2c1.3 0 2.5.5 3.4 1.3l1.1-1.1a6.5 6.5 0 0 0-9 0l1.1 1.1c.9-.8 2.1-1.3 3.4-1.3Zm0 3.2c-.5 0-1 .2-1.3.5l1.3 1.4 1.3-1.4c-.3-.3-.8-.5-1.3-.5Z" /></svg>
)
export const IconeBateria = () => (
  <svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor" /><path d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4Z" fill="currentColor" opacity=".5" /></svg>
)
export const IconeVoltar = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M15 18l-6-6 6-6" /></svg>)
export const IconeFechar = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M18 6 6 18M6 6l12 12" /></svg>)
export const IconeTelefone = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" /></svg>)
export const IconeTelefoneCheio = ({ className, size }: P) => (<svg {...s(size)} className={className} fill="currentColor" stroke="none"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8Z" /></svg>)
export const IconeVideo = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="m16 13 5.2 3.1a.5.5 0 0 0 .8-.4V8.3a.5.5 0 0 0-.8-.4L16 11" /><rect x="2" y="6" width="14" height="12" rx="2" /></svg>)
export const IconeMicrofone = ({ className, size }: P) => (<svg {...s(size)} className={className}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4" /></svg>)
export const IconeMudo = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M2 2l20 20M18.9 13A7 7 0 0 0 19 12v-2M5 10v2a7 7 0 0 0 12 5M15 9.3V5a3 3 0 0 0-5.7-1.3M9 9v3a3 3 0 0 0 5.1 2.1M12 19v3" /></svg>)
export const IconeAltoFalante = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M11 5 6 9H2v6h4l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>)
export const IconeTeclado = ({ className, size }: P) => (<svg {...s(size)} className={className} fill="currentColor" stroke="none">{[5, 12, 19].flatMap((y) => [5, 12, 19].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="2" />))}</svg>)
export const IconeContatos = ({ className, size }: P) => (<svg {...s(size)} className={className}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>)
export const IconeMais = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M12 5v14M5 12h14" /></svg>)
export const IconeCamera = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" /><circle cx="12" cy="13" r="3.5" /></svg>)
export const IconeLanterna = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M8 2h8v4l-2 4v12h-4V10L8 6Z" /><path d="M12 14v2" /></svg>)
export const IconeEmoji = ({ className, size }: P) => (<svg {...s(size)} className={className}><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01M15 9h.01" strokeWidth="3" /></svg>)
export const IconeAviao = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" /></svg>)
export const IconePlay = ({ className, size }: P) => (<svg {...s(size)} className={className} fill="currentColor" stroke="none"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" /></svg>)
export const IconePausa = ({ className, size }: P) => (<svg {...s(size)} className={className} fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16" rx="1.2" /><rect x="14" y="4" width="4" height="16" rx="1.2" /></svg>)
export const IconeCoracao = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" /></svg>)
export const IconeInfo = ({ className, size }: P) => (<svg {...s(size)} className={className}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>)
export const IconeImagem = ({ className, size }: P) => (<svg {...s(size)} className={className}><rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="9" cy="9" r="2" /><path d="m21 15-4-4-9 9" /></svg>)
export const IconePontosH = ({ className, size }: P) => (<svg {...s(size)} className={className} fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>)
export const IconeCheck = ({ className, size }: P) => (<svg {...s(size)} className={className}><path d="M20 6 9 17l-5-5" /></svg>)

/** O ícone do app Mensagens (iOS), quadrado arredondado, para as notificações. */
export function IconeMensagens({ size = 20 }: { size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center text-white" style={{ width: size, height: size, borderRadius: size * 0.24, background: "linear-gradient(#5ef777, #28c840)" }}>
      <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.5 1.4 4.7 3.6 6.2-.2 1.4-.9 2.7-2 3.6 2 0 3.8-.7 5.1-1.8 1 .3 2.1.4 3.3.4 5.5 0 10-3.6 10-8S17.5 3 12 3Z" /></svg>
    </span>
  )
}

/** O ícone do Instagram, para a notificação. */
export function IconeInstagram({ size = 20 }: { size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center text-white" style={{ width: size, height: size, borderRadius: size * 0.24, background: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)" }}>
      <svg width={size * 0.65} height={size * 0.65} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
        <rect x="3" y="3" width="18" height="18" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    </span>
  )
}
