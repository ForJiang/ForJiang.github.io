import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8");

test("注水一致性契约：layout.tsx 与 language-context.tsx 首帧同为 en", () => {
  const layout = read("app/layout.tsx");
  const langCtx = read("components/language-context.tsx");
  assert.match(layout, /<html\s+lang="en">/);
  assert.match(langCtx, /useState<Lang>\("en"\)/);
});

test("Tailwind content 必须扫描 lib/ 以防共享类名被裁", () => {
  const tw = read("tailwind.config.ts");
  assert.match(tw, /["']\.\/lib\/\*\*\/\*\.[^"']+["']/);
});

test("G-1 / G-6 防回归：RevealText 默认 stagger = 0 且 page.tsx 无死导入 ExternalLink", () => {
  const reveal = read("components/ui/reveal-text.tsx");
  const hero = read("components/ui/liquid-metal-hero.tsx");
  const page = read("app/page.tsx");
  assert.match(reveal, /stagger\s*=\s*0,/);
  assert.equal(/stagger=\{/.test(hero), false);
  assert.equal(/\bExternalLink\b/.test(page), false);
});

test("静态导出契约（out/ 存在时验证）：SEO 文件、404、/momotalk 与关键 CSS 类", () => {
  const outDir = path.join(root, "out");
  if (!fs.existsSync(outDir)) return;

  for (const rel of [
    "out/index.html",
    "out/404.html",
    "out/robots.txt",
    "out/sitemap.xml",
    "out/momotalk/index.html",
  ]) {
    assert.equal(fs.existsSync(path.join(root, rel)), true, `缺少构建产物 ${rel}`);
  }

  const sitemap = read("out/sitemap.xml");
  assert.match(sitemap, /https:\/\/forjiang\.github\.io\//);
  assert.match(sitemap, /https:\/\/forjiang\.github\.io\/momotalk\//);

  const cssDir = path.join(root, "out/_next/static/css");
  const cssText = fs
    .readdirSync(cssDir)
    .filter((f) => f.endsWith(".css"))
    .map((f) => fs.readFileSync(path.join(cssDir, f), "utf8"))
    .join("\n");
  assert.match(cssText, /\.py-24\b/);
  assert.match(cssText, /\.bg-black\\\/35\b/);
});
