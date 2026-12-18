import type { Metadata } from "next"
import { PaginaDeVendas } from "@/components/vendas/PaginaDeVendas"

export const metadata: Metadata = {
  title: "Your Discovery Consultation · Breath Ambassadors, Lake Orion",
}

// Quem chega da LeadFlow com ?booked=1: esconde a página de vendas antes da 1ª pintura,
// até o navegador trocar para a tela de agendado (PaginaDeVendas).
const ESCONDER = `if(/[?&]booked=1(&|$)/.test(location.search))document.documentElement.classList.add("agendado")`

export default function SalesPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: ESCONDER }} />
      <PaginaDeVendas />
    </>
  )
}
