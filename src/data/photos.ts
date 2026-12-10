import { withBase } from "../lib/urls";
import data from "./photos.json";

export interface Photo {
  id: string;
  src: string;
  thumb?: string;
  title: string;
  place?: string;
  date?: string;
  iso?: string;
  live?: string;
}

/** 照片墙数据来自 src/data/photos.json —— 可在 CMS 后台「摄影墙」里编辑 */
export const photos: Photo[] = (data.photos as Photo[])
  .slice()
  .sort((a, b) => (b.iso || "").localeCompare(a.iso || ""))
  .map((p, i) => ({
    ...p,
    id: p.id || `p${String(i + 1).padStart(2, "0")}`,
    src: withBase(p.src),
    thumb: p.thumb ? withBase(p.thumb) : p.src,
    live: p.live ? withBase(p.live) : "",
  }));
