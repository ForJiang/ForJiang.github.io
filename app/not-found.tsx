"use client";

/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

import Link from "next/link";
import { LanguageProvider, useLanguage } from "@/components/language-context";

function NotFoundContent() {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#0a0a0c] px-6 text-center text-white">
      <p className="text-6xl font-bold tracking-tight sm:text-7xl">404</p>
      <div className="space-y-2">
        <h1 className="text-xl font-semibold sm:text-2xl">{t.notFound.title}</h1>
        <p className="text-sm text-white/60 sm:text-base">{t.notFound.desc}</p>
      </div>
      <Link
        href="/"
        className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
      >
        {t.notFound.backHome}
      </Link>
    </div>
  );
}

/**
 * 自定义 404 页。App Router 静态导出下，未匹配路径由 Pages 返回本页
 * （out/404.html）。使用站点深色主题与四语状态保持体感一致。
 */
export default function NotFound() {
  return (
    <LanguageProvider>
      <NotFoundContent />
    </LanguageProvider>
  );
}
