"use client"

// /echo saiu do funil em 2026-12-18 (sem a personagem-guia). Quem tiver o link antigo segue para /tonight.

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { comParametros } from "@/components/parametros"
import { Ceu } from "@/components/cena"

export default function EchoAntigo() {
  const router = useRouter()
  useEffect(() => {
    router.replace(comParametros("/tonight"))
  }, [router])
  return (
    <main className="relative min-h-dvh bg-noite">
      <Ceu qtd={60} semente={11} />
    </main>
  )
}
