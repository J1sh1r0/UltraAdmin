import { readBody, setCookie } from 'h3'
import jwt from 'jsonwebtoken'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // ⚠️ Temporal: validar usuario hardcoded (después conectamos Mongo)
  const { email, password } = body
  if (email !== 'admin@ultralink.mx' || password !== '123456') {
    throw createError({ statusCode: 401, message: 'Credenciales inválidas' })
  }

  const token = jwt.sign({ email, role: 'admin' }, 'ultrasecret', { expiresIn: '1d' })

  setCookie(event, 'token', token, {
    httpOnly: true,
    maxAge: 60 * 60 * 24,
    path: '/'
  })

  return { message: 'OK', role: 'admin' }
})
