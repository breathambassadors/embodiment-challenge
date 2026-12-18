"use client"

/**
 * Os parâmetros do anúncio (utm, fbclid...) do começo ao fim do funil.
 *
 * Sem eles no link de pagamento (Hotmart ou outra plataforma), a venda não é atribuída ao anúncio que a trouxe.
 *
 * Uso:
 *   - no href de um link (componente):   const href = useComParametros(linkDePagamento)
 *                                        <a href={href}>...</a>
 *   - numa navegação (evento, timer):    router.push(comParametros("/quiz"))
 *
 * Os parâmetros são guardados na 1ª página e voltam mesmo que uma etapa os perca da URL.
 */

import { useSyncExternalStore } from "react"

const CHAVES = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
  "ttclid",
  "src",
  "sck",
]
const GUARDA = "funil_parametros"

function guardados(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(GUARDA) || "{}")
  } catch {
    return {}
  }
}

/** Junta os parâmetros da URL atual aos já guardados e devolve todos. */
export function lerParametros(): Record<string, string> {
  if (typeof window === "undefined") return {}
  const todos = guardados()
  const atuais = new URLSearchParams(window.location.search)
  for (const chave of CHAVES) {
    const valor = atuais.get(chave)
    if (valor) todos[chave] = valor
  }
  try {
    sessionStorage.setItem(GUARDA, JSON.stringify(todos))
  } catch {
    /* navegador sem sessionStorage: segue só com os da URL */
  }
  return todos
}

/** A URL (rota do funil ou link de pagamento) com os parâmetros do anúncio. Não sobrescreve os que ela já tem. */
export function comParametros(url: string): string {
  const todos = lerParametros()
  const [semAncora, ancora] = url.split("#")
  const [caminho, busca = ""] = semAncora.split("?")
  const q = new URLSearchParams(busca)
  for (const [chave, valor] of Object.entries(todos)) {
    if (!q.has(chave)) q.set(chave, valor)
  }
  const s = q.toString()
  return caminho + (s ? `?${s}` : "") + (ancora !== undefined ? `#${ancora}` : "")
}

const semAssinatura = () => () => {}

/**
 * A URL com os parâmetros, para o href de um link. No servidor e na 1ª pintura sai a URL pura;
 * no navegador, já com os parâmetros (sem setState em efeito, como o React 19 pede).
 */
export function useComParametros(url: string): string {
  return useSyncExternalStore(semAssinatura, () => comParametros(url), () => url)
}
