/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * 站点对 shadcn Button 的唯一用法是页脚的图标入口（ghost + icon），因此不再
 * 需要 cva 变体系统：default / secondary 变体与 default 尺寸从未用过，它们的
 * 类字符串却会被 Tailwind 扫进产物 CSS。
 * 全部收敛成一组固定样式，连 cva 依赖也一并省掉（badge 同步简化后整个依赖
 * 就移除了）。支持可选 href 渲染为真实 <a>（可中键新标签、外链自带 noopener）。
 * 焦点描边走 globals.css 的全站统一白色描边。
 */
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string;
};

const BUTTON_BASE =
  "inline-flex h-10 w-10 items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50";

const Button = React.forwardRef<HTMLElement, ButtonProps>(
  ({ className, href, ...props }, ref) => {
    if (href) {
      const isMailto = href.startsWith("mailto:");
      return (
        <a
          className={cn(BUTTON_BASE, className)}
          href={href}
          target={isMailto ? undefined : "_blank"}
          rel={isMailto ? undefined : "noopener noreferrer"}
          ref={ref as React.Ref<HTMLAnchorElement>}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        />
      );
    }
    return (
      <button
        className={cn(BUTTON_BASE, className)}
        ref={ref as React.Ref<HTMLButtonElement>}
        type={props.type ?? "button"}
        {...props}
      />
    );
  },
);
Button.displayName = "Button"

export { Button }
