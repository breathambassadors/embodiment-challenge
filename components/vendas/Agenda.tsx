"use client"

// O calendário da LeadFlow, embutido. Ela agenda sem sair do funil.
// Depois de agendar, a LeadFlow redireciona para /salespage?booked=1 (configurar no calendário).

import Script from "next/script"
import { useEffect, useState } from "react"

const WIDGET = "https://link.yesleadflow.com/widget/booking/NbVdsyyNiyq7telzVuEq"

export function Agenda() {
  const [carregou, setCarregou] = useState(false)
  const [demorou, setDemorou] = useState(false)

  useEffect(() => {
    if (carregou) return
    const t = setTimeout(() => setDemorou(true), 9000)
    return () => clearTimeout(t)
  }, [carregou])

  return (
    <div className="relative w-full overflow-hidden rounded-[22px] bg-white ring-1 ring-white/10">
      <iframe
        src={WIDGET}
        id="NbVdsyyNiyq7telzVuEq_ba"
        title="Pick your Discovery Consultation time"
        scrolling="no"
        onLoad={() => setCarregou(true)}
        className="block h-[900px] w-full border-0"
        style={{ overflow: "hidden" }}
      />
      {!carregou && demorou && (
        <div className="absolute inset-x-0 top-0 flex items-center justify-center bg-noite-2/95 px-6 py-10 text-center text-[16px] text-texto" role="status">
          The calendar is taking a moment. Please wait a few seconds, or refresh this page.
        </div>
      )}
      <Script src="https://link.yesleadflow.com/js/form_embed.js" strategy="lazyOnload" />
    </div>
  )
}
