/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

/**
 * 超过这个单元数就自动弃用 blur：filter 过渡无法在合成器上运行，只能逐帧
 * 栅格化。实测滚动揭示长段落（~123 个单元同时过渡）在 WebKit 上直接把帧率
 * 拖到 55fps 以下；opacity/transform 是合成器动画不受影响。短标题保留模糊。
 */
export const BLUR_UNIT_CAP = 48;

const WORD_HEAD = /[A-Za-z0-9]/;
// 词内部允许的后续字符：撇号、句读、括号、常见符号与连字符
const WORD_TAIL = /[A-Za-z0-9'’.,!?;:"()[\]/@#$%&*+=<>~`^|_-]/;

/** 一个揭示单元：文本 + 「源文本里它后面是否有空格」 */
export interface RevealUnit {
  text: string;
  /** 后面紧跟空白时才为 true：渲染时只在真有空格的位置还原词间距 */
  gap: boolean;
}

/**
 * 把文本拆成动画的最小单元，并记录每个单元后面在源文本里是否有空白。
 * 英文按空白拆词；中日韩按「字」拆；混排时两类规则同时生效。
 *
 * 用 Array.from 按码点遍历而不是正则的 [\s\S]：后者按 UTF-16 码元匹配，会把
 * emoji 拆成两个孤立代理项，触发服务端/客户端注水不一致。
 */
export function splitRevealUnits(input: string): RevealUnit[] {
  if (!input) return [];
  const units: RevealUnit[] = [];
  let word = "";
  const pushWord = (gap: boolean) => {
    if (word) {
      units.push({ text: word, gap });
      word = "";
    }
  };
  for (const ch of Array.from(input)) {
    // 空白不产生单元，但把「前一个单元之后有空白」记下来
    if (ch.trim() === "") {
      if (word) {
        units.push({ text: word, gap: true });
        word = "";
      } else if (units.length) {
        units[units.length - 1].gap = true;
      }
      continue;
    }
    if (WORD_HEAD.test(ch)) {
      word += ch;
      continue;
    }
    if (word && WORD_TAIL.test(ch)) {
      word += ch;
      continue;
    }
    pushWord(false);
    units.push({ text: ch, gap: false });
  }
  pushWord(false);
  return units;
}
