import { withBase } from "../lib/urls";

/**
 * 摄影墙照片清单
 * ------------------------------------------------------------------
 * 加照片：把大图放进 public/images/photos/、缩略图放进 thumb/，
 *        然后在这里加一条记录。路径会自动套上 /lyy-blog/ 前缀。
 * - src:     大图路径（点开灯箱时看）
 * - thumb:   缩略图路径（网格里显示，建议 600px 宽 WebP）
 * - title:   照片标题
 * - place:   拍摄地点 / 一句话描述（可选）
 * - date:    时间（可选）
 * - featured: 占两格做焦点（可选）
 */
export interface Photo {
  src: string;
  thumb?: string;
  title: string;
  place?: string;
  date?: string;
  featured?: boolean;
  span?: "wide" | "tall";
}

const raw: Photo[] = [
  {
    src: "/images/photos/stream.jpg",
    thumb: "/images/photos/thumb/stream.webp",
    title: "溪畔",
    place: "山间小溪，落满秋叶",
    date: "2025 秋",
  },
  {
    src: "/images/photos/roots.jpg",
    thumb: "/images/photos/thumb/roots.webp",
    title: "树与之",
    place: "树根旁的石头",
    date: "2025 秋",
  },
  {
    src: "/images/photos/ginkgo.jpg",
    thumb: "/images/photos/thumb/ginkgo.webp",
    title: "一碗秋色",
    place: "碗里的银杏果",
    date: "2025 秋",
  },
  {
    src: "/images/photos/cosplay.jpg",
    thumb: "/images/photos/thumb/cosplay.webp",
    title: "光影里的角色",
    place: "摄影棚的一束光",
    date: "2025 冬",
  },
  {
    src: "/images/photos/building.jpg",
    thumb: "/images/photos/thumb/building.webp",
    title: "街角",
    place: "夜色中的建筑",
    date: "2025 冬",
  },
  {
    src: "/images/photos/grass.jpg",
    thumb: "/images/photos/thumb/grass.webp",
    title: "晴空与草地",
    place: "一棵树，一片蓝天",
    date: "2026 春",
  },
  {
    src: "/images/photos/lips.jpg",
    thumb: "/images/photos/thumb/lips.webp",
    title: "一点红",
    place: "唇间",
    date: "",
  },
  {
    src: "/images/photos/selfie.jpg",
    thumb: "/images/photos/thumb/selfie.webp",
    title: "此刻",
    place: "戴着眼镜的自己",
    date: "2026",
  },
  {
    src: "/images/photos/talk.jpg",
    thumb: "/images/photos/thumb/talk.webp",
    title: "台上",
    place: "一次分享",
    date: "2026 春",
  },
  {
    src: "/images/photos/tree.jpg",
    thumb: "/images/photos/thumb/tree.webp",
    title: "老树",
    place: "缠着红丝带的树",
    date: "2026 春",
  },
  {
    src: "/images/photos/cat-orange.jpg",
    thumb: "/images/photos/thumb/cat-orange.webp",
    title: "橘猫",
    place: "午后的橘猫",
    date: "2026 春",
  },
  {
    src: "/images/photos/portrait.jpg",
    thumb: "/images/photos/thumb/portrait.webp",
    title: "夜晚的肖像",
    place: "黑衣与霓虹",
    date: "2025 冬",
  },
  {
    src: "/images/photos/sky.jpg",
    thumb: "/images/photos/thumb/sky.webp",
    title: "蓝天绿地",
    place: "云很低，天很蓝",
    date: "2026 夏",
  },
  {
    src: "/images/photos/sun.jpg",
    thumb: "/images/photos/thumb/sun.webp",
    title: "穿过树梢的光",
    place: "阳光与光晕",
    date: "2026 夏",
  },
  {
    src: "/images/photos/flowers.jpg",
    thumb: "/images/photos/thumb/flowers.webp",
    title: "热烈",
    place: "一丛红花",
    date: "2026 春",
  },
  {
    src: "/images/photos/river.jpg",
    thumb: "/images/photos/thumb/river.webp",
    title: "河与城",
    place: "水边的傍晚",
    date: "2026 春",
  },
  {
    src: "/images/photos/sunset.jpg",
    thumb: "/images/photos/thumb/sunset.webp",
    title: "日落大道",
    place: "橘色的黄昏",
    date: "2026 春",
  },
  {
    src: "/images/photos/lotus.jpg",
    thumb: "/images/photos/thumb/lotus.webp",
    title: "荷叶",
    place: "一池清凉",
    date: "2026 夏",
  },
  {
    src: "/images/photos/autumn.jpg",
    thumb: "/images/photos/thumb/autumn.webp",
    title: "秋日公园",
    place: "红叶正好",
    date: "2025 秋",
  },
  {
    src: "/images/photos/pig.jpg",
    thumb: "/images/photos/thumb/pig.webp",
    title: "小猪",
    place: "掌心的玩偶",
    date: "2026",
  },
  {
    src: "/images/photos/cat-white.jpg",
    thumb: "/images/photos/thumb/cat-white.webp",
    title: "白猫",
    place: "窗边的白猫",
    date: "2026 春",
  },
];

export const photos: Photo[] = raw.map(p => ({
  ...p,
  src: withBase(p.src),
  thumb: p.thumb ? withBase(p.thumb) : undefined,
}));
