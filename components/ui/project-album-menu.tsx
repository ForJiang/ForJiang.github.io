"use client";

/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import {
  Binary,
  Box,
  Camera,
  ChevronDown,
  ChevronUp,
  Code2,
  Disc3,
  ExternalLink,
  Github,
  Globe,
  Lock,
  MessageCircle,
  Mic,
  Mouse,
  PenTool,
  ShieldCheck,
  Terminal,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import OriginButton from "@/components/ui/origin-button";
import { formatTrackNo, stepTrackIndex } from "@/lib/projects";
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
  scrollHint: string;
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
  ["/MomoTalk", MessageCircle],
];

function getTrackIcon(repo: string): LucideIcon {
  const matched = REPO_ICONS.find(([suffix]) => repo.endsWith(suffix));
  return matched ? matched[1] : Code2;
}

const ROW_STYLES = [
  {
    button: "opacity-100 border-white/60 bg-white/[0.11]",
    bar: "h-6 bg-white",
    num: "text-white",
    icon: "text-white",
    title: "text-white font-semibold",
    tag: "text-white/75",
  },
  {
    button:
      "opacity-65 hover:opacity-90 focus-visible:opacity-100 border-white/15 bg-black/50 hover:border-white/35",
    bar: "h-4 bg-white/35",
    num: "text-white/60",
    icon: "text-white/70 group-hover:text-white",
    title: "text-white/85 font-medium",
    tag: "text-white/55",
  },
  {
    button:
      "opacity-35 hover:opacity-75 focus-visible:opacity-100 border-white/10 bg-black/40 hover:border-white/30",
    bar: "h-3 bg-white/20",
    num: "text-white/45",
    icon: "text-white/55 group-hover:text-white/90",
    title: "text-white/75 font-medium",
    tag: "text-white/45",
  },
] as const;

/**
 * 上下结构「音乐播放器」项目菜单：
 * - 上方：大面积当前选中项目展示面板（固定高度骨架 + 原位更新，避免切歌卸载重排与卡顿）；
 * - 下方：竖向三行渐暗切换菜单（固定 3 个槽位原位更新、不嵌套多层 backdrop-blur，
 *   支持鼠标滚轮上下切歌、触屏滑切、点击直切以及方向键 / Home / End 键盘导航）。
 */
export default function ProjectAlbumMenu({
  items,
  demoCta,
  prevLabel,
  nextLabel,
  nowPlayingLabel,
  trackListLabel,
  scrollHint,
}: ProjectAlbumMenuProps) {
  const [active, setActive] = useState(0);

  const menuRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const wheelAccRef = useRef(0);
  const wheelResetTimerRef = useRef(0);
  const lastSwitchAtRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const itemsLenRef = useRef(items.length);
  itemsLenRef.current = items.length;
  const activeRef = useRef(0);
  activeRef.current = items.length > 0 ? ((active % items.length) + items.length) % items.length : 0;

  const stepTrack = (delta: 1 | -1, moveFocus = false, wrap = true) => {
    const len = itemsLenRef.current;
    if (len === 0) return;
    setActive((prev) => {
      const normalized = ((prev % len) + len) % len;
      return stepTrackIndex(normalized, delta, len, wrap);
    });
    if (moveFocus) {
      rowRefs.current[0]?.focus();
    }
  };

  const stepTrackRef = useRef(stepTrack);
  stepTrackRef.current = stepTrack;

  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const len = itemsLenRef.current;
      if (len <= 1) return;
      const rawDy =
        e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * 300 : e.deltaY;
      if (Math.abs(rawDy) < 0.5) return;

      // 首项继续上滚或末项继续下滚时放行页面自然滚动，不卡死在项目板块内
      const cur = activeRef.current;
      if ((cur === 0 && rawDy < 0) || (cur === len - 1 && rawDy > 0)) {
        wheelAccRef.current = 0;
        return;
      }

      e.preventDefault();

      window.clearTimeout(wheelResetTimerRef.current);
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccRef.current = 0;
      }, 200);

      if (
        wheelAccRef.current !== 0 &&
        Math.sign(rawDy) !== Math.sign(wheelAccRef.current)
      ) {
        wheelAccRef.current = 0;
      }

      wheelAccRef.current += rawDy;

      if (Math.abs(wheelAccRef.current) >= 36) {
        const now = performance.now();
        if (now - lastSwitchAtRef.current >= 90) {
          lastSwitchAtRef.current = now;
          const delta: 1 | -1 = wheelAccRef.current > 0 ? 1 : -1;
          wheelAccRef.current = 0;
          stepTrackRef.current(delta, false, false);
        } else {
          // 冷却期内清空余量，避免触控板一次惯性滑动连跳多首
          wheelAccRef.current = 0;
        }
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(wheelResetTimerRef.current);
    };
  }, []);

  if (items.length === 0) return null;

  const safeIndex = ((active % items.length) + items.length) % items.length;
  const current = items[safeIndex];
  const ActiveIcon = getTrackIcon(current.repo);
  const visibleCount = Math.min(3, items.length);

  const selectTrack = (targetIdx: number, moveFocus = false) => {
    const normalized = ((targetIdx % items.length) + items.length) % items.length;
    if (normalized === safeIndex) return;
    setActive(normalized);
    if (moveFocus) {
      rowRefs.current[0]?.focus();
    }
  };

  const handleRowKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case "ArrowDown":
      case "ArrowRight":
        e.preventDefault();
        stepTrack(1, true);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        e.preventDefault();
        stepTrack(-1, true);
        break;
      case "Home":
        e.preventDefault();
        selectTrack(0, true);
        break;
      case "End":
        e.preventDefault();
        selectTrack(items.length - 1, true);
        break;
      default:
        break;
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // 纵向滑动交由浏览器滚动页面（pan-y），水平轻扫用于切歌
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) {
      stepTrack(dx < 0 ? 1 : -1);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      {/* 上方：被选中的项目大面积主展示面板（保持节点常驻原位更新，不重挂载） */}
      <Card
        className={cn(
          "group album-card-static relative flex flex-col overflow-hidden [contain:content]",
          GLASS_CARD,
        )}
        onPointerMove={trackSpotlight}
      >
        <span
          aria-hidden="true"
          className="spotlight pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* 顶栏：旋转黑胶标识 + 曲目编号 + 上一首/下一首 */}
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
              onClick={() => stepTrack(-1)}
              aria-label={prevLabel}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepTrack(1)}
              aria-label={nextLabel}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 主展示区内容 */}
        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row gap-6 md:items-center">
            {/* 左侧唱片封套视觉徽章 */}
            <div
              aria-hidden="true"
              className="relative h-44 sm:h-48 md:w-64 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.08] via-black/60 to-black/85 flex items-center justify-center"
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

            {/* 右侧项目详情与操作入口：min-h 稳住主卡高度，防止切歌时下方菜单上下抖动 */}
            <div className="flex flex-1 flex-col justify-between gap-4 md:min-h-[14rem]" aria-live="polite">
              <div className="space-y-3">
                <h3
                  className={cn(
                    "text-2xl sm:text-3xl font-bold tracking-tight text-white",
                    TEXT_SHADOW,
                  )}
                >
                  {current.name}
                </h3>
                <p className={cn("text-sm sm:text-base text-white/80", BODY_SHADOW)}>
                  {current.desc}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {current.tags.map((tag) => (
                    <Badge key={tag} className={GLASS_TAG}>
                      {tag}
                    </Badge>
                  ))}
                </div>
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
              </div>
            </div>
          </div>

          {/* 底部全曲目可点跳转条：常驻 DOM 便于直达与无障碍索引 */}
          <div className="flex items-center gap-1.5 pt-1" role="group" aria-label={trackListLabel}>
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
                    "h-1.5 flex-1 rounded-full transition-[background-color] duration-150",
                    isCurrent
                      ? "bg-white"
                      : "bg-white/20 hover:bg-white/45",
                  )}
                />
              );
            })}
          </div>
        </div>
      </Card>

      {/* 下方：竖向三行渐暗滚轮切歌菜单（3 个常驻槽位原位更新，避免 mask 下重分配 backdrop-blur 层） */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3 px-1">
          <span className="text-xs font-medium tracking-widest uppercase text-white/60">
            {trackListLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-white/50">
            <Mouse className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{scrollHint}</span>
          </span>
        </div>

        <div
          ref={menuRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative select-none [touch-action:pan-y]"
        >
          <div className="flex flex-col gap-2.5 playlist-fade-mask">
            {Array.from({ length: visibleCount }, (_, offset) => {
              const idx = (safeIndex + offset) % items.length;
              const item = items[idx];
              const RowIcon = getTrackIcon(item.repo);
              const isActive = offset === 0;
              const tone = ROW_STYLES[offset] ?? ROW_STYLES[2];

              return (
                <button
                  key={offset}
                  ref={(el) => {
                    rowRefs.current[offset] = el;
                  }}
                  type="button"
                  onClick={() => selectTrack(idx)}
                  onKeyDown={handleRowKeyDown}
                  aria-pressed={isActive}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "group relative flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-left transition-[opacity,border-color,background-color] duration-150",
                    tone.button,
                  )}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={cn("w-1 shrink-0 rounded-full", tone.bar)}
                    />
                    <span className={cn("font-mono text-xs shrink-0", tone.num)}>
                      {formatTrackNo(idx)}
                    </span>
                    <RowIcon
                      className={cn("h-4 w-4 shrink-0 transition-colors", tone.icon)}
                      aria-hidden="true"
                    />
                    <span className={cn("truncate text-sm sm:text-base", tone.title)}>
                      {item.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={cn("hidden sm:inline font-mono text-xs", tone.tag)}>
                      {item.tags[0]}
                    </span>
                    {isActive && (
                      <span className="album-eq" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
