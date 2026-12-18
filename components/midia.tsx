"use client"

// Vídeo vertical da Echo (ou da Amy) com a legenda embaixo, fala por fala.
// Com arquivo: toca o arquivo e a legenda segue o tempo dele.
// Sem arquivo: o lugar mostra só "FILE N · PENDING PRODUCTION"; nada finge que toca.
// O que a cena precisa dizer fica fora do quadro, embaixo, legível de uma vez.

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Pendente } from "./kit/base"
import { assumirVideo, devolverVideo, mostrarVideo, temVideo } from "./video-liberado"
import { falaNoTempo, useTempo, type Fala } from "./cena"
import type { Arquivo } from "@/lib/arquivos"

export function VideoComLegenda({
  arquivo,
  falas,
  duracao,
  sozinho = false,
  legendaNoVideo = false,
  className = "",
  aoTerminar,
  liberado,
}: {
  arquivo: Arquivo
  falas: Fala[]
  duracao: number
  /** Nome do vídeo liberado no toque da etapa anterior (video-liberado.ts): o player usa aquele MESMO elemento, que o Safari deixa tocar com som. */
  liberado?: string
  /** Toca ao abrir a etapa (depois de um toque na etapa anterior). Senão, espera o toque no play. */
  sozinho?: boolean
  /** O vídeo editado já traz a legenda na imagem: a faixa embaixo do player não aparece (as falas seguem como texto enquanto o arquivo está pendente). */
  legendaNoVideo?: boolean
  className?: string
  aoTerminar?: () => void
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [el, setEl] = useState<HTMLVideoElement | null>(null)
  const [tocando, setTocando] = useState(false)
  const [semSom, setSemSom] = useState(false)
  // O elemento liberado só existe depois de uma navegação do app vinda do toque (nunca na hidratação de
  // um acesso direto, em que o registro está vazio): por isso o 1º render bate com o do servidor.
  const [externo] = useState(
    () => !!liberado && !!arquivo.link && typeof document !== "undefined" && temVideo(liberado, arquivo.link),
  )
  const caixa = useRef<HTMLDivElement>(null)

  // Põe o vídeo liberado na tela. Layout effect: roda antes do efeito que dá play.
  useLayoutEffect(() => {
    const c = caixa.current
    if (!externo || !c || !liberado) return
    const v = mostrarVideo(liberado, c, "h-full w-full object-cover")
    if (!v) return
    ref.current = v
    setEl(v)
    const aoTocar = () => setTocando(true)
    v.addEventListener("play", aoTocar)
    return () => {
      v.removeEventListener("play", aoTocar)
      ref.current = null
      devolverVideo(liberado)
    }
  }, [externo, liberado])
  const { t, acabou } = useTempo(tocando && !!arquivo.link, duracao, el)
  const fim = useRef(aoTerminar)
  useEffect(() => {
    fim.current = aoTerminar
  }, [aoTerminar])
  useEffect(() => {
    if (acabou) fim.current?.()
  }, [acabou])

  // Toca sozinho ao abrir: com som, se o navegador deixar; senão mudo, com o botão de som.
  useEffect(() => {
    const v = ref.current
    if (!sozinho || !v) return
    // Só a recusa do navegador (NotAllowedError) tira o som. Um play interrompido pela
    // saída do efeito (AbortError, ex.: o efeito roda duas vezes no React) não pode mutar o vídeo.
    let vivo = true
    if (liberado && externo) {
      assumirVideo(liberado)
      v.currentTime = 0
    }
    v.muted = false
    v.play()
      .then(() => vivo && setTocando(true))
      .catch((e: unknown) => {
        if (!vivo || (e instanceof DOMException && e.name !== "NotAllowedError")) return
        v.muted = true
        setSemSom(true)
        v.play()
          .then(() => vivo && setTocando(true))
          .catch(() => {})
      })
    return () => {
      vivo = false
      v.pause()
    }
  }, [sozinho, liberado, externo])

  // Pausa ao sair da etapa (inclusive pelo bfcache).
  useEffect(() => {
    const sair = () => ref.current?.pause()
    window.addEventListener("pagehide", sair)
    return () => window.removeEventListener("pagehide", sair)
  }, [])

  const tocar = () => {
    const v = ref.current
    if (!v) return
    // Regra 7: quem estava vendo mudo recomeça do início, com som (não perde a primeira fala).
    if (semSom) v.currentTime = 0
    v.muted = false
    setSemSom(false)
    if (v.paused) {
      v.play()
        .then(() => setTocando(true))
        .catch(() => {})
    }
  }

  if (!arquivo.link) {
    return (
      <div className="flex flex-col items-center">
        <Pendente numero={arquivo.numero} className={`aspect-[9/16] rounded-[22px] ring-1 ring-white/10 ${className}`} />
        <div className="mt-4 max-w-[24rem] space-y-1 text-center text-[16px] leading-snug text-texto/90">
          {falas.map((f) => (
            <p key={f.de}>{f.texto}</p>
          ))}
        </div>
      </div>
    )
  }

  const fala = !legendaNoVideo && (tocando || acabou) ? falaNoTempo(falas, t) : null

  return (
    <div className="flex flex-col items-center">
      <div className={`relative aspect-[9/16] overflow-hidden rounded-[22px] bg-noite-2 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/10 ${className}`}>
        {externo ? (
          <div ref={caixa} className="h-full w-full" />
        ) : (
          <video
            ref={(v) => {
              ref.current = v
              setEl(v)
            }}
            src={arquivo.link}
            playsInline
            preload="auto"
            className="h-full w-full object-cover"
            onPlay={() => setTocando(true)}
          />
        )}
        {(!tocando || semSom) && (
          <button type="button" onClick={tocar} className="absolute inset-0 flex items-center justify-center bg-black/25" aria-label={semSom ? "Turn the sound on" : "Play video"}>
            <span className="rounded-full bg-black/55 px-5 py-3 text-[15px] font-semibold text-white">{semSom ? "Tap for sound" : "▶ Play"}</span>
          </button>
        )}
      </div>
      {fala && (
        <p className="mt-3 max-w-[22rem] text-center text-[16px] font-medium leading-snug text-white" aria-live="polite">
          <span key={fala.de} className="legenda inline-block rounded-lg bg-black/40 px-2.5 py-1">
            {fala.texto}
          </span>
        </p>
      )}
    </div>
  )
}
