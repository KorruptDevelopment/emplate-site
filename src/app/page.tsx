import { headers } from "next/headers"
import HomeClient from "./HomeClient"

async function getInitialStatus() {
  const h = await headers()
  const host = h.get("x-forwarded-host") ?? h.get("host")
  const proto = h.get("x-forwarded-proto") ?? "https"
  const url = `${proto}://${host}/api/status`

  try {
    const res = await fetch(url, { next: { revalidate: 10 } })
    if (!res.ok) throw new Error(String(res.status))
    return await res.json()
  } catch {
    // Fallback propre si l’API est down
    return { online: false, players: 0, maxPlayers: 128, ping: null, updatedAt: new Date().toISOString() }
  }
}

export default async function Page() {
  const initialStatus = await getInitialStatus()
  return <HomeClient initialStatus={initialStatus} />
}
