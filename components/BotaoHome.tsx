"use client"

// O botão da home: o toque que leva a /tonight também libera o som das notificações (som-liberado.ts),
// para o celular "tocar" a cada mensagem que chega lá, inclusive no iPhone (regras 8 e 11).

import { useEffect, type ReactNode } from "react"
import BotaoDeEntrada from "./BotaoDeEntrada"
import { liberarSom, prepararSom } from "./som-liberado"
import { SOM_NOTIFICACAO } from "@/lib/arquivos"

export const SOM_AVISO = "aviso"

export function BotaoHome({ className, children }: { className?: string; children: ReactNode }) {
  useEffect(() => {
    prepararSom(SOM_AVISO, SOM_NOTIFICACAO)
  }, [])
  return (
    <BotaoDeEntrada destino="/tonight" aoTocar={() => liberarSom(SOM_AVISO, SOM_NOTIFICACAO)} className={className}>
      {children}
    </BotaoDeEntrada>
  )
}
