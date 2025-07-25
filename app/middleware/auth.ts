export default defineNuxtRouteMiddleware((to, from) => {
  const token = useCookie('token') // token JWT guardado en cookie httpOnly

  if (!token.value) {
    return navigateTo('/login')
  }
})
