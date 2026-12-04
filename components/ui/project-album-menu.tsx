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

function formatTrackNo(index: number): string {
  return String(index + 1).padStart(2, "0");
}

const ROW_STYLES = [
  {
    button:
      "opacity-100 scale-100 border-white/60 shadow-[0_0_24px_rgba(255,255,255,0.14)]",
    bar: "h-6 bg-white",
    num: "text-white",
    icon: "text-white",
    title: "text-white font-semibold",
    tag: "text-white/75",
  },
  {
    button:
      "opacity-60 hover:opacity-85 focus-visible:opacity-95 scale-[0.985] border-white/15 hover:border-white/35",
    bar: "h-4 bg-white/35",
    num: "text-white/60",
    icon: "text-white/70 group-hover:text-white",
    title: "text-white/85 font-medium",
    tag: "text-white/55",
  },
  {
    button:
      "opacity-30 hover:opacity-70 focus-visible:opacity-95 scale-[0.97] border-white/10 hover:border-white/30",
    bar: "h-3 bg-white/20",
    num: "text-white/45",
    icon: "text-white/55 group-hover:text-white/90",
    title: "text-white/75 font-medium",
    tag: "text-white/45",
  },
] as const;

/**
 * 上下结构「音乐播放器」项目菜单：
 * - 上方：大面积当前选中项目展示面板（旋转黑胶标识、同心唱片纹视觉徽章、
 *   完整介绍、技术栈标签、GitHub / 在线试用真实 <a> 与 10 段可点曲目条）；
 * - 下方：竖向三行渐暗切换菜单（一次仅展示 3 项，第 1 项高亮、第 2/3 项逐级变暗并带底部渐隐遮罩），
 *   在菜单区域支持鼠标滚轮上下切歌、触屏滑切、点击直切以及方向键 / Home / End 键盘导航。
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
  const [dir, setDir] = useState<1 | -1>(1);
  const [switchSeq, setSwitchSeq] = useState(0);

  const menuRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const wheelAccRef = useRef(0);
  const wheelResetTimerRef = useRef(0);
  const lastSwitchAtRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const itemsLenRef = useRef(items.length);
  itemsLenRef.current = items.length;

  const stepTrack = (delta: 1 | -1, moveFocus = false) => {
    const len = itemsLenRef.current;
    if (len === 0) return;
    setDir(delta);
    setSwitchSeq((s) => s + 1);
    setActive((prev) => (((prev + delta) % len) + len) % len);
    if (moveFocus) {
      requestAnimationFrame(() => rowRefs.current[0]?.focus());
    }
  };

  const stepTrackRef = useRef(stepTrack);
  stepTrackRef.current = stepTrack;

  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      // 仅拦截菜单容器内的滚轮，不阻断页面其他区域的正常滚动
      e.preventDefault();
      const rawDy =
        e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * 300 : e.deltaY;
      if (Math.abs(rawDy) < 0.5) return;

      window.clearTimeout(wheelResetTimerRef.current);
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccRef.current = 0;
      }, 220);

      if (
        wheelAccRef.current !== 0 &&
        Math.sign(rawDy) !== Math.sign(wheelAccRef.current)
      ) {
        wheelAccRef.current = 0;
      }

      wheelAccRef.current += rawDy;

      if (Math.abs(wheelAccRef.current) >= 40) {
        const now = performance.now();
        if (now - lastSwitchAtRef.current >= 160) {
          lastSwitchAtRef.current = now;
          const delta: 1 | -1 = wheelAccRef.current > 0 ? 1 : -1;
          wheelAccRef.current = 0;
          stepTrackRef.current(delta);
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

  const selectTrack = (targetIdx: number, direction: 1 | -1, moveFocus = false) => {
    const normalized = ((targetIdx % items.length) + items.length) % items.length;
    if (normalized === safeIndex) return;
    setDir(direction);
    setSwitchSeq((s) => s + 1);
    setActive(normalized);
    if (moveFocus) {
      requestAnimationFrame(() => rowRefs.current[0]?.focus());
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
        selectTrack(0, -1, true);
        break;
      case "End":
        e.preventDefault();
        selectTrack(items.length - 1, 1, true);
        break;
      default:
        break;
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const startY = touchStartYRef.current;
    touchStartYRef.current = null;
    if (startY === null) return;
    const endY = e.changedTouches[0]?.clientY;
    if (typeof endY !== "number") return;
    const dy = endY - startY;
    if (Math.abs(dy) > 32) {
      stepTrack(dy < 0 ? 1 : -1);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      {/* 上方：被选中的项目大面积主展示面板 */}
      <Card
        className={cn(
          "group relative flex flex-col overflow-hidden [contain:content]",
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
        <div
          key={current.repo}
          className="album-stage-enter relative z-10 flex flex-col gap-6 p-6 sm:p-8"
        >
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

            {/* 右侧项目详情与操作入口 */}
            <div className="flex flex-1 flex-col gap-4" aria-live="polite">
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
              <div className="flex flex-wrap gap-2">
                {current.tags.map((tag) => (
                  <Badge key={tag} className={GLASS_TAG}>
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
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

          {/* 底部 10 段可点曲目跳转条：全曲目常驻 DOM 便于直达与无障碍索引 */}
          <div className="flex items-center gap-1.5 pt-1" role="group" aria-label={trackListLabel}>
            {items.map((item, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={item.repo}
                  type="button"
                  onClick={() => selectTrack(idx, idx >= safeIndex ? 1 : -1)}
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
      </Card>

      {/* 下方：竖向三行渐暗滚轮切歌菜单 */}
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
          className="relative select-none [touch-action:none]"
        >
          <div
            key={`${safeIndex}-${switchSeq}`}
            className={cn(
              "flex flex-col gap-2.5 playlist-fade-mask",
              switchSeq > 0 && (dir > 0 ? "playlist-shift-up" : "playlist-shift-down"),
            )}
          >
            {Array.from({ length: visibleCount }, (_, offset) => {
              const idx = (safeIndex + offset) % items.length;
              const item = items[idx];
              const RowIcon = getTrackIcon(item.repo);
              const isActive = offset === 0;
              const tone = ROW_STYLES[offset] ?? ROW_STYLES[2];

              return (
                <button
                  key={item.repo}
                  ref={(el) => {
                    rowRefs.current[offset] = el;
                  }}
                  type="button"
                  onClick={() => selectTrack(idx, 1)}
                  onKeyDown={handleRowKeyDown}
                  onPointerMove={trackSpotlight}
                  aria-pressed={isActive}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 [contain:content] glass-soft backdrop-blur-sm bg-black/40",
                    tone.button,
                  )}
                >
                  {/* 独立高亮层：防止 Safari/WebKit 降级规则覆盖第 1 项高亮态 */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-0 z-0 bg-white/[0.11] transition-opacity duration-300",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className="spotlight pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "w-1 shrink-0 rounded-full transition-all duration-300",
                        tone.bar,
                      )}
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

                  <div className="relative z-10 flex items-center gap-3 shrink-0">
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
