"use client"

// As escolhas dela ao longo do funil, guardadas no aparelho (nada sai daqui).
// /tonight → pessoas e noite, /week → echo (o cartão da semana; o nome do campo ficou), /journal → tentou,
// /pause → notou, /salespage → jogou.

import { useMemo, useSyncExternalStore } from "react"

export type Noite = "phone" | "wine" | "tv" | "chore" | "nothing"

export type Estado = {
  echo?: number
  /** Quantas notificações ela respondeu em /tonight; "todos" quando a cena seguiu sozinha, sem toque. */
  pessoas?: number | "todos"
  noite?: Noite
  tentou?: string[]
  notou?: number
  jogou?: boolean
}

const CHAVE = "ba_funil"
const EVENTO = "ba-funil"

function bruto(): string {
  try {
    return localStorage.getItem(CHAVE) ?? "{}"
  } catch {
    return "{}"
  }
}

export function lerEstado(): Estado {
  try {
    return JSON.parse(bruto()) as Estado
  } catch {
    return {}
  }
}

export function gravar(parcial: Partial<Estado>) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ ...lerEstado(), ...parcial }))
  } catch {
    /* sem localStorage: o funil segue com as versões genéricas */
  }
  window.dispatchEvent(new Event(EVENTO))
}

function assinar(cb: () => void) {
  window.addEventListener(EVENTO, cb)
  window.addEventListener("storage", cb)
  return () => {
    window.removeEventListener(EVENTO, cb)
    window.removeEventListener("storage", cb)
  }
}

/** O estado, depois da hidratação. No servidor e na 1ª pintura: null (use as versões genéricas). */
export function useEstado(): Estado | null {
  const txt = useSyncExternalStore(assinar, bruto, () => null)
  return useMemo(() => {
    if (txt === null) return null
    try {
      return JSON.parse(txt) as Estado
    } catch {
      return {}
    }
  }, [txt])
}
