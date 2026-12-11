import { apiGet, apiPost } from './http'

export const authApi = {
  login(payload) {
    return apiPost('/auth/login', payload)
  },
  register(payload) {
    return apiPost('/auth/register', payload)
  },
  me() {
    return apiGet('/auth/me')
  },
  logout() {
    return apiPost('/auth/logout', {})
  },
}
