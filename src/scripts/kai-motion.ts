/**
 * Kai 主题交互运行时：Lenis 平滑滚动、首屏电影感入场、鼠标跟随预览图、
 * 标题逐字上滑、弧形边缘随滚动压平、关于页文字逐字变色、卡片入场/悬停、链接翻字等。
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, CustomEase);

const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = () => window.matchMedia("(hover: none), (pointer: coarse)").matches;

/* ---------- 文字拆分 ---------- */
function splitMaskedChars(el: HTMLElement): HTMLElement[] {
  const text = (el.textContent || "").replace(/\s+/g, " ").trim();
  if (!text) return [];
  el.setAttribute("aria-label", text);
  el.textContent = "";
  const out: HTMLElement[] = [];
  for (const ch of Array.from(text)) {
    const mask = document.createElement("span");
    mask.className = "k-mask";
    mask.setAttribute("aria-hidden", "true");
    const c = document.createElement("span");
    c.className = "k-char";
    c.textContent = ch === " " ? "\u00A0" : ch;
    mask.appendChild(c);
    el.appendChild(mask);
    out.push(c);
  }
  return out;
}

function splitFillChars(el: HTMLElement): HTMLElement[] {
  const text = (el.textContent || "").replace(/\s+/g, " ").trim();
  if (!text) return [];
  el.setAttribute("aria-label", text);
  el.textContent = "";
  const out: HTMLElement[] = [];
  for (const ch of Array.from(text)) {
    const s = document.createElement("span");
    s.className = "k-fill-char";
    s.setAttribute("aria-hidden", "true");
    s.textContent = ch === " " ? "\u00A0" : ch;
    el.appendChild(s);
    out.push(s);
  }
  return out;
}

/** 链接文字上下翻动：在文本节点级别拆字，保留内部的图标/span 结构。 */
function splitFlipText(el: HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  let i = 0;
  for (const node of nodes) {
    const text = node.nodeValue || "";
    if (!text.trim()) continue;
    const frag = document.createDocumentFragment();
    for (const ch of Array.from(text)) {
      if (ch === " " || ch === "\n") { frag.appendChild(document.createTextNode(ch === "\n" ? "" : " ")); continue; }
      const wrap = document.createElement("span");
      wrap.className = "k-flip-char";
      wrap.style.setProperty("--i", String(i++));
      const a = document.createElement("span");
      a.className = "k-flip-a";
      a.textContent = ch;
      const b = document.createElement("span");
      b.className = "k-flip-b";
      b.setAttribute("aria-hidden", "true");
      b.textContent = ch;
      wrap.append(a, b);
      frag.appendChild(wrap);
    }
    node.replaceWith(frag);
  }
}

/* ---------- 平滑滚动 ---------- */
function initSmoothScroll(): Lenis | null {
  if (reduce() || coarse()) return null;
  const lenis = new Lenis({ lerp: 0.06, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  document.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    const id = a.getAttribute("href") || "";
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target as HTMLElement, { offset: -70, duration: 1.1 });
  });
  return lenis;
}

/* ---------- 首页首屏电影感入场 ---------- */
function initHeroIntro() {
  const cl = document.documentElement.classList;
  const hero = document.querySelector<HTMLElement>(".kh");
  if (!hero) { cl.remove("kai-pre"); return; }
  const photo = hero.querySelector<HTMLElement>(".kh-photo");
  const img = photo?.querySelector<HTMLImageElement>("img");
  const names = Array.from(hero.querySelectorAll<HTMLElement>(".kh-name"));
  const meta = Array.from(hero.querySelectorAll<HTMLElement>(".kh-meta p, .kh-links li"));
  const topbar = document.querySelector<HTMLElement>(".kai-topbar");

  if (!photo || !img || !names.length || reduce()) { cl.remove("kai-pre"); return; }

  // 目标位置：先把 CSS 变换清掉再量
  const prev = photo.style.transform;
  photo.style.transform = "none";
  const rect = photo.getBoundingClientRect();
  photo.style.transform = prev;

  const chars = names.map((n) => splitMaskedChars(n));

  gsap.set(photo, { position: "fixed", left: 0, top: 0, width: "100vw", height: "100vh", margin: 0, x: 0, y: 0, rotation: 0, borderRadius: 0, zIndex: 80, boxShadow: "none" });
  gsap.set(img, { scale: 1.22 });
  gsap.set(chars.flat(), { yPercent: 112 });
  gsap.set(meta, { yPercent: 120, opacity: 0 });
  if (topbar) gsap.set(topbar, { yPercent: -120 });
  cl.remove("kai-pre");

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.to(img, { scale: 1, duration: 1.15, ease: "power2.out" }, 0.05)
    .to(photo, { left: rect.left, top: rect.top, width: rect.width, height: rect.height, rotation: 8, borderRadius: 12, boxShadow: "0 22px 60px rgba(18, 18, 26, .22)", duration: 0.9, ease: "power3.inOut" }, 1.2)
    .add(() => {
      gsap.set(photo, { clearProps: "position,left,top,width,height,margin,rotation,x,y,borderRadius,zIndex,boxShadow" });
      gsap.set(img, { clearProps: "transform" });
    }, 2.12)
    .to(chars[0] || [], { yPercent: 0, duration: 0.55, stagger: 0.08, ease: "power4.out" }, 1.85)
    .to(chars[1] || [], { yPercent: 0, duration: 0.55, stagger: 0.08, ease: "power4.out" }, 2.02)
    .to(meta, { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: "power2.out" }, 2.42)
    .to(topbar || [], { yPercent: 0, duration: 0.45, ease: "power2.out" }, 2.7);
}

/* ---------- 鼠标跟随预览图 ---------- */
function initFollow() {
  const links = Array.from(document.querySelectorAll<HTMLElement>("[data-preview]"));
  if (!links.length || coarse() || reduce()) return;
  const box = document.createElement("div");
  box.className = "k-follow";
  box.setAttribute("aria-hidden", "true");
  const img = document.createElement("img");
  img.alt = "";
  box.appendChild(img);
  document.body.appendChild(box);

  const xTo = gsap.quickTo(box, "x", { duration: 0.5, ease: "power3" });
  const yTo = gsap.quickTo(box, "y", { duration: 0.5, ease: "power3" });
  let active = false;
  let lx = innerWidth / 2, ly = innerHeight / 2;
  window.addEventListener("mousemove", (e) => {
    lx = e.clientX; ly = e.clientY;
    if (!active) return;
    xTo(lx - 88);
    yTo(ly - 190);
  }, { passive: true });

  links.forEach((a) => {
    a.addEventListener("mouseenter", () => {
      const src = a.dataset.preview;
      if (!src) return;
      if (img.getAttribute("src") !== src) img.src = src;
      active = true;
      gsap.set(box, { x: lx - 88, y: ly - 190 });
      gsap.to(box, { opacity: 1, scale: 1, rotation: -6, duration: 0.35, ease: "power2.out" });
    });
    a.addEventListener("mouseleave", () => {
      active = false;
      gsap.to(box, { opacity: 0, scale: 0.85, rotation: 4, duration: 0.25, ease: "power2.in" });
    });
  });
}

/* ---------- 滚动相关动效 ---------- */
function initScrollFx() {
  // 弧形边缘随滚动压平
  document.querySelectorAll<HTMLElement>(".kai-footer, .kai-curve, .kai-rounder").forEach((el) => {
    const start = getComputedStyle(el).getPropertyValue("--curve").trim() || `${Math.round(el.getBoundingClientRect().height)}px`;
    gsap.fromTo(el, { "--curve": start }, {
      "--curve": "0px", ease: "none",
      scrollTrigger: { trigger: el, start: "top 40%", end: "top -10%", scrub: 0.8 },
    });
  });

  // 通用上移淡入
  gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
    gsap.from(el, { y: 44, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
  });

  // 标题逐字上滑
  gsap.utils.toArray<HTMLElement>("[data-reveal-chars]").forEach((el) => {
    if (el.closest(".kh")) return;
    const chars = splitMaskedChars(el);
    if (!chars.length) return;
    gsap.set(chars, { yPercent: 112 });
    gsap.to(chars, { yPercent: 0, duration: 0.6, ease: "power4.out", stagger: 0.035, scrollTrigger: { trigger: el, start: "top 92%", once: true } });
  });

  // 文章列表卡片：逐个上浮 + 封面揭开
  gsap.utils.toArray<HTMLElement>(".post-feed .post-card").forEach((card, i) => {
    gsap.from(card, { y: 34, opacity: 0, duration: 0.8, delay: (i % 4) * 0.06, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 92%", once: true } });
    const cover = card.querySelector<HTMLElement>(".cover-link");
    if (cover) gsap.fromTo(cover, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 92%", once: true } });
  });
  gsap.utils.toArray<HTMLElement>(".post-feed .archive-intro, .post-feed .feed-tabs").forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 94%", once: true } });
  });

  // 文章列表卡片上方标题微动
  gsap.utils.toArray<HTMLElement>(".kw-card").forEach((card) => {
    const cover = card.querySelector<HTMLElement>(".kw-cover");
    const img = card.querySelector<HTMLElement>(".kw-cover img");
    const texts = card.querySelectorAll<HTMLElement>(".kw-meta, h3, p");
    if (cover) {
      gsap.fromTo(cover, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.05, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 86%", once: true } });
    }
    if (img) {
      gsap.fromTo(img, { scale: 1.25, filter: "blur(14px)" }, { scale: 1, filter: "blur(0px)", duration: 1.35, ease: "power3.out", clearProps: "filter,transform", scrollTrigger: { trigger: card, start: "top 86%", once: true } });
    }
    if (texts.length) {
      gsap.from(texts, { y: 26, opacity: 0, duration: 0.75, stagger: 0.06, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 84%", once: true } });
    }
  });

  // 摄影预览条轻微错位入场
  gsap.utils.toArray<HTMLElement>(".kg-item").forEach((item, i) => {
    gsap.from(item, { y: 36, opacity: 0, duration: 0.8, delay: (i % 6) * 0.05, ease: "power3.out", scrollTrigger: { trigger: ".kg-strip", start: "top 88%", once: true } });
  });

  // 关于页：文字逐字由灰变墨（随滚动）
  gsap.utils.toArray<HTMLElement>("[data-fill]").forEach((el) => {
    const chars = splitFillChars(el);
    if (!chars.length) return;
    const from = el.dataset.fillFrom || "#b9b4a6";
    const to = el.dataset.fillTo || "#12121a";
    gsap.set(chars, { color: from });
    gsap.to(chars, {
      color: to, ease: "none", duration: 0.4, stagger: 0.035,
      scrollTrigger: { trigger: el, start: el.dataset.fillStart || "top 82%", end: el.dataset.fillEnd || "bottom 52%", scrub: 0.7 },
    });
  });

  // 签名路径描绘
  gsap.utils.toArray<SVGPathElement>("[data-draw]").forEach((path) => {
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut", scrollTrigger: { trigger: path, start: "top 88%", once: true } });
  });

  // 文章正文逐段浮现
  gsap.utils.toArray<HTMLElement>(".article-detail .prose > p, .article-detail .prose > h2, .article-detail .prose > h3, .article-detail .prose > blockquote").forEach((el) => {
    gsap.from(el, { y: 22, opacity: 0, duration: 0.75, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 93%", once: true } });
  });

  // 图片入视口：轻微放大 + 去模糊，营造高级的“对焦”感
  gsap.utils.toArray<HTMLElement>(".intro-visual > img, .case-cover img, .case-gallery img, .more-photo img, .prose img").forEach((img) => {
    if (img.closest(".pg-grid") || reduce()) return;
    gsap.from(img, {
      opacity: 0, scale: 1.06, filter: "blur(12px)", duration: 1.1, ease: "power3.out",
      clearProps: "filter,transform",
      scrollTrigger: { trigger: img, start: "top 90%", once: true },
    });
  });

  // 图片视差
  gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
    gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // 摄影墙海报卡片：滚到视口时成批上浮
  const pgCards = gsap.utils.toArray<HTMLElement>(".pg-card");
  if (pgCards.length && !reduce()) {
    gsap.set(pgCards, { y: 34, opacity: 0 });
    ScrollTrigger.batch(pgCards, {
      start: "top 94%",
      onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: "power3.out", overwrite: true }),
    });
  }

  // 页脚大字入场
  const ft = document.querySelector<HTMLElement>(".kai-footer-title");
  if (ft) {
    const chars = splitMaskedChars(ft);
    gsap.set(chars, { yPercent: 112 });
    gsap.to(chars, { yPercent: 0, duration: 0.7, ease: "power4.out", stagger: 0.04, scrollTrigger: { trigger: ".kai-footer", start: "top 92%", once: true } });
  }
}

/* ---------- 顶部毛玻璃条：指针进入时放大、加厚模糊 ---------- */
function initBlurBar() {
  const bar = document.querySelector<HTMLElement>(".kai-blur");
  const top = document.querySelector<HTMLElement>(".kai-topbar");
  if (top) {
    const darks = [...document.querySelectorAll<HTMLElement>(".kai-statement, .more-works, .kai-footer")];
    const sync = () => {
      const y = 32;
      const onDark = darks.some(el => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
      top.classList.toggle("on-dark", onDark);
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }
  if (!bar || coarse()) return;
  let inside = false;
  window.addEventListener("pointermove", (e) => {
    const limit = inside ? bar.offsetHeight : 76;
    const hit = e.clientY <= limit;
    if (hit === inside) return;
    inside = hit;
    bar.classList.toggle("is-hover", hit);
  }, { passive: true });
  document.addEventListener("pointerleave", () => {
    if (!inside) return;
    inside = false;
    bar.classList.remove("is-hover");
  });
}

/* ---------- 卡片随鼠标轻微位移 ---------- */
function initCardTilt() {
  if (coarse() || reduce()) return;
  document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
    const target = card.querySelector<HTMLElement>(".kw-cover") || card;
    const xTo = gsap.quickTo(target, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(target, "y", { duration: 0.6, ease: "power3" });
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      xTo(((e.clientX - r.left) / r.width - 0.5) * 24);
      yTo(((e.clientY - r.top) / r.height - 0.5) * 18);
    }, { passive: true });
    card.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
  });
}

/* ---------- 链接翻字 / 菜单字符动画 ---------- */
function initMicro() {
  document.querySelectorAll<HTMLElement>("[data-kai-flip]").forEach(splitFlipText);
  // 菜单大链接英文首词进入 wrap，用于 hover 左移
  document.querySelectorAll<HTMLElement>(".kai-menu-nav a").forEach((a) => {
    const first = a.firstElementChild;
    if (first && !first.classList.contains("en-wrap")) first.classList.add("en-wrap");
  });
}

/** 等全站骨架屏淡出（kai:reveal）后再播放首屏/滚动动效，避免动画在骨架后面提前播完 */
function whenRevealed(fn: () => void) {
  const root = document.documentElement;
  const w = window as unknown as { __kaiRevealed?: boolean };
  if (w.__kaiRevealed || !root.classList.contains("kai-skel-on")) { fn(); return; }
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    window.removeEventListener("kai:reveal", run);
    fn();
  };
  window.addEventListener("kai:reveal", run);
  window.setTimeout(run, 4500);
}

export function initKaiMotion() {
  // 安全网：若脚本异常，稍后强制显示首屏内容
  window.setTimeout(() => document.documentElement.classList.remove("kai-pre"), 5200);
  try {
    initSmoothScroll();
    initMicro();
    initFollow();
    initCardTilt();
    initBlurBar();
    whenRevealed(() => {
      try {
        initHeroIntro();
        initScrollFx();
        requestAnimationFrame(() => ScrollTrigger.refresh());
      } catch (err) {
        document.documentElement.classList.remove("kai-pre");
        console.error("[kai-motion]", err);
      }
    });
    window.addEventListener("load", () => ScrollTrigger.refresh());
  } catch (err) {
    document.documentElement.classList.remove("kai-pre");
    console.error("[kai-motion]", err);
  }
}
