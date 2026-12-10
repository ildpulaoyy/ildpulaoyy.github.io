import { withBase } from "../lib/urls";

/**
 * 摄影墙照片清单
 * ------------------------------------------------------------------
 * 加照片：把图片放进 public/images/photos/ ，然后在这里加一条记录。
 * - src:     图片路径（相对站点根，会自动套上 /lyy-blog/ 前缀）
 * - title:   照片标题
 * - place:   拍摄地点（可选）
 * - date:    拍摄日期（可选）
 * - featured: 设为 true 会占两格，做视觉焦点（可选）
 * - span:    网格占位 wide / tall（可选）
 */
export interface Photo {
  src: string;
  title: string;
  place?: string;
  date?: string;
  featured?: boolean;
  span?: "wide" | "tall";
}

const raw: Photo[] = [
  {
    src: "/images/anime-cover-05.webp",
    title: "秋日暖阳",
    place: "风起时，叶落满肩",
    date: "2026 秋",
    featured: true,
  },
  {
    src: "/images/anime-cover-01.webp",
    title: "晚风与归途",
    place: "傍晚六点的街道",
  },
  {
    src: "/images/anime-cover-08.webp",
    title: "暮色渐浓",
    place: "黄昏收藏家",
    date: "2026",
  },
  {
    src: "/images/anime-cover-03.webp",
    title: "光落在窗台",
    place: "一个安静的午后",
  },
  {
    src: "/images/anime-cover-06.webp",
    title: "蓝色星期天",
    place: "慢下来的日子",
  },
  {
    src: "/images/anime-cover-02.webp",
    title: "街角一瞥",
    place: "偶然路过的风景",
  },
  {
    src: "/images/anime-cover-07.webp",
    title: "铁轨尽头",
    place: "去往远方",
  },
  {
    src: "/images/anime-cover-04.webp",
    title: "旧时光",
    place: "留给回忆的位置",
  },
];

export const photos: Photo[] = raw.map(p => ({ ...p, src: withBase(p.src) }));
