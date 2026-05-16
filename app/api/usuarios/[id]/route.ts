import { NextRequest, NextResponse } from "next/server"
import { execute } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session || session.rol !== "admin")
    return NextResponse.json({ error: "Acceso denegado." }, { status: 403 })
  const { nombre, correo, rol, estado, newPassword } = await req.json()
  await execute(
    "UPDATE usuarios SET nombre=?, correo=?, rol=?, estado=? WHERE id_usuario=?",
    [nombre, correo, rol, estado, params.id]
  )
  if (newPassword) {
    const bcrypt = await import("bcryptjs")
    const hash = await bcrypt.hash(newPassword, 10)
    await execute("UPDATE usuarios SET password_hash=? WHERE id_usuario=?", [hash, params.id])
  }
  return NextResponse.json({ ok: true })
}
