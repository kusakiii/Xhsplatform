<template>
  <main class="app-shell">
    <RouterView />
  </main>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { userApi } from '@/api/user'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

onMounted(async () => {
  if (!auth.token) return

  try {
    const res: any = await userApi.info()
    auth.setUser({
      ...auth.userInfo,
      ...res.data,
    })
  } catch {
    // The request layer handles 401 and clears stale tokens.
  }
})
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  color: #202124;
  background: #f6f6f7;
}
</style>
