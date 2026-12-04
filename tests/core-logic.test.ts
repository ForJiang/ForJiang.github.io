import assert from "node:assert/strict";
import test from "node:test";
import { translations, type Lang } from "../lib/i18n";
import { getCoverDiameter } from "../lib/origin-math";
import { PROJECT_METAS, formatTrackNo, stepTrackIndex } from "../lib/projects";
import { BLUR_UNIT_CAP, splitRevealUnits } from "../lib/reveal-units";

test("splitRevealUnits：空字符串返回空数组", () => {
  assert.deepEqual(splitRevealUnits(""), []);
});

test("splitRevealUnits：中文无额外空格间隙，英文词间与中英交界保留 gap", () => {
  assert.deepEqual(splitRevealUnits("个人主页"), [
    { text: "个", gap: false },
    { text: "人", gap: false },
    { text: "主", gap: false },
    { text: "页", gap: false },
  ]);

  assert.deepEqual(splitRevealUnits("Hello World!"), [
    { text: "Hello", gap: true },
    { text: "World!", gap: false },
  ]);

  assert.deepEqual(splitRevealUnits("我用 Next.js 构建"), [
    { text: "我", gap: false },
    { text: "用", gap: true },
    { text: "Next.js", gap: true },
    { text: "构", gap: false },
    { text: "建", gap: false },
  ]);
});

test("splitRevealUnits：按码点拆字不拆分 emoji 代理项", () => {
  const units = splitRevealUnits("你好 🚀 世界");
  assert.equal(units[2].text, "🚀");
  assert.equal(units[2].gap, true);
  assert.ok(BLUR_UNIT_CAP === 48);
});

test("getCoverDiameter：四角及中心点击均完整覆盖矩形", () => {
  const w = 200;
  const h = 48;
  assert.equal(getCoverDiameter(w, h, 0, 0), Math.ceil(2 * Math.hypot(w, h)));
  assert.equal(getCoverDiameter(w, h, w / 2, h / 2), Math.ceil(2 * Math.hypot(w / 2, h / 2)));
});

test("formatTrackNo 与 stepTrackIndex：支持循环与首尾边界停靠", () => {
  assert.equal(formatTrackNo(0), "01");
  assert.equal(formatTrackNo(10), "11");

  assert.equal(stepTrackIndex(0, -1, 11, true), 10);
  assert.equal(stepTrackIndex(10, 1, 11, true), 0);

  assert.equal(stepTrackIndex(0, -1, 11, false), 0);
  assert.equal(stepTrackIndex(10, 1, 11, false), 10);
  assert.equal(stepTrackIndex(4, 1, 11, false), 5);
});

test("四语字典与 PROJECT_METAS：11 项对齐、4 张插画齐备、技能标题无 emoji", () => {
  const langs: Lang[] = ["zh", "en", "ja", "zh-TW"];
  assert.equal(PROJECT_METAS.length, 11);

  for (const lang of langs) {
    const dict = translations[lang];
    assert.equal(dict.skills.projects.items.length, PROJECT_METAS.length);
    dict.skills.projects.items.forEach((item, idx) => {
      assert.equal(item.repo, PROJECT_METAS[idx].repo);
      assert.equal(item.demo, PROJECT_METAS[idx].demo);
      assert.ok(item.name.trim().length > 0);
      assert.ok(item.desc.trim().length > 0);
      assert.ok(item.tags.length > 0);
    });

    assert.equal(dict.projects.cards.length, 4);
    for (const group of dict.skills.groups) {
      for (const ch of Array.from(group.title)) {
        const cp = ch.codePointAt(0) ?? 0;
        assert.equal(cp >= 0x1f300 && cp <= 0x1faff, false);
      }
    }
  }
});
