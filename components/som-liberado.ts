"use client"

/**
 * Som que precisa tocar numa etapa ANTES de a pessoa tocar nela
 * (ex.: o som da 1ª mensagem que chega assim que a conversa abre).
 *
 * Uso:
 *   1. No carregamento da etapa que tem o toque:   prepararSom("msg", "/midia/msg.mp3")
 *   2. Na parte síncrona do toque (onClick):       liberarSom("msg", "/midia/msg.mp3")
 *   3. Navegue com router.push ou <Link>. Nunca recarregue a página.
 *   4. Na etapa seguinte:                           tocarSom("msg")
 *
 * Por que assim (ver som-e-video.md, regras 8 e 11):
 * - o Safari libera o som POR ELEMENTO: o elemento carimbado no toque é o mesmo que toca depois;
 * - o elemento fica preso ao document.body: um `new Audio()` solto morre na troca de página no iPhone.
 */

const elementos = new Map<string, HTMLAudioElement>()
const carimbando = new Set<string>()
const tocarAoCarimbar = new Set<string>()

function elemento(nome: string, src?: string): HTMLAudioElement | null {
  if (typeof document === "undefined") return null
  let a = elementos.get(nome)
  if (!a && src) {
    a = document.createElement("audio")
    a.src = src
    a.preload = "auto"
    a.style.display = "none"
    document.body.appendChild(a)
    elementos.set(nome, a)
  }
  return a ?? null
}

/** Cria e pré-carrega o som. Chame no carregamento da etapa, antes do toque. */
export function prepararSom(nome: string, src: string): void {
  const a = elemento(nome, src)
  if (a && a.readyState === 0) a.load()
}

/** Carimba o elemento como liberado: toca mudo e pausa. Só funciona na parte síncrona de um toque. */
export function liberarSom(nome: string, src: string): void {
  const a = elemento(nome, src)
  if (!a) return
  carimbando.add(nome)
  a.muted = true
  const voltar = () => {
    carimbando.delete(nome)
    a.pause()
    a.currentTime = 0
    a.muted = false
    if (tocarAoCarimbar.delete(nome)) tocarSom(nome)
  }
  try {
    const p = a.play()
    if (p) p.then(voltar, voltar)
    else voltar()
  } catch {
    voltar()
  }
}

/** Toca o som. Se o navegador recusar (ninguém tocou na tela ainda), fica mudo sem travar a etapa. */
export function tocarSom(nome: string): void {
  const a = elemento(nome)
  if (!a) return
  if (carimbando.has(nome)) {
    tocarAoCarimbar.add(nome)
    return
  }
  a.muted = false
  a.currentTime = 0
  a.play().catch(() => {})
}
