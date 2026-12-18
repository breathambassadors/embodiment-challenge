"use client"

// O círculo de respirar: segurar = inspirar (cresce), soltar = expirar (encolhe e solta
// uma onda teal pelas estrelas). Um toque simples também vale. Usado em /breathe e no presente.

import { useCallback, useRef, useState, type ReactNode } from "react"

export function CirculoDeRespirar({
  aoSoltar,
  aoSegurar,
  rotulo,
  tamanho = 168,
  desativado = false,
  children,
}: {
  aoSoltar?: (segundos: number) => void
  aoSegurar?: () => void
  rotulo: string
  tamanho?: number
  desativado?: boolean
  children?: ReactNode
}) {
  const [segurando, setSegurando] = useState(false)
  const [ondas, setOndas] = useState<number[]>([])
  const inicio = useRef(0)
  const contador = useRef(0)

  const segurar = useCallback(() => {
    if (desativado) return
    inicio.current = performance.now()
    setSegurando(true)
    aoSegurar?.()
  }, [desativado, aoSegurar])

  const soltar = useCallback(() => {
    if (desativado || !segurando) return
    setSegurando(false)
    contador.current += 1
    const id = contador.current
    setOndas((o) => [...o.slice(-3), id])
    setTimeout(() => setOndas((o) => o.filter((x) => x !== id)), 2500)
    aoSoltar?.((performance.now() - inicio.current) / 1000)
  }, [desativado, segurando, aoSoltar])

  return (
    <div className="relative flex items-center justify-center" style={{ width: tamanho * 1.9, height: tamanho * 1.9 }}>
      {ondas.map((id, i) => (
        <span
          key={id}
          aria-hidden
          className="onda-anim pointer-events-none absolute left-1/2 top-1/2 rounded-full border-2 border-teal-claro"
          style={{ width: tamanho * 3.4, height: tamanho * 3.4, opacity: 0.5 + i * 0.1 }}
        />
      ))}
      <button
        type="button"
        aria-label={rotulo}
        disabled={desativado}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId)
          segurar()
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault()
            segurar()
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") soltar()
        }}
        onContextMenu={(e) => e.preventDefault()}
        className="relative touch-none select-none rounded-full"
        style={{ width: tamanho, height: tamanho, WebkitTouchCallout: "none" }}
      >
        <span
          aria-hidden
          className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgb(67_214_184/0.35),rgb(0_171_142/0.08)_70%,transparent)] transition-transform ease-[cubic-bezier(0.3,0.1,0.3,1)]"
          style={{ transform: `scale(${segurando ? 1.55 : 1})`, transitionDuration: segurando ? "4000ms" : "1600ms" }}
        />
        <span
          aria-hidden
          className="absolute inset-[14%] rounded-full border border-teal-claro/70 bg-noite-2/70 transition-transform ease-[cubic-bezier(0.3,0.1,0.3,1)]"
          style={{ transform: `scale(${segurando ? 1.3 : 1})`, transitionDuration: segurando ? "4000ms" : "1600ms" }}
        />
        <span className="relative z-10 flex h-full w-full items-center justify-center px-6 text-center text-[14px] font-medium leading-tight text-white/90">
          {children ?? (segurando ? "breathe in…" : "hold")}
        </span>
      </button>
    </div>
  )
}
