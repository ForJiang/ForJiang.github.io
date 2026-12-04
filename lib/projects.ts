/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

export interface ProjectMeta {
  id: string;
  repo: string;
  demo: string;
}

/**
 * 11 个实战项目的单一事实源（仓库与在线地址），避免在四门语言字典里重复维护 URL。
 * 顺序与图标映射、曲目编号严格对齐。
 */
export const PROJECT_METAS = [
  {
    id: "rvc-sound-clone",
    repo: "https://github.com/ForJiang/rvc-sound-clone",
    demo: "https://forjiang.github.io/rvc-sound-clone/",
  },
  {
    id: "image-metadata-cleaner",
    repo: "https://github.com/ForJiang/image-metadata-cleaner",
    demo: "https://forjiang.github.io/image-metadata-cleaner/",
  },
  {
    id: "forjiang-hello",
    repo: "https://github.com/ForJiang/forjiang-hello",
    demo: "https://forjiang.github.io/forjiang-hello/",
  },
  {
    id: "image-to-splat",
    repo: "https://github.com/ForJiang/image-to-splat",
    demo: "https://forjiang.github.io/image-to-splat/",
  },
  {
    id: "function-grapher",
    repo: "https://github.com/ForJiang/function-grapher",
    demo: "https://forjiang.github.io/function-grapher/",
  },
  {
    id: "forjiang-crypto",
    repo: "https://github.com/ForJiang/forjiang-crypto",
    demo: "https://forjiang.github.io/forjiang-crypto/",
  },
  {
    id: "time",
    repo: "https://github.com/ForJiang/time",
    demo: "https://forjiang.github.io/time/",
  },
  {
    id: "arcam",
    repo: "https://github.com/ForJiang/arcam",
    demo: "https://forjiang.github.io/arcam/",
  },
  {
    id: "AL-1S",
    repo: "https://github.com/ForJiang/AL-1S",
    demo: "https://forjiang.github.io/AL-1S/",
  },
  {
    id: "token",
    repo: "https://github.com/ForJiang/token",
    demo: "https://forjiang.github.io/token/",
  },
  {
    id: "MomoTalk",
    repo: "https://github.com/ForJiang/MomoTalk",
    demo: "https://forjiang.github.io/momotalk",
  },
] as const satisfies readonly ProjectMeta[];

/** 将 0-based 曲目索引格式化为两位曲目号（如 01、11）。 */
export function formatTrackNo(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/**
 * 计算步进后的曲目索引：wrap=true 用于按钮/键盘循环切歌，wrap=false 用于滚轮边缘停靠。
 */
export function stepTrackIndex(
  current: number,
  delta: 1 | -1,
  total: number,
  wrap = true,
): number {
  if (total <= 0) return 0;
  const next = current + delta;
  if (wrap) return ((next % total) + total) % total;
  return Math.max(0, Math.min(total - 1, next));
}
