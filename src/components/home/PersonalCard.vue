<script setup lang="ts">
import { withBase } from "../../lib/urls";
import { personalInfo } from "../../config";
import { getTags, type PostSummary } from "../../lib/posts";
const props = defineProps<{ posts: PostSummary[] }>();
</script>
<template>
  <section class="card profile-card">
    <div class="profile-top"><span class="eyebrow">NICE TO MEET YOU</span></div>
    <a :href="withBase('/about/')" class="avatar-link"><img :src="personalInfo.avatar" :alt="personalInfo.name" width="80" height="80" /><span class="online-dot" title="持续记录中"></span></a>
    <h2>{{ personalInfo.name }}</h2><p class="profile-role">{{ personalInfo.role }}</p>
    <p class="profile-bio">{{ personalInfo.bio }}</p>
    <div class="profile-stats"><a :href="withBase('/posts/')"><strong>{{ posts.length }}</strong><span>文章</span></a><a :href="withBase('/posts/')"><strong>{{ new Set(posts.map(p => p.category)).size }}</strong><span>分类</span></a><a :href="withBase('/posts/#tags')"><strong>{{ getTags(props.posts).length }}</strong><span>标签</span></a></div>
    <div class="profile-social"><a v-for="link in personalInfo.socialLinks" :key="link.url" :href="link.url" :target="link.url.startsWith('https') ? '_blank' : undefined" rel="noopener noreferrer" :aria-label="link.name" :title="link.name"><span :class="link.icon"></span></a></div>
    <div class="profile-status"><span></span>保持热爱，奔赴下一场山海</div>
  </section>
</template>
<style scoped>
.profile-card { text-align: center; padding: 0 19px 16px; overflow: hidden; }
.profile-top { margin: 0 -22px; height: 54px; display: flex; align-items: center; justify-content: center; background: linear-gradient(115deg, var(--accent-soft), var(--card)); color: var(--accent); }
.profile-top .eyebrow { font-size: 10px; letter-spacing: .2em; }
.avatar-link { position: relative; display: block; width: 82px; margin: -4px auto 12px; }
.avatar-link img { width: 82px; height: 82px; border-radius: 8px; border: 4px solid var(--card); box-shadow: 6px 6px 0 var(--accent-soft); object-fit: cover; transform: rotate(-5deg); transition: transform .3s; }
.avatar-link:hover img { transform: scale(1.05) rotate(-5deg); }
.online-dot { position: absolute; bottom: 3px; right: 3px; width: 13px; height: 13px; border-radius: 50%; border: 3px solid var(--card); background: #34c759; }
h2 { margin: 6px 0 2px; font-size: 22px; font-weight: 700; letter-spacing: -.02em; }
.profile-role { margin: 0; color: var(--accent); font-size: 11px; }
.profile-bio { margin: 14px 0; color: var(--muted); font-size: 11px; line-height: 1.9; }
.profile-stats { display: grid; grid-template-columns: repeat(3, 1fr); padding: 0 0 16px; border-bottom: 1px solid var(--line); }
.profile-stats a { display: flex; flex-direction: column; gap: 2px; }
.profile-stats a:hover { color: var(--accent); }
.profile-stats strong { font: 650 20px var(--font-ui); letter-spacing: -.02em; }
.profile-stats span { color: var(--muted); font-size: 10px; }
.profile-social { display: flex; align-items: center; justify-content: center; gap: 12px; margin: 16px 0; }
.profile-social a { background: var(--accent-soft); color: var(--accent); width: 34px; height: 34px; border-radius: 4px; display: grid; place-items: center; font-size: 17px; }
.profile-social a:hover { transform: translateY(-3px); }
.profile-status { border-radius: 4px; background: var(--accent-soft); color: var(--accent); font-size: 10px; padding: 8px 4px; display: flex; align-items: center; justify-content: center; gap: 6px; }
.profile-status > span { width: 4px; height: 4px; border-radius: 50%; background: currentColor; }
</style>