/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

/**
 * 圆形填充的直径：取指针位置到按钮四个角的最大距离 ×2，保证铺满整个按钮。
 */
export function getCoverDiameter(
  width: number,
  height: number,
  x: number,
  y: number,
): number {
  return Math.ceil(
    2 *
      Math.max(
        Math.hypot(x, y),
        Math.hypot(width - x, y),
        Math.hypot(x, height - y),
        Math.hypot(width - x, height - y),
      ),
  );
}
