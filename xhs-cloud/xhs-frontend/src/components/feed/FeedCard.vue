<template>
  <article class="feed-card note-card">
    <div class="cover-wrap">
      <img
        :src="feed.coverUrl || FALLBACK_IMG"
        :alt="feed.title || '笔记封面'"
        class="cover"
        loading="lazy"
        @error="onCoverError"
      />
      <span class="type-badge">{{ typeText }}</span>
    </div>

    <div class="content">
      <h3 class="title">{{ feed.title || '未命名笔记' }}</h3>
      <p v-if="feed.summary" class="summary">{{ feed.summary }}</p>

      <div class="card-footer">
        <div class="author">
          <img
            :src="feed.author?.avatar || FALLBACK_IMG"
            :alt="authorName"
            class="author-avatar"
            @error="onAvatarError"
          />
          <span class="author-name">{{ authorName }}</span>
        </div>

        <button
          class="btn-like"
          :class="{ liked: feed.liked }"
          type="button"
          :disabled="feed.liking"
          :title="feed.liked ? '已点赞' : '点赞'"
          @click.stop="$emit('like')"
        >
          <span aria-hidden="true">♥</span>
          <span class="count">{{ feed.likeCount || 0 }}</span>
        </button>
      </div>

      <p v-if="displayDate" class="date">{{ displayDate }}</p>
      <p v-if="feed.likeError" class="like-error">{{ feed.likeError }}</p>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ feed: any }>()
defineEmits<{ like: [] }>()

/** Vant 官方测试猫图 —— 封面/头像加载失败时的兜底占位图 */
const FALLBACK_IMG = 'https://img.yzcdn.cn/vant/cat.jpeg'

function onCoverError(e: Event) {
  const img = e.target as HTMLImageElement
  if (img.src !== FALLBACK_IMG) {
    img.src = FALLBACK_IMG
  }
}

function onAvatarError(e: Event) {
  const img = e.target as HTMLImageElement
  if (img.src !== FALLBACK_IMG) {
    img.src = FALLBACK_IMG
  }
}

const authorName = computed(() => props.feed.author?.nickname || '未知用户')
const typeText = computed(() => (props.feed.type === 2 ? '视频' : '图文'))
const displayDate = computed(() => {
  if (!props.feed.createTime) return ''
  const date = new Date(props.feed.createTime)
  if (Number.isNaN(date.getTime())) return props.feed.createTime
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  })
})
</script>

<style scoped>
/* ── 单张卡片（双列瀑布流子项） ── */
.note-card {
  break-inside: avoid;
  margin-bottom: 10px;
  border-radius: 8px;
  overflow: hidden;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.cover-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
  background: #f1f3f5;
}

.cover {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.type-badge {
  position: absolute;
  left: 8px;
  bottom: 8px;
  padding: 3px 7px;
  border-radius: 999px;
  color: #fff;
  background: rgba(31, 35, 41, 0.7);
  font-size: 11px;
  backdrop-filter: blur(6px);
}

/* ── 卡片内容区 ── */
.content {
  padding: 10px 10px 10px;
}

/* ── 标题：14px 加粗，最多两行省略 ── */
.title {
  margin: 0;
  display: -webkit-box;
  overflow: hidden;
  color: #1f2329;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.summary {
  display: -webkit-box;
  margin: 6px 0 0;
  overflow: hidden;
  color: #667085;
  font-size: 12px;
  line-height: 1.5;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

/* ── 卡片底部：作者 + 点赞 ── */
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0 0;
}

.author {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* ── 作者头像：圆形 20px ── */
.author-avatar {
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  border-radius: 50%;
  object-fit: cover;
  background: #f0f0f0;
}

/* ── 作者昵称：12px #666 ── */
.author-name {
  overflow: hidden;
  color: #666;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ── 点赞按钮 ── */
.btn-like {
  min-width: 44px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 1px solid #ececf0;
  border-radius: 999px;
  color: #667085;
  background: #fff;
  font-size: 13px;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
}

.btn-like:hover,
.btn-like.liked {
  color: #ff2442;
  border-color: #ffd1d9;
  background: #fff5f7;
}

.btn-like:disabled {
  cursor: wait;
  opacity: 0.7;
}

.count {
  font-size: 12px;
}

.date {
  margin: 6px 0 0;
  color: #98a2b3;
  font-size: 11px;
}

.like-error {
  margin: 6px 0 0;
  color: #d92d20;
  font-size: 11px;
}
</style>
