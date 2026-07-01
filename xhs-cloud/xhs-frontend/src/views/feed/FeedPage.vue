<template>
  <div class="feed-page">
    <van-nav-bar title="发现" fixed placeholder safe-area-inset-top>
      <template #right>
        <button class="icon-btn" type="button" :disabled="loading" title="刷新" @click="refresh">
          ↻
        </button>
        <button class="primary-btn" type="button" @click="goPublish">
          <span aria-hidden="true">+</span> 发布
        </button>
        <button v-if="auth.isLoggedIn" class="user-btn" type="button" title="退出登录" @click="logout">
          <span>{{ userLabel }}</span>
          <span class="muted">退出</span>
        </button>
        <button v-else class="outline-btn" type="button" @click="$router.push('/login')">
          登录
        </button>
      </template>
    </van-nav-bar>

    <main class="feed-main">
      <div v-if="error && feedList.length" class="inline-error">
        <span>{{ error }}</span>
        <button type="button" @click="refresh">重试</button>
      </div>

      <section v-if="showInitialLoading" class="skeleton-grid" aria-label="加载中">
        <div v-for="n in 6" :key="n" class="skeleton-card">
          <div class="skeleton-cover" />
          <div class="skeleton-line wide" />
          <div class="skeleton-line" />
        </div>
      </section>

      <section v-else-if="error && !feedList.length" class="state-panel">
        <h2>内容加载失败</h2>
        <p>{{ error }}</p>
        <button class="primary-btn" type="button" @click="refresh">重新加载</button>
      </section>

      <section v-else-if="feedList.length" class="waterfall">
        <FeedCard
          v-for="item in feedList"
          :key="item.noteId"
          :feed="item"
          @like="handleLike(item)"
        />
      </section>

      <section v-else class="state-panel">
        <h2>暂无笔记</h2>
        <p>发布第一篇内容后会出现在这里。</p>
        <button class="primary-btn" type="button" @click="goPublish">去发布</button>
      </section>

      <div v-if="feedList.length" class="loadbar">
        <button
          v-if="hasMore"
          class="load-more"
          type="button"
          :disabled="loading"
          @click="loadMore"
        >
          {{ loading ? '加载中...' : '加载更多' }}
        </button>
        <p v-else>已经到底了</p>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { postApi } from '@/api/post'
import { interactionApi } from '@/api/interaction'
import { useAuthStore } from '@/stores/auth'
import FeedCard from '@/components/feed/FeedCard.vue'

interface FeedItem {
  noteId: number | string
  title?: string
  summary?: string
  type?: number
  coverUrl?: string
  createTime?: string
  author?: {
    userId?: number | string
    nickname?: string
    avatar?: string
  }
  likeCount?: number
  liked?: boolean
  liking?: boolean
  likeError?: string
}

const pageSize = 10
const auth = useAuthStore()
const router = useRouter()
const feedList = ref<FeedItem[]>([])
const pageNo = ref(1)
const total = ref(0)
const hasMore = ref(true)
const loading = ref(false)
const error = ref('')

const showInitialLoading = computed(() => loading.value && !feedList.value.length && !error.value)
const totalText = computed(() => (total.value ? `${total.value} 篇笔记` : '最新笔记'))
const userLabel = computed(() => {
  const id = auth.userInfo?.userId || auth.userInfo?.loginId
  return id ? `用户 ${id}` : '已登录'
})

onMounted(() => {
  void loadFeed()
})

function normalizeFeed(item: FeedItem): FeedItem {
  return {
    ...item,
    likeCount: Number(item.likeCount || 0),
    liked: Boolean(item.liked),
    liking: false,
    likeError: '',
  }
}

function getErrorMessage(e: unknown) {
  const err = e as any
  return err?.response?.data?.message || err?.message || '请求失败，请稍后重试'
}

async function loadFeed(targetPage = 1, append = false) {
  if (loading.value) return

  const previousPage = pageNo.value
  loading.value = true
  error.value = ''

  try {
    const res: any = await postApi.feed(targetPage, pageSize)
    const data = res.data || {}
    const records = Array.isArray(data.records) ? data.records.map(normalizeFeed) : []

    feedList.value = append ? [...feedList.value, ...records] : records
    pageNo.value = Number(data.current || targetPage)
    total.value = Number(data.total || feedList.value.length)
    hasMore.value = Number(data.pages || 0) > pageNo.value
  } catch (e) {
    pageNo.value = previousPage
    error.value = getErrorMessage(e)
    if (!append) {
      feedList.value = []
      total.value = 0
      hasMore.value = false
    }
  } finally {
    loading.value = false
  }
}

function refresh() {
  void loadFeed(1)
}

function loadMore() {
  if (!hasMore.value || loading.value) return
  void loadFeed(pageNo.value + 1, true)
}

function goPublish() {
  if (auth.isLoggedIn) {
    void router.push('/publish')
    return
  }
  void router.push({ path: '/login', query: { redirect: '/publish' } })
}

function logout() {
  auth.logout()
  void router.replace('/')
}

async function handleLike(item: FeedItem) {
  if (item.liking) return
  if (!auth.isLoggedIn) {
    void router.push({ path: '/login', query: { redirect: '/' } })
    return
  }

  item.liking = true
  item.likeError = ''

  try {
    const res: any = await interactionApi.like(item.noteId)
    item.liked = true
    item.likeCount = Number(res.data?.likeCount ?? (item.likeCount || 0) + 1)
  } catch (e) {
    item.likeError = getErrorMessage(e)
    window.setTimeout(() => {
      item.likeError = ''
    }, 2400)
  } finally {
    item.liking = false
  }
}
</script>

<style scoped>
/* ── 导航栏：强制不透明 + 最高层级防穿透 ── */
.van-nav-bar {
  background-color: #ffffff !important;
  z-index: 999 !important;
}

/* ── 页面容器：顶部留出 NavBar 高度 46px ── */
.feed-page {
  min-height: 100vh;
  padding-top: 46px;
  background: #f6f6f7;
}

/* ── NavBar 右侧按钮组 ── */
.van-nav-bar :deep(.van-nav-bar__right) {
  display: flex;
  align-items: center;
  gap: 6px;
}

.icon-btn,
.primary-btn,
.outline-btn,
.user-btn,
.load-more,
.inline-error button {
  min-height: 40px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.icon-btn {
  width: 40px;
  border: 1px solid #ececf0;
  color: #475467;
  background: #fff;
  font-size: 18px;
}

.primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 18px;
  border: 0;
  color: #fff;
  background: #ff2442;
}

.outline-btn,
.user-btn,
.load-more {
  border: 1px solid #ffccd5;
  color: #ff2442;
  background: #fff;
}

.user-btn {
  max-width: 180px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
}

.user-btn span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.muted {
  color: #98a2b3;
  font-size: 12px;
  font-weight: 600;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* ── 双列瀑布流容器 ── */
.feed-container {
  column-count: 2;
  column-gap: 10px;
  padding: 10px;
  background-color: #f5f5f5;
}

.waterfall,
.skeleton-grid {
  columns: 2;
  column-gap: 10px;
  padding: 10px;
  background-color: #f5f5f5;
}

.inline-error,
.state-panel {
  border: 1px solid #ffd1d9;
  border-radius: 8px;
  background: #fff;
}

.inline-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 14px;
  padding: 12px 14px;
  color: #b42318;
  font-size: 13px;
}

.inline-error button {
  min-height: 32px;
  padding: 0 12px;
  border: 0;
  color: #ff2442;
  background: #fff0f3;
}

.state-panel {
  width: min(100%, 520px);
  margin: 72px auto 0;
  padding: 32px;
  text-align: center;
  box-shadow: 0 16px 40px rgba(31, 35, 41, 0.08);
}

.state-panel h2 {
  color: #1f2329;
  font-size: 22px;
}

.state-panel p {
  margin: 10px 0 22px;
  color: #667085;
  line-height: 1.6;
}

.skeleton-card {
  break-inside: avoid;
  margin-bottom: 14px;
  padding: 10px;
  border: 1px solid #ececf0;
  border-radius: 8px;
  background: #fff;
}

.skeleton-cover,
.skeleton-line {
  border-radius: 8px;
  background: linear-gradient(90deg, #eef0f3, #f7f8fa, #eef0f3);
  background-size: 200% 100%;
  animation: shimmer 1.2s ease-in-out infinite;
}

.skeleton-cover {
  aspect-ratio: 4 / 5;
}

.skeleton-line {
  width: 62%;
  height: 12px;
  margin-top: 10px;
}

.skeleton-line.wide {
  width: 86%;
}

.loadbar {
  display: grid;
  place-items: center;
  padding: 18px 0 0;
  color: #98a2b3;
  font-size: 13px;
}

.load-more {
  min-width: 148px;
  padding: 0 22px;
}

@keyframes shimmer {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: -100% 0;
  }
}

@media (max-width: 640px) {
  .waterfall,
  .skeleton-grid {
    column-gap: 8px;
    padding: 8px;
  }

  .user-btn {
    max-width: 100px;
  }
}
</style>
