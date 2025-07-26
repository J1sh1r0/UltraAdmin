import { navigateTo, useCookie, useRequestHeaders } from '#imports'

export default defineNuxtRouteMiddleware((to, from) => {
  const token = useCookie('token')

  if (token.value) {
    return // Usuario autenticado
  }

  if (process.server) {
    const headers = useRequestHeaders(['cookie'])
    const cookieHeader = headers.cookie || ''
    const found = cookieHeader.split(';').find(c => c.trim().startsWith('token='))
    if (found) return // cookie token también detectada en headers
  }

  return navigateTo('/login')
})
