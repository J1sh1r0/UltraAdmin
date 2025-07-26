import { readBody, setCookie, createError, defineEventHandler } from 'h3'
import jwt from 'jsonwebtoken'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // ⚠️ Temporal: validar usuario hardcoded (modo desarrollo)
  const { email, password } = body

  if (email !== 'admin@ultralink.mx' || password !== '123456') {
    throw createError({
      statusCode: 401,
      statusMessage: 'Credenciales inválidas (modo dev)'
    })
  }

  // Crea token JWT simulado
  const token = jwt.sign(
    { email, role: 'admin' },
    'ultrasecret',
    { expiresIn: '1d' }
  )

  // Guarda cookie de sesión
  setCookie(event, 'token', token, {
    httpOnly: true,
    maxAge: 60 * 60 * 24,
    path: '/'
  })

  return {
    success: true,
    role: 'admin'
  }
})
