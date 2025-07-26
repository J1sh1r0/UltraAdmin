export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, password } = body

  // Usuario de prueba (modo desarrollo)
  const fakeUser = {
    email: 'admin@ultralink.com',
    password: '123456',
    rol: 'admin'
  }

  if (email !== fakeUser.email || password !== fakeUser.password) {
    throw createError({ statusCode: 401, statusMessage: 'Credenciales inválidas (modo dev)' })
  }

  // Simula guardar sesión
  setCookie(event, 'user', JSON.stringify({ email: fakeUser.email, rol: fakeUser.rol }), {
    httpOnly: true,
    path: '/'
  })

  return { success: true, role: fakeUser.rol }
})
