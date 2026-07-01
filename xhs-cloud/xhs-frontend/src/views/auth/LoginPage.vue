<template>
  <section class="login-page">
    <div class="login-panel">
      <button class="back-btn" type="button" title="返回首页" @click="$router.replace('/')">
        ←
      </button>

      <div class="brand">
        <span class="brand-mark">X</span>
        <div>
          <h1>XHS Cloud</h1>
          <p>手机号登录</p>
        </div>
      </div>

      <form class="form" @submit.prevent="login">
        <label>
          <span>手机号</span>
          <input
            v-model.trim="phone"
            type="tel"
            inputmode="numeric"
            autocomplete="tel"
            maxlength="11"
            placeholder="请输入手机号"
          />
        </label>

        <label>
          <span>验证码</span>
          <div class="code-row">
            <input
              v-model.trim="code"
              inputmode="numeric"
              autocomplete="one-time-code"
              maxlength="6"
              placeholder="6 位验证码"
            />
            <button class="code-btn" type="button" :disabled="!canSendCode" @click="sendCode">
              {{ countdown > 0 ? `${countdown}s` : sending ? '发送中...' : '发送' }}
            </button>
          </div>
        </label>

        <button class="submit-btn" type="submit" :disabled="!canLogin">
          {{ loggingIn ? '登录中...' : '登录' }}
        </button>

        <p v-if="message" class="message">{{ message }}</p>
        <p v-if="error" class="error">{{ error }}</p>
      </form>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { userApi } from '@/api/user'
import { useAuthStore } from '@/stores/auth'

const phone = ref('13800138000')
const code = ref('')
const countdown = ref(0)
const sending = ref(false)
const loggingIn = ref(false)
const error = ref('')
const message = ref('')
const timer = ref<number>()

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const phoneValid = computed(() => /^1\d{10}$/.test(phone.value))
const codeValid = computed(() => /^\d{4,6}$/.test(code.value))
const canSendCode = computed(() => phoneValid.value && countdown.value === 0 && !sending.value)
const canLogin = computed(() => phoneValid.value && codeValid.value && !loggingIn.value)

onBeforeUnmount(() => {
  if (timer.value) {
    window.clearInterval(timer.value)
  }
})

function getErrorMessage(e: unknown) {
  const err = e as any
  return err?.response?.data?.message || err?.message || '操作失败，请稍后重试'
}

function startCountdown() {
  countdown.value = 60
  if (timer.value) {
    window.clearInterval(timer.value)
  }
  timer.value = window.setInterval(() => {
    countdown.value -= 1
    if (countdown.value <= 0 && timer.value) {
      window.clearInterval(timer.value)
      timer.value = undefined
    }
  }, 1000)
}

async function sendCode() {
  error.value = ''
  message.value = ''

  if (!phoneValid.value) {
    error.value = '请输入 11 位手机号'
    return
  }

  sending.value = true
  try {
    const res: any = await userApi.sendCode(phone.value)
    message.value = res.message || '验证码已发送'
    startCountdown()
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    sending.value = false
  }
}

async function login() {
  error.value = ''
  message.value = ''

  if (!phoneValid.value) {
    error.value = '请输入 11 位手机号'
    return
  }
  if (!codeValid.value) {
    error.value = '请输入验证码'
    return
  }

  loggingIn.value = true
  try {
    const res: any = await userApi.login(phone.value, code.value)
    auth.setToken(res.data.tokenValue)
    auth.setUser({ loginId: res.data.loginId })

    try {
      const info: any = await userApi.info()
      auth.setUser({
        loginId: res.data.loginId,
        ...info.data,
      })
    } catch {
      // Login is already successful; user info can be recovered next app load.
    }

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await router.replace(redirect)
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loggingIn.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(circle at 22% 18%, rgba(255, 36, 66, 0.14), transparent 24%),
    radial-gradient(circle at 78% 70%, rgba(20, 184, 166, 0.15), transparent 26%),
    #f6f6f7;
}

.login-panel {
  position: relative;
  width: min(100%, 420px);
  padding: 32px;
  border: 1px solid #ececf0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 18px 44px rgba(31, 35, 41, 0.1);
}

.back-btn {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 36px;
  height: 36px;
  border: 1px solid #ececf0;
  border-radius: 8px;
  color: #475467;
  background: #fff;
  font-size: 18px;
  cursor: pointer;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
}

.brand-mark {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: #fff;
  background: #ff2442;
  font-size: 20px;
  font-weight: 800;
}

h1,
p {
  margin: 0;
}

h1 {
  color: #1f2329;
  font-size: 24px;
}

.brand p {
  margin-top: 5px;
  color: #667085;
  font-size: 14px;
}

.form {
  display: grid;
  gap: 16px;
}

label {
  display: grid;
  gap: 8px;
  color: #344054;
  font-size: 13px;
  font-weight: 700;
}

input {
  width: 100%;
  height: 44px;
  padding: 0 12px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  color: #1f2329;
  background: #fff;
  font-size: 15px;
  box-sizing: border-box;
  outline: none;
}

input:focus {
  border-color: #ff2442;
  box-shadow: 0 0 0 3px rgba(255, 36, 66, 0.12);
}

.code-row {
  display: grid;
  grid-template-columns: 1fr 96px;
  gap: 10px;
}

.code-btn,
.submit-btn {
  border: 0;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.code-btn {
  height: 44px;
  color: #ff2442;
  background: #fff0f3;
}

.submit-btn {
  height: 46px;
  margin-top: 4px;
  color: #fff;
  background: #ff2442;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.message,
.error {
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.5;
}

.message {
  color: #027a48;
  background: #ecfdf3;
}

.error {
  color: #b42318;
  background: #fff1f3;
}

@media (max-width: 420px) {
  .login-panel {
    padding: 28px 18px 22px;
  }

  .code-row {
    grid-template-columns: 1fr 84px;
  }
}
</style>
