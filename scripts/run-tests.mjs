/**
 * ForJiang · https://forjiang.github.io
 * © 2026 ForJiang. 个人主页项目源码。
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const outDir = mkdtempSync(path.join(os.tmpdir(), "forjiang-test-"));
const tscBin = path.join(root, "node_modules", "typescript", "bin", "tsc");

try {
  execFileSync(
    process.execPath,
    [tscBin, "-p", path.join(root, "tsconfig.test.json"), "--outDir", outDir],
    { stdio: "inherit" },
  );

  const compiledTestsDir = path.join(outDir, "tests");
  const testFiles = readdirSync(compiledTestsDir)
    .filter((file) => file.endsWith(".test.js"))
    .sort()
    .map((file) => path.join(compiledTestsDir, file));

  if (testFiles.length === 0) {
    throw new Error("未找到任何编译后的测试文件");
  }

  execFileSync(process.execPath, ["--test", ...testFiles], {
    cwd: root,
    stdio: "inherit",
  });
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
