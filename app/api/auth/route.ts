import { NextRequest, NextResponse } from "next/server"
import { verificarCredenciales, makeSessionCookie } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const { correo, password } = await req.json()
    if (!correo || !password)
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 })

    const session = await verificarCredenciales(correo, password)
    if (!session)
      return NextResponse.json({ error: "Correo o contraseña incorrectos. Verifique sus datos." }, { status: 401 })

    const res = NextResponse.json({ ok: true, session })
    res.cookies.set("aq_session", makeSessionCookie(session), {
      httpOnly: true, sameSite: "lax", path: "/",
      maxAge: 60 * 60 * 8, // 8 horas
    })
    return res
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.delete("aq_session")
  return res
}
