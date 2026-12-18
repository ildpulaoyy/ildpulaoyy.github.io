/**
 * 全站骨架屏运行时：
 * 1. 首屏：骨架屏随 HTML 首帧显示，字体/首屏图片就绪后淡出并广播 kai:reveal；
 * 2. 站内跳转：点击链接立刻切到目标页对应骨架并等待新页面；
 * 3. 图片：未加载完的正文图片显示流光占位，加载完成自动撤掉。
 */
const REVEAL_MIN = 420;
const REVEAL_MAX = 2800;

function stripBase(pathname: string): string {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
  let p = pathname;
  if (base && (p === base || p.startsWith(base + "/"))) p = p.slice(base.length);
  return p.replace(/^\/+|\/+$/g, "");
}

function variantFor(pathname: string): string {
  const p = stripBase(pathname);
  if (!p) return "home";
  if (p === "posts") return "list";
  if (p.startsWith("posts/")) return "post";
  if (p === "photos") return "photos";
  if (p === "about") return "about";
  if (p === "friends") return "friends";
  if (p === "messages") return "messages";
  return "default";
}

const root = document.documentElement;
let revealed = false;

function skeletonEl(): HTMLElement | null {
  return document.getElementById("kai-skeleton");
}

function showSkeleton(variant: string) {
  const sk = skeletonEl();
  if (!sk) return;
  sk.dataset.skel = variant;
  root.classList.add("kai-skel-on");
}

function reveal() {
  if (revealed) return;
  revealed = true;
  (window as unknown as { __kaiRevealed?: boolean }).__kaiRevealed = true;
  root.classList.remove("kai-skel-on");
  window.dispatchEvent(new Event("kai:reveal"));
}

/* ---------- 正文图片：加载前流光占位 ---------- */
function trackImage(img: HTMLImageElement) {
  if ((img as HTMLImageElement & { __kaiTracked?: boolean }).__kaiTracked) return;
  (img as HTMLImageElement & { __kaiTracked?: boolean }).__kaiTracked = true;
  const tile = img.closest<HTMLElement>(".photo-item");
  const done = () => {
    img.classList.remove("kai-img-loading");
    img.classList.add("kai-img-ready");
    tile?.classList.remove("is-loading");
  };
  // 懒加载图片还没开始请求时 complete 也可能为 true，要同时看 naturalWidth
  if (img.complete && img.naturalWidth > 0) { done(); return; }
  img.classList.add("kai-img-loading");
  tile?.classList.add("is-loading");
  img.addEventListener("load", done, { once: true });
  img.addEventListener("error", done, { once: true });
}

function initImageSkeleton() {
  const scan = (root: ParentNode) => root.querySelectorAll<HTMLImageElement>("main img").forEach(trackImage);
  scan(document);
  // Vue 岛屿（文章列表、留言板）水合后新增的图片也要有加载骨架
  if ("MutationObserver" in window) {
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.tagName === "IMG") trackImage(node as HTMLImageElement);
          else scan(node);
        }
      }
    });
    observer.observe(document.getElementById("main-content") || document.body, { childList: true, subtree: true });
  }
}

/* ---------- 首屏：等字体 / 关键图 + 最短展示时长，再淡出骨架 ---------- */
function waitImage(img: HTMLImageElement, timeout: number): Promise<void> {
  // 懒加载图片尚未开始请求时 complete 也可能是 true，需要 naturalWidth 才算真的就绪
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      img.removeEventListener("load", finish);
      img.removeEventListener("error", finish);
      resolve();
    };
    img.addEventListener("load", finish);
    img.addEventListener("error", finish);
    window.setTimeout(finish, timeout);
  });
}

function criticalImages(): HTMLImageElement[] {
  return Array.from(document.querySelectorAll<HTMLImageElement>("main img")).filter((img) => {
    if (img.closest(".kai-skeleton")) return false;
    const r = img.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight + 60;
  });
}

/** Vue 岛屿（文章列表 / 留言墙）水合完成前继续展示骨架，避免骨架撤掉后出现空白 */
function waitIslands(timeout: number): Promise<void> {
  const pending = Array.from(document.querySelectorAll<HTMLElement>("[data-ready]")).filter(el => el.dataset.ready !== "true");
  if (!pending.length) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      observer?.disconnect();
      window.clearTimeout(timer);
      resolve();
    };
    const observer = typeof MutationObserver !== "undefined"
      ? new MutationObserver(() => { if (pending.every(el => el.dataset.ready === "true")) finish(); })
      : null;
    pending.forEach(el => observer?.observe(el, { attributes: true, attributeFilter: ["data-ready"] }));
    const timer = window.setTimeout(finish, timeout);
  });
}

function scheduleReveal() {
  // 最短展示从脚本就绪开始算：慢设备上即使 HTML/JS 下载耗时超过最短时长，
  // 也保证骨架屏真的被画出来过，不会“还没看见就没了”。
  const minWait = new Promise<void>((resolve) => window.setTimeout(resolve, REVEAL_MIN));
  const fonts = new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, 800);
    const ready = document.fonts?.ready;
    if (ready && typeof ready.then === "function") {
      ready.then(() => { window.clearTimeout(timer); resolve(); }, () => { window.clearTimeout(timer); resolve(); });
    } else {
      window.clearTimeout(timer);
      resolve();
    }
  });
  // 摄影墙首屏缩略图加载最慢：骨架多留一会儿，等首屏照片真的出来再淡出
  const isPhotos = skeletonEl()?.dataset.skel === "photos";
  const images = Promise.all(criticalImages().map((img) => waitImage(img, isPhotos ? 2600 : 1200)));
  const islands = waitIslands(1600);
  const cap = new Promise<void>((resolve) => window.setTimeout(resolve, isPhotos ? 4200 : REVEAL_MAX));
  Promise.race([Promise.all([minWait, fonts, images, islands]), cap]).then(() => {
    requestAnimationFrame(() => reveal());
  });
}

/* ---------- 站内跳转：点击即换目标页骨架 ---------- */
const SKIP_EXT = /\.(?:xml|json|txt|png|jpe?g|webp|gif|svg|ico|pdf|zip|rar|mp4|mov|mp3|woff2?)$/i;

function samePage(url: URL): boolean {
  return url.pathname === location.pathname && url.search === location.search;
}

function initLinks() {
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = e.target as Element | null;
    const a = target?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download") || a.dataset.noSkel !== undefined) return;
    const raw = a.getAttribute("href") || "";
    if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:") || raw.startsWith("javascript:")) return;
    let url: URL;
    try { url = new URL(a.href, location.href); } catch { return; }
    if (url.origin !== location.origin) return;
    if (url.protocol !== "http:" && url.protocol !== "https:") return;
    if (SKIP_EXT.test(url.pathname)) return;
    // 同页锚点（如时间轴索引、回到顶部）交给原来的平滑滚动
    if (url.hash && samePage(url)) return;
    e.preventDefault();
    showSkeleton(variantFor(url.pathname));
    const dest = url.href;
    // 等两帧让骨架真正画出来，再开始导航，避免点击后页面“卡住”一下
    requestAnimationFrame(() => requestAnimationFrame(() => { window.location.href = dest; }));
  });
}

/* ---------- bfcache 返回：清掉离开时显示的骨架 ---------- */
function initPageShow() {
  window.addEventListener("pageshow", (e) => {
    const persisted = (e as PageTransitionEvent).persisted;
    if (!persisted) return;
    revealed = true;
    (window as unknown as { __kaiRevealed?: boolean }).__kaiRevealed = true;
    root.classList.remove("kai-skel-on");
    const sk = skeletonEl();
    if (sk) sk.dataset.skel = variantFor(location.pathname);
  });
}

export function initKaiSkeleton() {
  initImageSkeleton();
  initLinks();
  initPageShow();
  if (root.classList.contains("kai-skel-on") && skeletonEl()) {
    scheduleReveal();
  } else {
    revealed = true;
    (window as unknown as { __kaiRevealed?: boolean }).__kaiRevealed = true;
  }
}
