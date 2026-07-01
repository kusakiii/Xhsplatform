import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

function readStoredUser() {
  try {
    const raw = localStorage.getItem('xhs-user')
    return raw ? JSON.parse(raw) : null
  } catch {
    localStorage.removeItem('xhs-user')
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('xhs-token') || '')
  const userInfo = ref<any>(readStoredUser())

  const isLoggedIn = computed(() => !!token.value)

  function setToken(t: string) {
    token.value = t
    localStorage.setItem('xhs-token', t)
  }

  function setUser(info: any) {
    userInfo.value = info
    if (info) {
      localStorage.setItem('xhs-user', JSON.stringify(info))
    } else {
      localStorage.removeItem('xhs-user')
    }
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('xhs-token')
    localStorage.removeItem('xhs-user')
  }

  return { token, userInfo, isLoggedIn, setToken, setUser, logout }
})
