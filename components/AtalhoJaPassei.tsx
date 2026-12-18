"use client"

/**
 * O atalho discreto da home para quem já passou pela experiência
 * (volta pelo remarketing e não precisa refazer o funil inteiro).
 *
 * Leva à /salespage com os parâmetros do anúncio. Precisa de ./parametros.ts na mesma pasta.
 *
 * Uso na home, abaixo do botão principal:
 *   <AtalhoJaPassei className="text-xs underline opacity-60">texto do copy.md</AtalhoJaPassei>
 */

import Link from "next/link"
import type { ReactNode } from "react"
import { useComParametros } from "./parametros"

export default function AtalhoJaPassei({ className, children }: { className?: string; children: ReactNode }) {
  const href = useComParametros("/salespage")
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}
