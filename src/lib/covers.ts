import { withBase } from "./urls";
import { photos } from "../data/photos";

/**
 * 文章封面池：只从「初音未来」与「实况 01…」这些照片里取。
 * 按文章从新到旧的名次稳定分配，首页、文章列表与文章详情保持同一张封面。
 * 前 5 篇保持 实况 01—05（与首页一致），第 11 篇起穿插初音未来与「初音的夏天」。
 */
const live = photos
  .filter(p => /^实况\s*\d+$/.test(p.title))
  .slice()
  .sort((a, b) => (Number(a.title.replace(/\D/g, "")) || 0) - (Number(b.title.replace(/\D/g, "")) || 0));
const miku = withBase("/images/hero-miku.webp");
const mikuSummer = photos.find(p => p.title === "初音的夏天")?.src || miku;

export const coverPool: string[] = [];
live.forEach((p, i) => {
  if (i === 10) coverPool.push(miku);
  if (i === 17) coverPool.push(mikuSummer);
  coverPool.push(p.src);
});
if (!coverPool.length) coverPool.push(miku);

export function coverAt(index: number): string {
  const n = coverPool.length;
  return coverPool[((index % n) + n) % n];
}
