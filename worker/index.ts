// O Worker do funil: serve as páginas prontas (out/) e responde o registro do presente (/api/jogada),
// com o mesmo contrato da antiga rota do Next (app/api/jogada/route.ts).

import { COOKIE_JOGADA, PREMIO } from "../lib/premio"

type Env = { ASSETS: { fetch: (req: Request) => Promise<Response> } }

function jaJogou(req: Request): boolean {
  const c = req.headers.get("cookie") ?? ""
  return c.split(/;\s*/).some((p) => p === `${COOKIE_JOGADA}=1`)
}

async function jogada(req: Request): Promise<Response> {
  const ja = jaJogou(req)
  if (req.method === "GET") return Response.json({ jogou: ja, premio: PREMIO })
  if (req.method !== "POST") return new Response(null, { status: 405, headers: { allow: "GET, POST" } })
  const resp = Response.json({ jogou: true, ja, premio: PREMIO })
  resp.headers.append("set-cookie", `${COOKIE_JOGADA}=1; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax; HttpOnly; Secure`)
  return resp
}

/** "/x/__next.x.__PAGE__.txt" → "/x/__next.x/__PAGE__.txt" (o arquivo que o export gravou). */
function caminhoDoSegmento(pathname: string): string | null {
  const m = pathname.match(/^(.*\/)__next\.([^/]+)\.txt$/)
  if (!m) return null
  const partes = m[2]!.split(".")
  if (partes.length < 2) return null
  return `${m[1]}__next.${partes[0]}/${partes.slice(1).join("/")}.txt`
}

const worker = {
  async fetch(req: Request, env: Env) {
    const url = new URL(req.url)
    if (url.pathname === "/api/jogada") return jogada(req)
    const resp = await env.ASSETS.fetch(req)
    if (resp.status !== 404) return resp
    const certo = caminhoDoSegmento(url.pathname)
    if (!certo) return resp
    url.pathname = certo
    return env.ASSETS.fetch(new Request(url.toString(), req))
  },
}

export default worker
