import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { NavBar } from 'vant'
import 'vant/lib/index.css'
import App from './App.vue'
import router from './router'
import './styles/index.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(NavBar)
app.mount('#app')
