// pinia
import { createPinia } from 'pinia'
// pinia持久化
import piniaPluginPersist from 'pinia-plugin-persist'
import * as THREE from 'three'
import { createApp } from 'vue'
import VueDOMPurifyHTML from 'vue-dompurify-html'
import svgIcon from '@/components/SvgIcon/index.vue'
import i18n from '@/locales/i18n'
// svg全局组件// 路由
import router from '@/router'
import { defaultMusicList } from '@/store/data'
import App from './App.vue'
import './style.css'
import './style/markdown.css'
import './style/style.scss'
// 全局svg组件
import 'virtual:svg-icons-register'

// 在应用初始化时尽早设置主题和字体，避免页面加载时的闪烁
(function initializeThemeAndFont() {
    try {
        // 从localStorage获取全局配置
        const globalConfigStr = localStorage.getItem('globalConfig')

        if (globalConfigStr) {
            const storageData = JSON.parse(globalConfigStr)
            // 根据persist策略，数据存储在globalConfig属性下
            const globalConfig = storageData.globalConfig || storageData

            // 设置主题
            if (globalConfig.theme?.name) {
                const html = document.documentElement
                html.setAttribute('data-theme', globalConfig.theme.name)
            }

            // 设置字体
            if (globalConfig.theme?.font) {
                // 更新CSS变量
                document.documentElement.style.setProperty('--app-font-family', `"${globalConfig.theme.font}", -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)
            }
        }
    }
    catch (e) {
        console.warn('Failed to set initial theme and font:', e)
    }
})()

// 迁移失效的远程默认资源地址到本地静态资源
function migrateLegacyRemoteAssets() {
    const legacyOrigin = 'https://to2026.xyz'
    const localBase = import.meta.env.BASE_URL.replace(/\/$/, '')
    try {
        const globalConfigStr = localStorage.getItem('globalConfig')
        if (globalConfigStr && globalConfigStr.includes(legacyOrigin)) {
            const storageData = JSON.parse(globalConfigStr)
            const gc = storageData.globalConfig || storageData
            if (Array.isArray(gc.imageList)) {
                gc.imageList = gc.imageList.map((img: any) => (
                    typeof img?.url === 'string' && img.url.startsWith(`${legacyOrigin}/resource/image/`)
                        ? { ...img, url: img.url.replace(legacyOrigin, localBase) }
                        : img
                ))
            }
            if (Array.isArray(gc.musicList)) {
                const kept = gc.musicList.filter((m: any) => !(typeof m?.url === 'string' && m.url.startsWith(`${legacyOrigin}/resource/audio/`)))
                gc.musicList = kept.length > 0 ? kept : defaultMusicList
            }
            localStorage.setItem('globalConfig', JSON.stringify(storageData))
        }

        const prizeConfigStr = localStorage.getItem('prizeConfig')
        if (prizeConfigStr && prizeConfigStr.includes(legacyOrigin)) {
            const rewritten = prizeConfigStr.replaceAll(`${legacyOrigin}/resource/image/`, `${localBase}/resource/image/`)
            localStorage.setItem('prizeConfig', rewritten)
        }
    }
    catch (e) {
        console.warn('Failed to migrate legacy remote assets:', e)
    }
}
migrateLegacyRemoteAssets()

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersist)

app.config.globalProperties.$THREE = THREE // 挂载到原型
app.component('svg-icon', svgIcon)
app.use(router)
app.use(VueDOMPurifyHTML)
app.use(pinia)
app.use(i18n)
app.mount('#app')
