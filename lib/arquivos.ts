// Os arquivos de produção do funil, na ordem em que aparecem (a mesma do PRODUCAO.md).
// Os números ficam estáveis: a Amy já conhece os FILES 6, 8, 9 e 11. Os 12 a 15 são os novos dela
// (2026-12-18, sem a Echo). Os arquivos da Echo (1, 2, 3, 4, 5, 7 e 10) saíram do funil.
// Sem link, o lugar dele mostra "FILE N · PENDING PRODUCTION".

export type Arquivo = {
  numero: number
  tipo: "imagem" | "video" | "audio" | "foto"
  rota: string
  nome: string
  link?: string
}

export const ARQUIVOS: Arquivo[] = [
  { numero: 12, tipo: "audio", rota: "/pause", nome: "A0 · Amy's 30-second breath" },
  { numero: 13, tipo: "audio", rota: "/messages", nome: "Amy's voice note 1 · What an echo is" },
  { numero: 14, tipo: "audio", rota: "/messages", nome: "Amy's voice note 2 · Why understanding couldn't stop it" },
  { numero: 15, tipo: "audio", rota: "/messages", nome: "Amy's voice note 3 · Echo Rewiring" },
  { numero: 6, tipo: "audio", rota: "/breathe", nome: "A1 · Amy's 90-second guided practice" },
  { numero: 8, tipo: "foto", rota: "/amy", nome: "Amy's headshot" },
  { numero: 9, tipo: "audio", rota: "/amy", nome: "A2 · One hour that's just about you" },
  { numero: 11, tipo: "video", rota: "/salespage?booked=1", nome: "A3 · When you walk in (Amy)" },
]

export function arquivo(numero: number): Arquivo {
  const a = ARQUIVOS.find((x) => x.numero === numero)
  if (!a) throw new Error(`Arquivo ${numero} não existe`)
  return a
}

/** A foto da Amy (ARQUIVO 8): enquanto não chega, a foto de sessão dela, recortada. */
export const FOTO_AMY = arquivo(8).link ?? "/estudio/amy.webp"

/** O aviso de notificação de /tonight (gerado para o funil, sem licença de terceiros). */
export const SOM_NOTIFICACAO = "https://cdn.renewalrealm.net/embodiment-challenge/midia/notificacao.wav"
