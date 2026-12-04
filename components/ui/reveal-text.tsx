"use client";

/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

import { useMemo, type CSSProperties, type ReactNode } from "react";
import { useInViewOnce } from "@/lib/use-in-view";
import { BLUR_UNIT_CAP, splitRevealUnits, type RevealUnit } from "@/lib/reveal-units";
import { cn } from "@/lib/utils";

export { BLUR_UNIT_CAP, splitRevealUnits, type RevealUnit };

function collectText(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  // 页脚是 `© {new Date().getFullYear()} ForJiang` 这种混合子节点
  if (Array.isArray(node)) return node.map(collectText).join("");
  return "";
}

type RevealTag = "h1" | "h2" | "p" | "span" | "div";

export interface RevealTextProps {
  /**
   * 任意子元素模式：数组里每个元素作为独立动画单元，不再拆字。
   * 用于标签徽章、按钮这类本身是组件的场景。
   */
  items?: ReactNode[];
  children?: ReactNode;
  className?: string;
  /** 渲染的 HTML 标签，默认 h2。 */
  as?: RevealTag;
  /** 进入视口前等待的秒数，用于和其它元素串成出场顺序。 */
  delay?: number;
  /** 每个单元的动画时长（秒）。 */
  duration?: number;
  /** 相邻单元的间隔（秒）。默认 0（整行同时揭示）；传入 > 0 时按字/词错峰。 */
  stagger?: number;
  /** 模糊强度（px）。单元数超过 BLUR_UNIT_CAP 时自动降为 0。 */
  blur?: number;
}

/**
 * 整行 / 逐字 / 逐块的模糊上浮揭示动画：由 CSS transition 驱动
 * （globals.css 的 .reveal-unit / .reveal-play），不用任何动画库。
 *
 * 默认 stagger = 0：整段文本作为单个单元同时过渡，避免长句逐字断句并显著
 * 减少 DOM 节点数；仅当显式传入 stagger > 0 时才按字/词错峰拆出独立 span。
 * 仍通过 splitRevealUnits 统计单元数以维持长文本（> BLUR_UNIT_CAP）自动关模糊。
 */
export default function RevealText({
  items,
  children,
  className,
  as = "h2",
  delay = 0,
  duration = 0.65,
  stagger = 0,
  blur = 10,
}: RevealTextProps) {
  const { ref, inView } = useInViewOnce<HTMLElement>();

  const rawText = items ? "" : collectText(children);
  const textUnits = useMemo(
    () => (items ? [] : splitRevealUnits(rawText)),
    [items, rawText],
  );
  const unitCount = items ? items.length : textUnits.length;
  const effBlur = unitCount > BLUR_UNIT_CAP ? 0 : blur;
  const usePerUnitStagger = stagger > 0;

  // span 是 inline，width:100% 会让浏览器把容器算成只有一行的宽度，
  // 里面的 inline-block 单元就会逐个换行，中文逐字直接竖排
  const isInline = as === "span";
  const Tag = as;
  const hostStyle = {
    "--reveal-delay": `${delay}s`,
    "--reveal-dur": `${duration}s`,
    "--reveal-stagger": `${stagger}s`,
    ...(effBlur > 0 ? { "--reveal-blur": `blur(${effBlur}px)` } : null),
  } as CSSProperties;

  return (
    <Tag
      ref={ref as never}
      className={cn(
        !isInline && "w-full",
        inView ? "reveal-play" : undefined,
        className,
      )}
      style={hostStyle}
    >
      {items ? (
        items.map((unit, i) => (
          <span
            key={i}
            className="reveal-unit"
            style={{ "--ri": usePerUnitStagger ? i : 0 } as CSSProperties}
          >
            {unit}
          </span>
        ))
      ) : usePerUnitStagger ? (
        textUnits.map((unit, i) => (
          <span
            key={i}
            className={cn("reveal-unit", unit.gap && "reveal-gap")}
            style={{ "--ri": i } as CSSProperties}
          >
            {unit.text}
          </span>
        ))
      ) : (
        <span className="reveal-unit" style={{ "--ri": 0 } as CSSProperties}>
          {children}
        </span>
      )}
    </Tag>
  );
}
