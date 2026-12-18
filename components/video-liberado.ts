"use client"

/**
 * O vídeo da etapa seguinte, liberado no toque desta (som-e-video.md, regra 8, para <video>).
 *
 * O Safari libera o som POR ELEMENTO: o vídeo da Echo em /echo só toca com som se o MESMO
 * elemento tiver dado play() dentro de um toque. Então:
 *   1. Na home, no carregamento:      prepararVideo("echo-v1", url)
 *   2. No toque do botão (síncrono):  liberarVideo("echo-v1")   → toca mudo e pausa na hora
 *   3. router.push para /echo (nunca recarregar)
 *   4. Em /echo, o player pega esse elemento (pegarVideo) e o põe na tela (assumirVideo antes do play)
 *
 * O elemento fica preso ao document.body, escondido, enquanto não está na tela (regra 11).
 */

type Registro = { v: HTMLVideoElement; carimbando: boolean; assumido: boolean }
const videos = new Map<string, Registro>()

function esconder(v: HTMLVideoElement) {
  v.className = ""
  v.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-10px;top:-10px;"
  document.body.appendChild(v)
}

/** Cria o elemento escondido. Sem pré-carga pesada: a home carrega o que aparece primeiro (regra 15). */
export function prepararVideo(nome: string, src: string): void {
  if (typeof document === "undefined" || videos.has(nome)) return
  const v = document.createElement("video")
  v.src = src
  v.preload = "metadata"
  v.playsInline = true
  v.setAttribute("playsinline", "")
  esconder(v)
  videos.set(nome, { v, carimbando: false, assumido: false })
}

/** Na parte síncrona do toque: toca mudo e pausa. Se o player já assumiu o vídeo, não pausa. */
export function liberarVideo(nome: string): void {
  const r = videos.get(nome)
  if (!r) return
  const { v } = r
  r.carimbando = true
  r.assumido = false
  v.muted = true
  v.preload = "auto"
  const voltar = () => {
    r.carimbando = false
    if (r.assumido) return // o player já está tocando com som: não mexe
    v.pause()
    v.currentTime = 0
    v.muted = false
  }
  try {
    const p = v.play()
    if (p) p.then(voltar, voltar)
    else voltar()
  } catch {
    voltar()
  }
}

/** Existe um elemento liberado com esse arquivo? (Só depois de uma navegação do app vinda da home.) */
export function temVideo(nome: string, src: string): boolean {
  const r = videos.get(nome)
  return !!r && r.v.src === new URL(src, location.href).href
}

/** Põe o elemento liberado dentro da caixa do player e o devolve. */
export function mostrarVideo(nome: string, caixa: HTMLElement, classe: string): HTMLVideoElement | null {
  const r = videos.get(nome)
  if (!r) return null
  r.v.style.cssText = ""
  r.v.className = classe
  r.v.preload = "auto"
  caixa.appendChild(r.v)
  return r.v
}

/** O player vai dar play(): o carimbo que ainda estiver em curso não pode pausar o vídeo. */
export function assumirVideo(nome: string): void {
  const r = videos.get(nome)
  if (r) r.assumido = true
}

/** Devolve o elemento ao esconderijo quando o player sai da tela. */
export function devolverVideo(nome: string): void {
  const r = videos.get(nome)
  if (!r) return
  r.v.pause()
  r.assumido = false
  esconder(r.v)
}
