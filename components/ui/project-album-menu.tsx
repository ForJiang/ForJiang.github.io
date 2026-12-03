"use client";

/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

import { useRef, useState, type KeyboardEvent } from "react";
import {
  Binary,
  Box,
  Camera,
  Code2,
  Disc3,
  ExternalLink,
  Github,
  Globe,
  Lock,
  Mic,
  PenTool,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Terminal,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import OriginButton from "@/components/ui/origin-button";
import { BODY_SHADOW, GLASS_CARD, GLASS_TAG, TEXT_SHADOW, trackSpotlight } from "@/lib/ui-kit";
import { cn } from "@/lib/utils";

export interface ProjectAlbumItem {
  name: string;
  desc: string;
  tags: readonly string[];
  repo: string;
  demo: string;
}

interface ProjectAlbumMenuProps {
  items: readonly ProjectAlbumItem[];
  demoCta: string;
  prevLabel: string;
  nextLabel: string;
  nowPlayingLabel: string;
  trackListLabel: string;
}

const REPO_ICONS: Array<[string, LucideIcon]> = [
  ["/rvc-sound-clone", Mic],
  ["/image-metadata-cleaner", ShieldCheck],
  ["/forjiang-hello", PenTool],
  ["/image-to-splat", Box],
  ["/function-grapher", TrendingUp],
  ["/forjiang-crypto", Lock],
  ["/time", Globe],
  ["/arcam", Camera],
  ["/AL-1S", Terminal],
  ["/token", Binary],
];

function getTrackIcon(repo: string): LucideIcon {
  const matched = REPO_ICONS.find(([suffix]) => repo.endsWith(suffix));
  return matched ? matched[1] : Code2;
}

function formatTrackNo(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/**
 * 音乐专辑切歌风格九宫格项目菜单：
 * - 左侧（桌面端）为「正在播放」专辑主舞台：黑胶盘旋转标识、动态曲目封面视觉、
 *   完整介绍、技术栈标签、GitHub / 演示真实 <a> 按钮与分曲进度条；
 * - 右侧为 3×3 九宫格曲目菜单（第 10 项在 3 列布局末行自然跨栏收尾），支持点击
 *   切歌、上下曲按钮与方向键 / Home / End 键盘导航。
 */
export default function ProjectAlbumMenu({
  items,
  demoCta,
  prevLabel,
  nextLabel,
  nowPlayingLabel,
  trackListLabel,
}: ProjectAlbumMenuProps) {
  const [active, setActive] = useState(0);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);

  if (items.length === 0) return null;

  const safeIndex = ((active % items.length) + items.length) % items.length;
  const current = items[safeIndex];
  const ActiveIcon = getTrackIcon(current.repo);

  const selectTrack = (targetIdx: number, moveFocus = false) => {
    const normalized = ((targetIdx % items.length) + items.length) % items.length;
    setActive(normalized);
    if (moveFocus) {
      tileRefs.current[normalized]?.focus();
    }
  };

  const handleTileKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const cols = 3;
    let next: number | null = null;
    switch (e.key) {
      case "ArrowRight":
        next = idx + 1;
        break;
      case "ArrowLeft":
        next = idx - 1;
        break;
      case "ArrowDown":
        next = idx + cols < items.length ? idx + cols : idx % cols;
        break;
      case "ArrowUp":
        if (idx - cols >= 0) {
          next = idx - cols;
        } else {
          const col = idx % cols;
          const lastInCol =
            items.length - 1 - (((items.length - 1 - col) % cols + cols) % cols);
          next = lastInCol >= 0 ? lastInCol : items.length - 1;
        }
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = items.length - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    selectTrack(next, true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Now Playing 专辑主舞台 */}
      <div className="lg:col-span-5 flex flex-col">
        <Card
          className={cn(
            "group relative h-full flex flex-col overflow-hidden [contain:content]",
            GLASS_CARD,
          )}
          onPointerMove={trackSpotlight}
        >
          <span
            aria-hidden="true"
            className="spotlight pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />

          {/* 播放器顶栏：黑胶标识 + 曲目编号 + 上一首/下一首 */}
          <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <Disc3
                className="h-4 w-4 shrink-0 text-white/85 album-disc-spin"
                aria-hidden="true"
              />
              <span className="truncate text-xs font-medium tracking-widest uppercase text-white/75">
                {nowPlayingLabel}
              </span>
              <span className="shrink-0 font-mono text-xs text-white/45">
                {formatTrackNo(safeIndex)} / {formatTrackNo(items.length - 1)}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => selectTrack(safeIndex - 1)}
                aria-label={prevLabel}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => selectTrack(safeIndex + 1)}
                aria-label={nextLabel}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 切歌动画舞台（随曲目 repo 切换触发 .album-stage-enter） */}
          <div
            key={current.repo}
            className="album-stage-enter relative z-10 flex flex-1 flex-col justify-between p-6 gap-5"
          >
            {/* 专辑封面视窗：同心黑胶纹 + 领域图标 + 跳动均衡器 */}
            <div
              aria-hidden="true"
              className="relative h-44 sm:h-48 w-full overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.08] via-black/60 to-black/85 flex items-center justify-center"
            >
              <div className="pointer-events-none absolute h-56 w-56 rounded-full border border-white/[0.06]" />
              <div className="pointer-events-none absolute h-40 w-40 rounded-full border border-white/[0.09]" />
              <div className="pointer-events-none absolute h-28 w-28 rounded-full border border-white/[0.12]" />
              <span className="pointer-events-none absolute right-4 top-3 select-none font-mono text-5xl font-bold tracking-tighter text-white/[0.08]">
                {formatTrackNo(safeIndex)}
              </span>

              <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-black/65 shadow-[0_0_40px_rgba(255,255,255,0.12)]">
                <ActiveIcon className="h-9 w-9 text-white" />
              </div>

              <div className="absolute bottom-3 left-3.5 flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-2.5 py-1">
                <span className="album-eq">
                  <span />
                  <span />
                  <span />
                </span>
                <span className="font-mono text-[11px] text-white/75">
                  {current.tags[0]}
                </span>
              </div>
            </div>

            {/* 曲目详情（aria-live 播报当前切换项目） */}
            <div className="flex flex-1 flex-col gap-3.5" aria-live="polite">
              <h3 className={cn("text-2xl font-bold tracking-tight text-white", TEXT_SHADOW)}>
                {current.name}
              </h3>
              <p className={cn("text-sm sm:text-base text-white/80 flex-1", BODY_SHADOW)}>
                {current.desc}
              </p>
              <div className="flex flex-wrap gap-2">
                {current.tags.map((tag) => (
                  <Badge key={tag} className={GLASS_TAG}>
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* 外链按钮与底部 10 段可点曲目进度条 */}
            <div className="space-y-4 pt-1">
              <div className="flex flex-wrap gap-3">
                <OriginButton tone="glass" href={current.repo} className="h-9 px-3.5 text-xs">
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                </OriginButton>
                <OriginButton tone="glass" href={current.demo} className="h-9 px-3.5 text-xs">
                  <ExternalLink className="h-4 w-4" />
                  <span>{demoCta}</span>
                </OriginButton>
              </div>

              <div className="flex items-center gap-1.5" role="group" aria-label={trackListLabel}>
                {items.map((item, idx) => {
                  const isCurrent = idx === safeIndex;
                  return (
                    <button
                      key={item.repo}
                      type="button"
                      onClick={() => selectTrack(idx)}
                      aria-label={`${formatTrackNo(idx)} ${item.name}`}
                      aria-current={isCurrent ? "true" : undefined}
                      className={cn(
                        "h-1.5 flex-1 rounded-full transition-all duration-300",
                        isCurrent
                          ? "bg-white shadow-[0_0_10px_rgba(255,255,255,0.65)]"
                          : "bg-white/20 hover:bg-white/45",
                      )}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* 九宫格专辑切歌菜单 */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="mb-3 flex items-center justify-between px-1">
          <span className="text-xs font-medium tracking-widest uppercase text-white/60">
            {trackListLabel}
          </span>
          <span className="font-mono text-xs text-white/40" aria-hidden="true">
            ← ↑ ↓ →
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 flex-1">
          {items.map((item, idx) => {
            const isActive = idx === safeIndex;
            const TileIcon = getTrackIcon(item.repo);
            const isSingleTailRow = items.length % 3 === 1 && idx === items.length - 1;

            return (
              <button
                key={item.repo}
                ref={(el) => {
                  tileRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => selectTrack(idx)}
                onKeyDown={(e) => handleTileKeyDown(e, idx)}
                onPointerMove={trackSpotlight}
                aria-pressed={isActive}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "group relative flex text-left overflow-hidden rounded-2xl border p-4 transition-all duration-300 [contain:content] glass-soft backdrop-blur-sm bg-black/40",
                  isSingleTailRow
                    ? "col-span-2 sm:col-span-3 flex-row items-center justify-between gap-4 min-h-[5.5rem]"
                    : "flex-col justify-between gap-3 min-h-[8.5rem] sm:min-h-[9.5rem]",
                  isActive
                    ? "border-white/65 shadow-[0_0_24px_rgba(255,255,255,0.14)]"
                    : "border-white/15 hover:border-white/35",
                )}
              >
                {/* 选中亮层：独立 overlay 不受 WebKit 降级底色规则覆写 */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 z-0 transition-opacity duration-300 bg-white/[0.11]",
                    isActive ? "opacity-100" : "opacity-0",
                  )}
                />
                <span
                  aria-hidden="true"
                  className="spotlight pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                {isSingleTailRow ? (
                  <>
                    <div className="relative z-10 flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          "font-mono text-xs shrink-0",
                          isActive ? "text-white" : "text-white/45",
                        )}
                      >
                        {formatTrackNo(idx)}
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06]">
                        <TileIcon
                          className={cn(
                            "h-4 w-4 transition-colors",
                            isActive ? "text-white" : "text-white/70 group-hover:text-white",
                          )}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-white truncate">
                        {item.name}
                      </span>
                    </div>
                    <div className="relative z-10 flex items-center gap-3 shrink-0">
                      <Badge className={cn(GLASS_TAG, "hidden sm:inline-flex text-[11px]")}>
                        {item.tags[0]}
                      </Badge>
                      {isActive && (
                        <span className="album-eq" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="relative z-10 flex w-full items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "font-mono text-xs",
                            isActive ? "text-white" : "text-white/45",
                          )}
                        >
                          {formatTrackNo(idx)}
                        </span>
                        <TileIcon
                          className={cn(
                            "h-4 w-4 transition-colors",
                            isActive ? "text-white" : "text-white/65 group-hover:text-white",
                          )}
                          aria-hidden="true"
                        />
                      </div>
                      {isActive && (
                        <span className="album-eq" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      )}
                    </div>

                    <div className="relative z-10 space-y-1.5">
                      <div className="text-sm sm:text-base font-semibold text-white leading-snug line-clamp-2">
                        {item.name}
                      </div>
                      <div className="truncate font-mono text-[11px] text-white/55">
                        {item.tags[0]}
                      </div>
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
