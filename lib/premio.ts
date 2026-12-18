// O presente da /salespage: um só, garantido (3 ingressos para a próxima Bit of Bliss Relaxation Session).
// O Worker (worker/index.ts) responde /api/jogada com isto; a página só registra que ela já revelou.

export const COOKIE_JOGADA = "ba_jogada"
export const PREMIO = { id: "bit-of-bliss-x3", ingressos: 3, valorCada: 129, total: 387 } as const
