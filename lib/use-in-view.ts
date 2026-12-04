"use client";

/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

import { useEffect, useRef, useState } from "react";

let sharedObserver: IntersectionObserver | null = null;
const listeners = new WeakMap<Element, () => void>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === "undefined") return null;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          const notify = listeners.get(el);
          if (notify) {
            listeners.delete(el);
            sharedObserver?.unobserve(el);
            notify();
          }
        }
      },
      { threshold: 0 },
    );
  }
  return sharedObserver;
}

/**
 * 单例 IntersectionObserver 版「进入视口一次」钩子：所有揭示单元与入场块共用
 * 同一个模块级 IO 实例 + WeakMap 回调表，避免上百个节点各自创建观察器。
 * 语义：元素任一部分进入视口即触发（threshold 0）、结果锁存、滚出不回退；
 * 不支持 IO 时直接显示。
 */
export function useInViewOnce<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = getSharedObserver();
    if (!io) {
      setInView(true);
      return;
    }
    listeners.set(el, () => setInView(true));
    io.observe(el);
    return () => {
      listeners.delete(el);
      io.unobserve(el);
    };
  }, [inView]);

  return { ref, inView };
}
