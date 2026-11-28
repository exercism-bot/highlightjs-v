import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import Path from "path";
import hljs from "highlight.js";
import hljsDefineV from "../src/v";

hljs.registerLanguage("vlang", hljsDefineV);

test("detect", async () => {
  const code = await Bun.file(
    Path.join(__dirname, "detect", "default.txt")
  ).text();
  const actual = hljs.highlightAuto(code).language;
  expect(actual).toBe("vlang");
});

test("no lookbehind", async () => {
  const source = await Bun.file(Path.join(__dirname, "..", "src", "v.ts")).text();
  expect(source).not.toMatch(/\(\?<[=!]/);
});

test("plain v stays Verilog", () => {
  expect(hljs.getLanguage("v")?.name).toBe("Verilog");
});

describe("markup", async () => {
  const markupFilePaths = new Glob("test/markup/*.txt").scan(".");
  const toExpectedPath = (path: Path.ParsedPath) =>
    Path.format({ ...path, base: "", ext: ".expected" });

  for await (const filePath of markupFilePaths) {
    const path = Path.parse(filePath);

    test(path.name, async () => {
      const actual = hljs.highlight(await Bun.file(filePath).text(), {
        language: "vlang",
      });
      expect(actual.illegal).toBe(false);
      const expected = await Bun.file(toExpectedPath(path)).text();
      expect(actual.value.trim()).toBe(expected.trim());
    });
  }
});
