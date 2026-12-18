"use client"

// /salespage é uma página pronta (export estático): o "?booked=1" que a LeadFlow manda no
// redirecionamento é lido no navegador. No HTML pronto e na hidratação vale a página de vendas;
// se a URL diz que ela agendou, troca para a tela de agendado logo depois (o script do page.tsx
// esconde a página de vendas até lá, para não piscar).

import { useSyncExternalStore } from "react"
import { Agendado } from "./Agendado"
import { Vendas } from "./Vendas"

const nada = () => () => {}
const daUrl = () => location.search
const doServidor = () => ""

function texto(sp: URLSearchParams, k: string) {
  return sp.get(k)?.slice(0, 80) || undefined
}

export function PaginaDeVendas() {
  const sp = new URLSearchParams(useSyncExternalStore(nada, daUrl, doServidor))
  if (sp.get("booked") === "1") {
    // A LeadFlow pode mandar a data e a hora no redirecionamento; sem elas, "As in your confirmation".
    const quando = [texto(sp, "date"), texto(sp, "time")].filter(Boolean).join(" · ")
    return <Agendado quando={quando || undefined} />
  }
  return (
    <div className="so-vendas">
      <Vendas />
    </div>
  )
}
