"use client"

// O botão da home: o toque que leva a /echo também libera o vídeo da Echo (video-liberado.ts),
// para ele tocar com som lá, inclusive no iPhone.

import { useEffect, type ReactNode } from "react"
import BotaoDeEntrada from "./BotaoDeEntrada"
import { liberarVideo, prepararVideo } from "./video-liberado"
import { arquivo } from "@/lib/arquivos"

export const VIDEO_ECHO = "echo-v1"
const LINK = arquivo(2).link

export function BotaoHome({ className, children }: { className?: string; children: ReactNode }) {
  useEffect(() => {
    if (LINK) prepararVideo(VIDEO_ECHO, LINK)
  }, [])
  return (
    <BotaoDeEntrada destino="/echo" aoTocar={() => liberarVideo(VIDEO_ECHO)} className={className}>
      {children}
    </BotaoDeEntrada>
  )
}
