import { NextResponse } from "next/server"

export const runtime = "edge"
const CACHE = "public, s-maxage=10, stale-while-revalidate=50"

type InfoJson = {
  vars?: Record<string, string>
  sv_maxClients?: number | string
}
type PlayerJson = Array<{ id: string | number; name: string }>

async function timedFetch(url: string, opts: RequestInit = {}, timeoutMs = 3000) {
  const ctrl = new AbortController()
  const id = setTimeout(() => ctrl.abort(), timeoutMs)
  const t0 = Date.now()
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal, cache: "no-store" })
    const ping = Date.now() - t0
    return { res, ping }
  } finally {
    clearTimeout(id)
  }
}

export async function GET() {
  const host = process.env.SERVER_HOST
  const port = process.env.SERVER_PORT
  if (!host || !port) {
    return NextResponse.json(
      { online: false, players: 0, maxPlayers: 0, ping: null, updatedAt: new Date().toISOString(), error: "SERVER_HOST/PORT manquants" },
      { status: 500, headers: { "Cache-Control": CACHE } }
    )
  }

  const base = `http://${host}:${port}`
  try {
    // Mesure un ping au /info.json
    const { res: infoRes, ping } = await timedFetch(`${base}/info.json`)
    if (!infoRes.ok) throw new Error(`info.json ${infoRes.status}`)

    const info: InfoJson = await infoRes.json().catch(() => ({}))
    const maxPlayersRaw = (info.sv_maxClients as number | string | undefined) ?? info?.vars?.sv_maxClients
    const maxPlayers = typeof maxPlayersRaw === "string" ? parseInt(maxPlayersRaw, 10) : (maxPlayersRaw ?? 0)

    // Récupère la liste des joueurs
    const playersRes = await fetch(`${base}/players.json`, { cache: "no-store" })
    const playersJson: PlayerJson = playersRes.ok ? await playersRes.json().catch(() => []) : []
    const playersCount = Array.isArray(playersJson) ? playersJson.length : 0

    const payload = {
      online: true,
      players: playersCount,
      maxPlayers: Number.isFinite(maxPlayers) ? maxPlayers : 128,
      ping,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json(payload, { headers: { "Cache-Control": CACHE } })
  } catch (e) {
    // Fallback offline
    return NextResponse.json(
      { online: false, players: 0, maxPlayers: 0, ping: null, updatedAt: new Date().toISOString() },
      { headers: { "Cache-Control": CACHE } }
    )
  }
}
