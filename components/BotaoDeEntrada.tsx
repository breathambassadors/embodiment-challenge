"use client"

/**
 * O botão da home (`/`): o primeiro toque do funil.
 *
 * Com `video`: o toque abre o vídeo de entrada em tela cheia, com som, e ao terminar
 * leva à próxima etapa. Sem `video`: o toque só leva à próxima etapa.
 *
 * Segue som-e-video.md: play() síncrono no toque (1), vídeo sempre no DOM (2),
 * mudo → play → desmuta (3), pré-carga por <link> (4), sem crossOrigin (5),
 * playsInline (6), navegação do app com prefetch da URL exata (9), bfcache (14).
 *
 * Precisa de ./parametros.ts na mesma pasta (copie os dois para components/).
 */

import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { useComParametros } from "./parametros"

type Props = {
  /** Rota da próxima etapa (ex.: "/llamada"). */
  destino: string
  /** Vídeo de entrada, opcional: MP4 H.264 com +faststart. */
  video?: string
  /**
   * Roda na parte síncrona do toque. Use só para carimbar sons da etapa seguinte
   * (liberarSom). Nunca para tocar um som junto com o vídeo: um som por vez (regra 10).
   */
  aoTocar?: () => void
  className?: string
  children: ReactNode
}

export default function BotaoDeEntrada({ destino, video, aoTocar, className, children }: Props) {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const foiRef = useRef(false)
  const tocouRef = useRef(false)
  const aquecidoRef = useRef(false)
  const limiteRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [mostrando, setMostrando] = useState(false)
  // A URL EXATA que o push vai usar, com os parâmetros do anúncio. Não muda depois de montar.
  const href = useComParametros(destino)

  // Prefetch dessa mesma URL: se for outra, a navegação busca ao vivo e pode virar recarga.
  useEffect(() => {
    router.prefetch(href)
  }, [href, router])

  // Reset ao voltar pelo navegador (bfcache): a página volta sem rodar os efeitos de novo.
  useEffect(() => {
    const aoVoltar = (e: PageTransitionEvent) => {
      if (!e.persisted) return
      foiRef.current = false
      tocouRef.current = false
      if (limiteRef.current) clearTimeout(limiteRef.current)
      limiteRef.current = null
      setMostrando(false)
      const v = videoRef.current
      if (v) {
        v.pause()
        v.currentTime = 0
        v.muted = true
      }
    }
    window.addEventListener("pageshow", aoVoltar)
    return () => window.removeEventListener("pageshow", aoVoltar)
  }, [])

  // O celular ignora preload="auto" no <video>, mas respeita <link rel="preload">.
  // Prioridade baixa: o que aparece na tela carrega primeiro.
  const aquecer = useCallback(() => {
    if (!video || aquecidoRef.current) return
    aquecidoRef.current = true
    const link = document.createElement("link")
    link.rel = "preload"
    link.as = "video"
    link.href = video
    link.setAttribute("fetchpriority", "low")
    document.head.appendChild(link)
    const v = videoRef.current
    if (v && v.preload !== "auto") {
      v.preload = "auto"
      try {
        v.load()
      } catch {
        /* src inválido cai no onError */
      }
    }
  }, [video])

  useEffect(() => {
    if (!video) return
    const t = setTimeout(aquecer, 1200)
    return () => clearTimeout(t)
  }, [video, aquecer])

  // Lê refs (e o href, que não muda depois de montar): o timer de segurança,
  // agendado no toque, não pode depender de estado que muda.
  const seguir = () => {
    if (foiRef.current) return
    foiRef.current = true
    if (limiteRef.current) clearTimeout(limiteRef.current)
    limiteRef.current = null
    router.push(href)
  }

  // Erro no vídeo só avança depois do toque. Antes dele (falha no pré-carregamento),
  // avançar pularia a home sozinho, sem o toque que libera o som.
  const aoErroDoVideo = () => {
    if (tocouRef.current) seguir()
  }

  const aoClicar = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    tocouRef.current = true
    aoTocar?.()

    const v = videoRef.current
    if (!video || !v) {
      seguir()
      return
    }

    setMostrando(true)

    // SÍNCRONO no toque: nada de await ou setTimeout antes do play().
    v.muted = true
    const p = v.play()
    if (p) {
      p.then(() => {
        setTimeout(() => {
          if (videoRef.current) videoRef.current.muted = false
        }, 50)
      }).catch(seguir) // o navegador recusou: o funil segue, nunca tela preta
    }

    // Rede de segurança: se o vídeo travar e nunca terminar, segue mesmo assim.
    const duracao = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 60
    limiteRef.current = setTimeout(seguir, (duracao + 8) * 1000)
  }

  return (
    <>
      <a
        href={href}
        onClick={aoClicar}
        onPointerDown={aquecer}
        onTouchStart={aquecer}
        onMouseEnter={aquecer}
        className={className}
      >
        {children}
      </a>

      {video && (
        <div
          aria-hidden={!mostrando}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: mostrando ? 9999 : -1,
            background: "black",
            opacity: mostrando ? 1 : 0,
            pointerEvents: mostrando ? "auto" : "none",
            transition: "opacity 300ms ease-in",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {/* Sempre no DOM: o mesmo elemento do pré-carregamento até o play(). Sem crossOrigin. */}
          <video
            ref={videoRef}
            src={video}
            preload="none"
            playsInline
            onEnded={seguir}
            onError={aoErroDoVideo}
            style={{ height: "100%", width: "auto", maxWidth: "none", objectFit: "cover" }}
          />
        </div>
      )}
    </>
  )
}
