import ts from "typescript";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const tempRoot = resolve(tmpdir());
const output = mkdtempSync(join(tempRoot, "eateat-tests-"));

try {
  const program = ts.createProgram([
    "src/domain/recommendationEngine.ts",
    "src/services/recommendationHistory.ts",
    "src/storage/choiceHistoryStorage.ts",
    "src/storage/feedbackStorage.ts"
  ].map((file) => join(root, file)), {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS,
    rootDir: join(root, "src"),
    outDir: output,
    strict: true,
    skipLibCheck: true,
    types: []
  });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length) {
    throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCanonicalFileName: (file) => file,
      getCurrentDirectory: () => root,
      getNewLine: () => "\n"
    }));
  }
  program.emit();
  writeFileSync(join(output, "package.json"), '{"type":"commonjs"}');
  const result = spawnSync(process.execPath, ["--test", join(root, "tests/recommendation.test.cjs")], {
    stdio: "inherit",
    env: { ...process.env, EATEAT_TEST_BUILD_DIR: output }
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  // Remove only this runner's fresh temporary directory, never a project directory.
  if (dirname(resolve(output)) === tempRoot && basename(output).startsWith("eateat-tests-")) {
    rmSync(output, { recursive: true, force: true });
  }
}
