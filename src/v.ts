/*
Language: V
Description: V is a simple, fast, safe, compiled language for developing maintainable software.
Category: common, system
Author: Exercism
Website: https://vlang.io/
*/

// This grammar was forked from highlight.js's Go grammar (src/languages/go.js,
// by Stephan Kountso and Evgeny Stepanischev), which is BSD-3-Clause licensed.
// See LICENSE-highlight.js for its copyright notice and licence.
//
// The V keywords, types, literals and string forms come from the tree-sitter
// grammar in vlang/v-analyzer (tree_sitter_v/queries/highlights.scm and
// tree_sitter_v/grammar.js), which is MIT licensed.
// See LICENSE-v-analyzer for its copyright notice and licence.

import { type HLJSApi, type Language, type Mode } from "highlight.js";

const KEYWORDS = [
  "__global",
  "as",
  "asm",
  "assert",
  "atomic",
  "break",
  "const",
  "continue",
  "defer",
  "else",
  "enum",
  "fn",
  "for",
  "go",
  "goto",
  "if",
  "implements",
  "import",
  "in",
  "interface",
  "is",
  "lock",
  "match",
  "module",
  "mut",
  "or",
  "pub",
  "return",
  "rlock",
  "select",
  "shared",
  "spawn",
  "static",
  "struct",
  "type",
  "union",
  "unsafe",
  "volatile",
];

const LITERALS = ["true", "false", "none", "nil"];

// `len` and `map` are left out on purpose. In V, `len` is a field (`s.len`) and
// `map` is a method (`a.map(it * 2)`), so neither is a built-in function.
const BUILT_INS = [
  "__offsetof",
  "dump",
  "eprint",
  "eprintln",
  "error",
  "error_with_code",
  "exit",
  "isreftype",
  "panic",
  "print",
  "println",
  "sizeof",
  "typeof",
];

const TYPES = [
  "any",
  "bool",
  "byte",
  "byteptr",
  "char",
  "charptr",
  "chan",
  "f32",
  "f64",
  "i8",
  "i16",
  "i32",
  "i64",
  "int",
  "isize",
  "rune",
  "string",
  "thread",
  "u8",
  "u16",
  "u32",
  "u64",
  "usize",
  "voidptr",
];

export default function (hljs: HLJSApi): Language {
  const KEYWORD_SET = {
    keyword: KEYWORDS,
    type: TYPES,
    literal: LITERALS,
    built_in: BUILT_INS,
  };

  // V's block comments nest: /* outer /* inner */ still a comment */
  const BLOCK_COMMENT = hljs.COMMENT(/\/\*/, /\*\//, { contains: ["self"] });

  const NUMBER: Mode = {
    scope: "number",
    relevance: 0,
    variants: [
      // Hex floats, such as 0x1.8p3
      { match: /\b0[xX]_?[a-fA-F0-9](_?[a-fA-F0-9])*(\.([a-fA-F0-9](_?[a-fA-F0-9])*)?)?[pP][+-]?\d(_?\d)*/ },
      { match: /\b0[xX]_?[a-fA-F0-9](_?[a-fA-F0-9])*/ },
      { match: /\b0[oO]_?[0-7](_?[0-7])*/ },
      { match: /\b0[bB]_?[01](_?[01])*/ },
      // A float needs a digit after its dot, so the `0` in `0..n` stays an integer.
      { match: /\b\d(_?\d)*(\.\d(_?\d)*)?([eE][+-]?\d(_?\d)*)?/ },
    ],
  };

  // `${expr}` and the older `$name` form, such as '${count} items' or '$name.len'.
  const INTERPOLATION: Mode = {
    scope: "subst",
    variants: [
      { begin: /\$\{/, end: /\}/ },
      { match: /\$[A-Za-z_]\w*(\.[A-Za-z_]\w*)*/ },
    ],
    keywords: KEYWORD_SET,
  };

  const STRING: Mode = {
    scope: "string",
    variants: [
      // Raw strings have no escapes and no interpolation: r'C:\path'
      { begin: /\br'/, end: /'/ },
      { begin: /\br"/, end: /"/ },
      // c'...' is a C string. It has the same escapes as a normal string.
      { begin: /\bc'|'/, end: /'/, contains: [hljs.BACKSLASH_ESCAPE, INTERPOLATION] },
      { begin: /\bc"|"/, end: /"/, contains: [hljs.BACKSLASH_ESCAPE, INTERPOLATION] },
    ],
  };

  // Runes are written in backticks: `a`, `\n`, `\u00e9`
  const RUNE: Mode = {
    scope: "string",
    match: /`(\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|[0-7]{3}|.)|[^`\\])`/,
  };

  const BRACES: Mode = {
    begin: /\{/,
    end: /\}/,
    keywords: KEYWORD_SET,
    relevance: 0,
  };

  // Attributes: @[heap], @[if debug ?], @['/path'], and the older [inline] on its own line.
  const ATTRIBUTE: Mode = {
    scope: "meta",
    variants: [
      { begin: /@\[/, end: /\]/ },
      { begin: /^\[(?=[a-z_][^\]\n]*\]\s*$)/, end: /\]/ },
    ],
    contains: [STRING],
  };

  // Compile-time code: $if, $else, $for, $embed_file('x'), $tmpl('y')
  const COMPILE_TIME: Mode = {
    variants: [
      { scope: "keyword", match: /\$(if|else|for|match)\b/ },
      { scope: "built_in", match: /\$[a-z_]\w*/ },
    ],
  };

  // Compile-time pseudo variables such as @FN and @VMODROOT, and keywords used as
  // names, such as `fn (s Set) @union(other Set) Set`.
  const AT_NAME: Mode = {
    variants: [
      { scope: "variable.language", match: /@[A-Z][A-Z0-9_]+\b/ },
      { match: /@[A-Za-z_]\w*/ },
    ],
  };

  // `#include <stdio.h>`, `#flag -lm`
  const DIRECTIVE: Mode = {
    scope: "meta",
    match: /^#(include|flag|define|preinclude|pkgconfig|insert)\b.*$/,
  };

  // The `..` and `...` range operators. Matching them first keeps `1..3` from
  // reading as the numbers `1` and `.3`.
  const RANGE: Mode = { match: /\.\.\.?/, relevance: 0 };

  // A field or method after a dot, such as `s.len` or `a.map(it * 2)`, is a plain
  // name, even when it is also a keyword or built-in elsewhere.
  const MEMBER: Mode = { match: /\.@?[A-Za-z_]\w*/, relevance: 0 };

  // `map[string]int` is a type, but `map` on its own is often a method or a name.
  const MAP_TYPE: Mode = { scope: "type", match: /\bmap(?=\[)/ };

  // V requires struct, enum, interface and type names to start with a capital.
  const TYPE_NAME: Mode = { scope: "type", match: /\b[A-Z]\w*/, relevance: 0 };

  // Almost every V file starts with `module main`, which helps auto-detection.
  const MODULE: Mode = {
    match: [/^module/, /\s+/, /[a-z_]\w*/],
    scope: { 1: "keyword" },
    relevance: 10,
  };

  const TYPE_DECLARATION: Mode = {
    match: [/\b(?:struct|enum|interface|union|type)/, /\s+/, /[A-Z]\w*/],
    scope: { 1: "keyword", 3: "title.class" },
  };

  const FUNCTION_NAME = /@?[A-Za-z_][\w.]*/;

  // fn add(a int, b int) int
  const FUNCTION: Mode = {
    match: [/\bfn/, /\s+/, FUNCTION_NAME],
    scope: { 1: "keyword", 3: "title.function" },
    relevance: 3,
  };

  // fn (mut s Stack) push(x int). The lookahead keeps anonymous functions, such
  // as `fn (x int) int { ... }`, from treating their return type as a name.
  const METHOD: Mode = {
    begin: [
      /\bfn/,
      /\s*\(/,
      /(?=[^()\n]*\)\s*(?!map\b)@?[A-Za-z_][\w.]*\s*[\[(])/,
    ],
    beginScope: { 1: "keyword" },
    relevance: 3,
    end: [/\)/, /\s*/, FUNCTION_NAME],
    endScope: { 3: "title.function" },
    keywords: KEYWORD_SET,
    contains: [MAP_TYPE, TYPE_NAME],
  };

  BRACES.contains = [
    hljs.C_LINE_COMMENT_MODE,
    BLOCK_COMMENT,
    STRING,
    RUNE,
    RANGE,
    NUMBER,
    MEMBER,
    COMPILE_TIME,
    AT_NAME,
    MAP_TYPE,
    TYPE_NAME,
    "self",
  ];
  INTERPOLATION.contains = [STRING, RUNE, RANGE, NUMBER, MEMBER, AT_NAME, MAP_TYPE, TYPE_NAME, BRACES];

  return {
    name: "V",
    aliases: ["vlang"],
    keywords: KEYWORD_SET,
    illegal: /<\//,
    contains: [
      hljs.SHEBANG({ binary: "v", relevance: 10 }),
      hljs.C_LINE_COMMENT_MODE,
      BLOCK_COMMENT,
      DIRECTIVE,
      STRING,
      RUNE,
      ATTRIBUTE,
      RANGE,
      NUMBER,
      MEMBER,
      COMPILE_TIME,
      AT_NAME,
      MODULE,
      TYPE_DECLARATION,
      METHOD,
      FUNCTION,
      MAP_TYPE,
      TYPE_NAME,
    ],
  };
}
