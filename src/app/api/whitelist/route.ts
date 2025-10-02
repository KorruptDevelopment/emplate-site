import { NextResponse } from "next/server"

const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL
const MENTION_ROLE_ID = process.env.DISCORD_MENTION_ROLE_ID // optionnel

function trunc(s: string | undefined, n = 1024) {
  if (!s) return "—"
  return s.length > n ? s.slice(0, n - 1) + "…" : s
}

export async function POST(req: Request) {
  if (!WEBHOOK_URL) {
    return NextResponse.json({ ok: false, error: "Missing DISCORD_WEBHOOK_URL" }, { status: 500 })
  }

  try {
    const data = await req.json()
    const { name, age, discord, email, experience, motivation } = data || {}

    // mini validation
    if (!name || !age || !discord || !email || !motivation) {
      return NextResponse.json({ ok: false, error: "Missing required fields" }, { status: 400 })
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "N/A"

    const embed = {
      title: "📝 Nouvelle candidature Whitelist",
      color: 0x8b5cf6, // purple-500
      fields: [
        { name: "Nom RP", value: "`" + String(name).trim() + "`", inline: true },
        { name: "Âge", value: String(age), inline: true },
        { name: "Discord", value: String(discord), inline: true },
        { name: "Email", value: String(email), inline: true },
        { name: "Expérience RP", value: trunc(experience, 1024), inline: false },
        { name: "Motivation", value: trunc(motivation, 1024), inline: false },
      ],
      footer: { text: `Whitelist • IP: ${ip}` },
      timestamp: new Date().toISOString(),
    }

    const content =
      MENTION_ROLE_ID && String(MENTION_ROLE_ID).trim()
        ? `<@&${MENTION_ROLE_ID}>` // ping un rôle (optionnel)
        : undefined

    const payload = {
      username: "Whitelist Bot",
      avatar_url:
        "https://raw.githubusercontent.com/twitter/twemoji/master/assets/svg/1f4dd.svg",
      ...(content ? { content } : {}),
      embeds: [embed],
    }

    const resp = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (!resp.ok) {
      const txt = await resp.text()
      return NextResponse.json(
        { ok: false, error: "Discord webhook failed", details: txt },
        { status: 502 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message ?? "Unknown error" },
      { status: 500 }
    )
  }
}
