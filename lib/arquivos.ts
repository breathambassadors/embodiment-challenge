// Os arquivos de produção do funil, na ordem em que aparecem (a mesma do PRODUCAO.md).
// Quando um arquivo ficar pronto, cole o link em `link` (ex.: "/midia/v1-echo.mp4").
// Sem link, o lugar dele mostra "FILE N · PENDING PRODUCTION".

export type Arquivo = {
  numero: number
  tipo: "imagem" | "video" | "audio" | "foto"
  rota: string
  nome: string
  link?: string
}

export const ARQUIVOS: Arquivo[] = [
  { numero: 1, tipo: "imagem", rota: "/", nome: "Echo's portrait (home)", link: "https://cdn.renewalrealm.net/embodiment-challenge/arquivo-1.jpg" },
  { numero: 2, tipo: "video", rota: "/echo", nome: "V1 · Hi, I'm Echo", link: "https://cdn.renewalrealm.net/embodiment-challenge/arquivo-2.mp4" },
  { numero: 3, tipo: "audio", rota: "/messages", nome: "Voice note 1 · Why they named me Echo", link: "https://cdn.renewalrealm.net/embodiment-challenge/arquivo-3.wav?v=2" },
  { numero: 4, tipo: "audio", rota: "/messages", nome: "Voice note 2 · Why understanding couldn't stop it", link: "https://cdn.renewalrealm.net/embodiment-challenge/arquivo-4.wav" },
  { numero: 5, tipo: "audio", rota: "/messages", nome: "Voice note 3 · Echo Rewiring", link: "https://cdn.renewalrealm.net/embodiment-challenge/arquivo-5.wav?v=2" },
  { numero: 6, tipo: "audio", rota: "/breathe", nome: "A1 · Amy's 90-second guided practice" },
  { numero: 7, tipo: "video", rota: "/inside", nome: "V2 · Come in", link: "https://cdn.renewalrealm.net/embodiment-challenge/arquivo-7.mp4" },
  { numero: 8, tipo: "foto", rota: "/amy", nome: "Amy's headshot" },
  { numero: 9, tipo: "audio", rota: "/amy", nome: "A2 · One hour that's just about you" },
  { numero: 10, tipo: "video", rota: "/salespage?booked=1", nome: "V3 · Keep this little promise", link: "https://cdn.renewalrealm.net/embodiment-challenge/arquivo-10.mp4" },
  { numero: 11, tipo: "video", rota: "/salespage?booked=1", nome: "A3 · When you walk in (Amy)" },
]

export function arquivo(numero: number): Arquivo {
  const a = ARQUIVOS.find((x) => x.numero === numero)
  if (!a) throw new Error(`Arquivo ${numero} não existe`)
  return a
}

/** O retrato da Echo (ARQUIVO 1): a home e todos os avatares redondos dela usam o mesmo arquivo. */
export const RETRATO_ECHO = arquivo(1).link ?? "/echo/echo-perto.webp"
