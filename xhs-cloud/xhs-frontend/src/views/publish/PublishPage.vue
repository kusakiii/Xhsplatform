<template>
  <div class="publish-page">
    <header>
      <button class="btn-back" @click="$router.back()">← 返回</button>
      <h3>发布笔记</h3>
      <button class="btn-submit" :disabled="submitting" @click="publish">
        {{ submitting ? '发布中...' : '发布' }}
      </button>
    </header>

    <div class="form">
      <!-- 缩略图模拟上传 -->
      <div class="upload-area">
        <div
          v-for="(url, i) in imageUrls"
          :key="i"
          class="preview"
          :style="{ backgroundImage: `url(${url})` }"
        />
        <label class="btn-upload">
          + 上传图片
          <input type="file" accept="image/*" hidden @change="handleUpload" />
        </label>
      </div>

      <!-- 标题 -->
      <input v-model="title" placeholder="填写标题（必填）" class="input-title" />

      <!-- 正文 -->
      <textarea
        v-model="content"
        placeholder="分享你的美好生活..."
        class="input-content"
        rows="10"
      ></textarea>

      <!-- 类型 -->
      <div class="type-row">
        <label :class="{ active: type === 1 }">
          <input v-model="type" type="radio" :value="1" /> 图文
        </label>
        <label :class="{ active: type === 2 }">
          <input v-model="type" type="radio" :value="2" /> 视频
        </label>
      </div>

      <p v-if="err" class="err">{{ err }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { postApi } from '@/api/post'

const router = useRouter()
const title = ref('')
const content = ref('')
const type = ref(1)
const imageUrls = ref<string[]>([])
const submitting = ref(false)
const err = ref('')

async function handleUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const res: any = await postApi.upload(file)
  imageUrls.value.push(res.data.url)
}

async function publish() {
  err.value = ''
  if (!title.value.trim()) { err.value = '标题不能为空'; return }
  if (!content.value.trim()) { err.value = '内容不能为空'; return }
  if (!imageUrls.value.length) { err.value = '至少上传一张图片'; return }

  submitting.value = true
  try {
    await postApi.publish({
      title: title.value,
      content: content.value,
      type: type.value,
      mediaUrls: imageUrls.value,
    })
    router.push('/')
  } catch (e: any) {
    err.value = e.response?.data?.message || '发布失败'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
header { display:flex; justify-content:space-between; align-items:center; padding:14px 20px; background:#fff; }
.btn-back { background:none; border:none; font-size:15px; cursor:pointer; color:#666; }
h3 { margin:0; font-size:17px; }
.btn-submit { background:#ff2442; color:#fff; border:none; border-radius:20px; padding:8px 24px; font-size:14px; cursor:pointer; }
.form { max-width:560px; margin:0 auto; padding:16px; }
.upload-area { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:16px; }
.preview { width:100px; height:100px; border-radius:8px; background-size:cover; background-position:center; }
.btn-upload { width:100px; height:100px; border:2px dashed #ccc; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:13px; color:#999; cursor:pointer; }
.input-title { width:100%; padding:14px; font-size:18px; border:none; border-bottom:1px solid #eee; margin-bottom:12px; box-sizing:border-box; outline:none; }
.input-content { width:100%; padding:14px; font-size:15px; border:none; resize:none; outline:none; box-sizing:border-box; }
.type-row { display:flex; gap:12px; margin-top:12px; }
.type-row label { padding:8px 20px; border-radius:20px; border:1px solid #ddd; cursor:pointer; font-size:14px; }
.type-row label.active { background:#ff2442; color:#fff; border-color:#ff2442; }
.type-row input { display:none; }
.err { color:#ef4444; margin-top:12px; font-size:14px; }
</style>
