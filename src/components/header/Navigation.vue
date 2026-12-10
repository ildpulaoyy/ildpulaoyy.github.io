<script setup lang="ts">
import { withBase } from "../../lib/urls";
import { ref, onMounted, onUnmounted } from "vue";
import { headerConfig } from "../../config";
import { initTheme, toggleTheme } from "../../scripts/theme";
const props = defineProps<{ pathname: string }>();
const isDark = ref(false);
const isAtTop = ref(true);
const menuOpen = ref(false);
const active = (url: string) => url === withBase("/") ? props.pathname === withBase("/") : props.pathname.startsWith(url);
const handleScroll = () => { isAtTop.value = window.scrollY < 48; };
const toggle = () => { isDark.value = toggleTheme() === "dark"; };
const openSearch = () => { menuOpen.value = false; window.dispatchEvent(new Event("kanade:search")); };
const handleKey = (event: KeyboardEvent) => { if (event.key === "Escape") menuOpen.value = false; };
onMounted(() => {
  isDark.value = initTheme() === "dark";
  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("keydown", handleKey);
});
onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("keydown", handleKey);
});
</script>

<template>
  <header class="nav-header" :class="{ scrolled: !isAtTop, 'menu-open': menuOpen }">
    <div class="nav-inner shell">
      <a :href="withBase('/')" class="brand" aria-label="青椒的小站 首页">青椒<span class="brand-dot">.</span></a>
      <nav aria-label="主导航" :class="{ expanded: menuOpen }" id="main-navigation">
        <a v-for="item in headerConfig.navLinks" :key="item.url" :href="item.url" :aria-current="active(item.url) ? 'page' : undefined" :class="{ active: active(item.url) }">{{ item.name }}</a>
      </nav>
      <div class="nav-actions">
        <button @click="openSearch" aria-label="搜索文章" title="搜索文章（Ctrl / ⌘ K）"><span class="icon-[lucide--search]"></span></button>
        <button @click="toggle" :aria-label="isDark ? '切换浅色模式' : '切换深色模式'" title="切换主题"><span :class="isDark ? 'icon-[lucide--moon]' : 'icon-[lucide--sun]'"></span></button>
        <button class="menu-toggle" @click="menuOpen = !menuOpen" :aria-expanded="menuOpen" aria-controls="main-navigation" :aria-label="menuOpen ? '关闭菜单' : '打开菜单'"><span :class="menuOpen ? 'icon-[lucide--x]' : 'icon-[lucide--menu]'"></span></button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.nav-header { position: fixed; inset: 0 0 auto; height: 60px; z-index: 40; color: #fff; transition: background .3s, color .3s, box-shadow .3s, border-color .3s; border-bottom: 1px solid transparent; }
.nav-inner { display: flex; align-items: center; justify-content: space-between; height: 100%; width: 100%; }
.brand { display: flex; align-items: center; gap: 1px; font-size: 21px; font-weight: 650; letter-spacing: -.04em; }
.brand-dot { color: var(--accent); margin-left: 1px; }
nav { display: flex; gap: 4px; padding-left: 0; }
nav a { display: flex; align-items: center; position: relative; padding: 8px 15px; font-size: 13px; font-weight: 500; color: rgba(255,255,255,.82); border-radius: 980px; }
nav a:hover { color: #fff; background: rgba(255,255,255,.14); }
nav a.active { color: #fff; font-weight: 600; }
.nav-actions { display: flex; gap: 4px; }
.nav-actions button { width: 34px; height: 34px; display: grid; place-items: center; border: 0; border-radius: 50%; background: transparent; color: rgba(255,255,255,.85); font-size: 18px; }
.nav-actions button:hover { background: rgba(255,255,255,.14); color: #fff; transform: none; }
.nav-header.scrolled, .nav-header.menu-open { color: var(--text); background: color-mix(in srgb, var(--bg) 78%, transparent); backdrop-filter: saturate(180%) blur(20px); -webkit-backdrop-filter: saturate(180%) blur(20px); border-bottom-color: var(--line); }
.scrolled nav a, .scrolled .nav-actions button { color: var(--muted); }
.scrolled nav a:hover, .scrolled .nav-actions button:hover { color: var(--text); background: color-mix(in srgb, var(--text) 7%, transparent); }
.scrolled nav a.active { color: var(--text); }
.scrolled .brand-dot { color: var(--accent); }
.nav-actions .menu-toggle { display: none; }
@media (max-width: 760px) {
  .nav-header { height: 56px; }
  .brand { font-size: 20px; }
  .nav-actions { gap: 2px; }
  .nav-actions .menu-toggle { display: grid; }
  nav { display: none; }
  nav.expanded { display: flex; flex-direction: column; gap: 2px; position: absolute; inset: 56px 14px auto; padding: 10px; border-radius: 20px; border: 1px solid var(--line); background: color-mix(in srgb, var(--card) 94%, transparent); backdrop-filter: blur(20px); box-shadow: var(--shadow); }
  nav a { padding: 12px 18px; border-radius: 12px; font-size: 14px; }
  nav a.active { background: var(--accent-soft); color: var(--accent); }
}
</style>
