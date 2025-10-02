import { NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "src", "data", "changelog.json")
    const text = await fs.readFile(filePath, "utf8")
    const json = JSON.parse(text)

    return NextResponse.json(json, {
      headers: {
        "Cache-Control": "no-store"
      }
    })
  } catch (e: any) {
    console.error("Failed to read changelog.json", e)
    return NextResponse.json({ error: "Cannot load changelog" }, { status: 500 })
  }
}
