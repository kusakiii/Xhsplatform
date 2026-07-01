<template>
  <section class="not-found-page">
    <div class="panel">
      <p class="eyebrow">404</p>
      <h1>页面不存在</h1>
      <p class="desc">这个地址没有对应的页面，回到首页继续浏览笔记。</p>
      <button class="primary-btn" type="button" @click="$router.replace('/')">
        回到首页
      </button>
    </div>
  </section>
</template>

<style scoped>
.not-found-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #f6f6f7;
}

.panel {
  width: min(100%, 420px);
  padding: 32px;
  border: 1px solid #ececf0;
  border-radius: 8px;
  background: #fff;
  text-align: center;
  box-shadow: 0 16px 40px rgba(31, 35, 41, 0.08);
}

.eyebrow {
  margin: 0 0 8px;
  color: #ff2442;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0;
}

h1 {
  margin: 0;
  font-size: 24px;
}

.desc {
  margin: 12px 0 24px;
  color: #667085;
  line-height: 1.6;
}

.primary-btn {
  min-height: 42px;
  padding: 0 22px;
  border: 0;
  border-radius: 8px;
  color: #fff;
  background: #ff2442;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}
</style>
