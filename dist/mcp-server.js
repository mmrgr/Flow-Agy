import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);

// packages/adapter-antigravity/mcp-server.ts
import { readFileSync, existsSync as existsSync2 } from "node:fs";
import { createInterface } from "node:readline";
import { homedir } from "node:os";
import { dirname as dirname2, join } from "node:path";
import { fileURLToPath } from "node:url";

// packages/core/dictionary.json
var dictionary_default = {
  version: 1,
  transitions: {
    explore: [
      "build",
      "reason",
      "compare",
      "test"
    ],
    plan: [
      "build",
      "review",
      "test"
    ],
    implement: [
      "test",
      "review",
      "debug"
    ],
    verify: [
      "test",
      "review",
      "docs"
    ],
    release: [
      "docs",
      "wrap",
      "review"
    ],
    unknown: [
      "explain",
      "plan",
      "reason"
    ],
    failed: [
      "debug",
      "fix",
      "test"
    ],
    fixed: [
      "test",
      "review",
      "docs"
    ]
  },
  words: [
    {
      id: "build",
      dim: "action",
      label: "\u76F4\u63A5\u5B9E\u73B0",
      aliases: [
        "\u76F4\u63A5\u5B9E\u73B0",
        "\u5B9E\u73B0",
        "\u843D\u5730",
        "\u5199\u4EE3\u7801",
        "\u7F16\u7801",
        "\u5F00\u53D1",
        "\u7F16\u5199\u4EE3\u7801",
        "implement"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [
        "readonly",
        "nocode"
      ],
      fragment: "\u76F4\u63A5\u5B9E\u73B0"
    },
    {
      id: "reason",
      dim: "action",
      label: "\u7EE7\u7EED\u8BBA\u8BC1",
      aliases: [
        "\u7EE7\u7EED\u8BBA\u8BC1",
        "\u8BBA\u8BC1",
        "\u8BA8\u8BBA",
        "\u8BC4\u4F30",
        "\u5206\u6790\u65B9\u6848",
        "\u63A8\u6F14",
        "\u63A2\u8BA8"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u7EE7\u7EED\u8BBA\u8BC1"
    },
    {
      id: "compare",
      dim: "action",
      label: "\u6BD4\u8F83\u65B9\u6848",
      aliases: [
        "\u6BD4\u8F83\u65B9\u6848",
        "\u6BD4\u8F83",
        "\u5BF9\u6BD4",
        "\u6743\u8861"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6BD4\u8F83\u53EF\u884C\u65B9\u6848"
    },
    {
      id: "test",
      dim: "action",
      label: "\u8BBE\u8BA1\u6D4B\u8BD5",
      aliases: [
        "\u8BBE\u8BA1\u6D4B\u8BD5",
        "\u6D4B\u8BD5",
        "\u9A8C\u8BC1",
        "\u8DD1\u6D4B\u8BD5",
        "\u56DE\u5F52",
        "\u7528\u4F8B"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u8BBE\u8BA1\u6D4B\u8BD5"
    },
    {
      id: "debug",
      dim: "action",
      label: "\u5B9A\u4F4D\u95EE\u9898",
      aliases: [
        "\u5B9A\u4F4D\u95EE\u9898",
        "\u6392\u9519",
        "\u5B9A\u4F4D",
        "\u6392\u67E5",
        "\u8C03\u8BD5",
        "\u8BCA\u65AD",
        "debug"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5B9A\u4F4D\u95EE\u9898"
    },
    {
      id: "review",
      dim: "action",
      label: "\u5BA1\u67E5\u4EE3\u7801",
      aliases: [
        "\u5BA1\u67E5\u4EE3\u7801",
        "\u5BA1\u67E5",
        "\u8BC4\u5BA1",
        "\u68C0\u67E5\u4EE3\u7801",
        "review"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5BA1\u67E5\u4EE3\u7801"
    },
    {
      id: "fix",
      dim: "action",
      label: "\u4FEE\u590D\u95EE\u9898",
      aliases: [
        "\u4FEE\u590D\u95EE\u9898",
        "\u4FEE\u590D",
        "\u4FEE\u6B63",
        "\u89E3\u51B3\u62A5\u9519",
        "fix"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [
        "readonly",
        "nocode"
      ],
      fragment: "\u4FEE\u590D\u95EE\u9898"
    },
    {
      id: "plan",
      dim: "action",
      label: "\u5236\u5B9A\u8BA1\u5212",
      aliases: [
        "\u5236\u5B9A\u8BA1\u5212",
        "\u89C4\u5212",
        "\u8BA1\u5212",
        "\u62C6\u89E3",
        "\u5217\u51FA\u6B65\u9AA4"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5236\u5B9A\u8BA1\u5212"
    },
    {
      id: "docs",
      dim: "action",
      label: "\u7F16\u5199\u6587\u6863",
      aliases: [
        "\u7F16\u5199\u6587\u6863",
        "\u5199\u6587\u6863",
        "\u8865\u5145\u6587\u6863",
        "\u4F7F\u7528\u8BF4\u660E"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u7F16\u5199\u6587\u6863"
    },
    {
      id: "refine",
      dim: "action",
      label: "\u4F18\u5316\u65B9\u6848",
      aliases: [
        "\u4F18\u5316\u65B9\u6848",
        "\u4F18\u5316",
        "\u6539\u8FDB",
        "\u5B8C\u5584"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u7ED9\u51FA\u4F18\u5316\u5EFA\u8BAE"
    },
    {
      id: "explain",
      dim: "action",
      label: "\u89E3\u91CA\u539F\u7406",
      aliases: [
        "\u89E3\u91CA\u539F\u7406",
        "\u89E3\u91CA",
        "\u8BB2\u89E3",
        "\u8BF4\u660E\u539F\u7406"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u89E3\u91CA\u5DE5\u4F5C\u539F\u7406"
    },
    {
      id: "wrap",
      dim: "action",
      label: "\u603B\u7ED3\u7ED3\u8BBA",
      aliases: [
        "\u603B\u7ED3\u7ED3\u8BBA",
        "\u603B\u7ED3",
        "\u5F52\u7EB3",
        "\u68B3\u7406"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u603B\u7ED3\u5173\u952E\u7ED3\u8BBA"
    },
    {
      id: "flow",
      dim: "target",
      label: "Flow",
      aliases: [
        "Flow"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "Flow"
    },
    {
      id: "plugin",
      dim: "target",
      label: "\u5F53\u524D\u63D2\u4EF6",
      aliases: [
        "\u5F53\u524D\u63D2\u4EF6",
        "\u63D2\u4EF6",
        "plugin"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5F53\u524D\u63D2\u4EF6"
    },
    {
      id: "login",
      dim: "target",
      label: "\u767B\u5F55\u6A21\u5757",
      aliases: [
        "\u767B\u5F55\u6A21\u5757",
        "\u767B\u5F55\u9875",
        "\u767B\u5F55\u6D41\u7A0B"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u767B\u5F55\u6A21\u5757"
    },
    {
      id: "api",
      dim: "target",
      label: "\u63A5\u53E3",
      aliases: [
        "\u63A5\u53E3",
        "API"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u63A5\u53E3"
    },
    {
      id: "rank",
      dim: "target",
      label: "\u91CD\u6392\u6A21\u5757",
      aliases: [
        "\u91CD\u6392\u6A21\u5757",
        "\u6392\u5E8F\u5668"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u91CD\u6392\u6A21\u5757"
    },
    {
      id: "panel",
      dim: "target",
      label: "\u4EA4\u4E92\u9762\u677F",
      aliases: [
        "\u4EA4\u4E92\u9762\u677F",
        "\u9762\u677F"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u4EA4\u4E92\u9762\u677F"
    },
    {
      id: "arch",
      dim: "target",
      label: "\u67B6\u6784\u65B9\u6848",
      aliases: [
        "\u67B6\u6784\u65B9\u6848",
        "\u67B6\u6784",
        "\u6280\u672F\u65B9\u6848"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u67B6\u6784\u65B9\u6848"
    },
    {
      id: "code",
      dim: "target",
      label: "\u73B0\u6709\u4EE3\u7801",
      aliases: [
        "\u73B0\u6709\u4EE3\u7801",
        "\u5F53\u524D\u4EE3\u7801",
        "\u8FD9\u6BB5\u4EE3\u7801"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u73B0\u6709\u4EE3\u7801"
    },
    {
      id: "data",
      dim: "target",
      label: "\u6570\u636E\u5E93",
      aliases: [
        "\u6570\u636E\u5E93"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6570\u636E\u5E93"
    },
    {
      id: "config",
      dim: "target",
      label: "\u914D\u7F6E\u6587\u4EF6",
      aliases: [
        "\u914D\u7F6E\u6587\u4EF6"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u914D\u7F6E\u6587\u4EF6"
    },
    {
      id: "page",
      dim: "target",
      label: "\u5F53\u524D\u9875\u9762",
      aliases: [
        "\u5F53\u524D\u9875\u9762",
        "\u7F51\u9875"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5F53\u524D\u9875\u9762"
    },
    {
      id: "tests",
      dim: "target",
      label: "\u6D4B\u8BD5\u5957\u4EF6",
      aliases: [
        "\u6D4B\u8BD5\u5957\u4EF6",
        "\u6D4B\u8BD5\u96C6"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6D4B\u8BD5\u5957\u4EF6"
    },
    {
      id: "doc",
      dim: "target",
      label: "\u8FD9\u4EFD\u6587\u6863",
      aliases: [
        "\u8FD9\u4EFD\u6587\u6863",
        "README"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u8FD9\u4EFD\u6587\u6863"
    },
    {
      id: "ux",
      dim: "focus",
      label: "\u4EA4\u4E92\u4F53\u9A8C",
      aliases: [
        "\u4EA4\u4E92\u4F53\u9A8C",
        "\u4EA4\u4E92",
        "\u6613\u7528\u6027"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u4EA4\u4E92\u4F53\u9A8C"
    },
    {
      id: "cost",
      dim: "focus",
      label: "\u6210\u672C",
      aliases: [
        "\u6210\u672C",
        "\u8D39\u7528"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6210\u672C"
    },
    {
      id: "accuracy",
      dim: "focus",
      label: "\u51C6\u786E\u7387",
      aliases: [
        "\u51C6\u786E\u7387",
        "\u51C6\u786E\u6027"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u51C6\u786E\u7387"
    },
    {
      id: "speed",
      dim: "focus",
      label: "\u6027\u80FD",
      aliases: [
        "\u6027\u80FD",
        "\u8017\u65F6",
        "\u5EF6\u8FDF"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6027\u80FD"
    },
    {
      id: "rerank",
      dim: "focus",
      label: "\u4E2A\u6027\u5316\u91CD\u6392",
      aliases: [
        "\u4E2A\u6027\u5316\u91CD\u6392",
        "\u91CD\u6392",
        "rerank"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u4E2A\u6027\u5316\u91CD\u6392"
    },
    {
      id: "privacy",
      dim: "focus",
      label: "\u9690\u79C1\u4FDD\u62A4",
      aliases: [
        "\u9690\u79C1\u4FDD\u62A4",
        "\u9690\u79C1",
        "\u6570\u636E\u9694\u79BB"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u9690\u79C1\u4FDD\u62A4"
    },
    {
      id: "edges",
      dim: "focus",
      label: "\u8FB9\u754C\u60C5\u51B5",
      aliases: [
        "\u8FB9\u754C\u60C5\u51B5",
        "\u8FB9\u754C",
        "\u6781\u7AEF\u60C5\u51B5"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u8FB9\u754C\u60C5\u51B5"
    },
    {
      id: "compat",
      dim: "focus",
      label: "\u517C\u5BB9\u6027",
      aliases: [
        "\u517C\u5BB9\u6027",
        "\u517C\u5BB9"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u517C\u5BB9\u6027"
    },
    {
      id: "stability",
      dim: "focus",
      label: "\u7A33\u5B9A\u6027",
      aliases: [
        "\u7A33\u5B9A\u6027",
        "\u53EF\u9760\u6027"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u7A33\u5B9A\u6027"
    },
    {
      id: "maintain",
      dim: "focus",
      label: "\u53EF\u7EF4\u62A4\u6027",
      aliases: [
        "\u53EF\u7EF4\u62A4\u6027"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u53EF\u7EF4\u62A4\u6027"
    },
    {
      id: "risks",
      dim: "focus",
      label: "\u98CE\u9669",
      aliases: [
        "\u98CE\u9669"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u98CE\u9669"
    },
    {
      id: "access",
      dim: "focus",
      label: "\u53EF\u8BBF\u95EE\u6027",
      aliases: [
        "\u53EF\u8BBF\u95EE\u6027",
        "\u65E0\u969C\u788D"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u53EF\u8BBF\u95EE\u6027"
    },
    {
      id: "resources",
      dim: "focus",
      label: "\u8D44\u6E90\u5360\u7528",
      aliases: [
        "\u8D44\u6E90\u5360\u7528",
        "\u5185\u5B58\u5360\u7528"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u8D44\u6E90\u5360\u7528"
    },
    {
      id: "failures",
      dim: "focus",
      label: "\u5931\u8D25\u8DEF\u5F84",
      aliases: [
        "\u5931\u8D25\u8DEF\u5F84",
        "\u5F02\u5E38\u8DEF\u5F84"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5931\u8D25\u8DEF\u5F84"
    },
    {
      id: "scope",
      dim: "focus",
      label: "\u5F71\u54CD\u8303\u56F4",
      aliases: [
        "\u5F71\u54CD\u8303\u56F4"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5F71\u54CD\u8303\u56F4"
    },
    {
      id: "security",
      dim: "focus",
      label: "\u5B89\u5168\u6027",
      aliases: [
        "\u5B89\u5168\u6027"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5B89\u5168\u6027"
    },
    {
      id: "clarity",
      dim: "focus",
      label: "\u53EF\u8BFB\u6027",
      aliases: [
        "\u53EF\u8BFB\u6027"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u53EF\u8BFB\u6027"
    },
    {
      id: "dsh",
      dim: "platform",
      label: "DSH",
      aliases: [
        "DSH"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "DSH"
    },
    {
      id: "codex",
      dim: "platform",
      label: "Codex",
      aliases: [
        "Codex"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "Codex"
    },
    {
      id: "win",
      dim: "platform",
      label: "Windows",
      aliases: [
        "Windows"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "Windows"
    },
    {
      id: "linux",
      dim: "platform",
      label: "Linux",
      aliases: [
        "Linux"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "Linux"
    },
    {
      id: "mac",
      dim: "platform",
      label: "macOS",
      aliases: [
        "macOS"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "macOS"
    },
    {
      id: "web",
      dim: "platform",
      label: "Web",
      aliases: [
        "Web",
        "\u6D4F\u89C8\u5668"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "Web"
    },
    {
      id: "sqlite",
      dim: "method",
      label: "SQLite",
      aliases: [
        "SQLite"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "SQLite"
    },
    {
      id: "rules",
      dim: "method",
      label: "\u672C\u5730\u89C4\u5219",
      aliases: [
        "\u672C\u5730\u89C4\u5219",
        "\u89C4\u5219\u6A21\u578B",
        "\u89C4\u5219\u5E93"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u672C\u5730\u89C4\u5219"
    },
    {
      id: "ts",
      dim: "method",
      label: "TypeScript",
      aliases: [
        "TypeScript"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "TypeScript"
    },
    {
      id: "python",
      dim: "method",
      label: "Python",
      aliases: [
        "Python"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "Python"
    },
    {
      id: "react",
      dim: "method",
      label: "React",
      aliases: [
        "React"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "React"
    },
    {
      id: "vitest",
      dim: "method",
      label: "Vitest",
      aliases: [
        "Vitest"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "Vitest"
    },
    {
      id: "pw",
      dim: "method",
      label: "Playwright",
      aliases: [
        "Playwright"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "Playwright"
    },
    {
      id: "history",
      dim: "method",
      label: "\u5386\u53F2\u53EC\u56DE",
      aliases: [
        "\u5386\u53F2\u53EC\u56DE"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5386\u53F2\u53EC\u56DE"
    },
    {
      id: "replay",
      dim: "method",
      label: "\u79BB\u7EBF\u56DE\u653E",
      aliases: [
        "\u79BB\u7EBF\u56DE\u653E"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u79BB\u7EBF\u56DE\u653E"
    },
    {
      id: "ab",
      dim: "method",
      label: "\u5BF9\u7167\u5B9E\u9A8C",
      aliases: [
        "\u5BF9\u7167\u5B9E\u9A8C",
        "A/B"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5BF9\u7167\u5B9E\u9A8C"
    },
    {
      id: "step",
      dim: "method",
      label: "\u5206\u6B65\u9A8C\u8BC1",
      aliases: [
        "\u5206\u6B65\u9A8C\u8BC1"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5206\u6B65\u9A8C\u8BC1"
    },
    {
      id: "examples",
      dim: "method",
      label: "\u5B9E\u4F8B\u5206\u6790",
      aliases: [
        "\u5B9E\u4F8B\u5206\u6790",
        "\u4E3E\u4F8B"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5B9E\u4F8B\u5206\u6790"
    },
    {
      id: "trace",
      dim: "method",
      label: "\u65E5\u5FD7\u5206\u6790",
      aliases: [
        "\u65E5\u5FD7\u5206\u6790"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u65E5\u5FD7\u5206\u6790"
    },
    {
      id: "benchmark",
      dim: "method",
      label: "\u57FA\u51C6\u6D4B\u8BD5",
      aliases: [
        "\u57FA\u51C6\u6D4B\u8BD5"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u57FA\u51C6\u6D4B\u8BD5"
    },
    {
      id: "unit",
      dim: "method",
      label: "\u5355\u5143\u6D4B\u8BD5",
      aliases: [
        "\u5355\u5143\u6D4B\u8BD5"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5355\u5143\u6D4B\u8BD5"
    },
    {
      id: "integration",
      dim: "method",
      label: "\u96C6\u6210\u6D4B\u8BD5",
      aliases: [
        "\u96C6\u6210\u6D4B\u8BD5"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u96C6\u6210\u6D4B\u8BD5"
    },
    {
      id: "planout",
      dim: "deliverable",
      label: "\u65B9\u6848",
      aliases: [
        "\u65B9\u6848",
        "\u8BBE\u8BA1\u7A3F"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u65B9\u6848"
    },
    {
      id: "patch",
      dim: "deliverable",
      label: "\u4EE3\u7801\u8865\u4E01",
      aliases: [
        "\u4EE3\u7801\u8865\u4E01",
        "\u8865\u4E01",
        "patch"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [
        "nocode",
        "readonly",
        "reason",
        "compare"
      ],
      fragment: "\u4EE3\u7801\u8865\u4E01"
    },
    {
      id: "report",
      dim: "deliverable",
      label: "\u6D4B\u8BD5\u62A5\u544A",
      aliases: [
        "\u6D4B\u8BD5\u62A5\u544A"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6D4B\u8BD5\u62A5\u544A"
    },
    {
      id: "cases",
      dim: "deliverable",
      label: "\u6D4B\u8BD5\u7528\u4F8B",
      aliases: [
        "\u6D4B\u8BD5\u7528\u4F8B"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6D4B\u8BD5\u7528\u4F8B"
    },
    {
      id: "demo",
      dim: "deliverable",
      label: "\u6F14\u793A",
      aliases: [
        "\u6F14\u793A",
        "demo"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [
        "readonly"
      ],
      fragment: "\u6F14\u793A"
    },
    {
      id: "list",
      dim: "deliverable",
      label: "\u68C0\u67E5\u6E05\u5355",
      aliases: [
        "\u68C0\u67E5\u6E05\u5355",
        "\u6E05\u5355"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u68C0\u67E5\u6E05\u5355"
    },
    {
      id: "table",
      dim: "deliverable",
      label: "\u5BF9\u6BD4\u8868",
      aliases: [
        "\u5BF9\u6BD4\u8868",
        "\u8868\u683C"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5BF9\u6BD4\u8868"
    },
    {
      id: "steps",
      dim: "deliverable",
      label: "\u6267\u884C\u6B65\u9AA4",
      aliases: [
        "\u6267\u884C\u6B65\u9AA4",
        "\u64CD\u4F5C\u6B65\u9AA4"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6267\u884C\u6B65\u9AA4"
    },
    {
      id: "summary",
      dim: "deliverable",
      label: "\u7ED3\u8BBA\u6458\u8981",
      aliases: [
        "\u7ED3\u8BBA\u6458\u8981",
        "\u6458\u8981",
        "\u7ED3\u8BBA"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u7ED3\u8BBA\u6458\u8981"
    },
    {
      id: "diagram",
      dim: "deliverable",
      label: "\u6D41\u7A0B\u56FE",
      aliases: [
        "\u6D41\u7A0B\u56FE"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6D41\u7A0B\u56FE"
    },
    {
      id: "sample",
      dim: "deliverable",
      label: "\u793A\u4F8B",
      aliases: [
        "\u793A\u4F8B",
        "\u4F8B\u5B50"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u793A\u4F8B"
    },
    {
      id: "diff",
      dim: "deliverable",
      label: "\u5DEE\u5F02\u8BF4\u660E",
      aliases: [
        "\u5DEE\u5F02\u8BF4\u660E",
        "\u53D8\u66F4\u8BF4\u660E"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5DEE\u5F02\u8BF4\u660E"
    },
    {
      id: "local",
      dim: "constraints",
      label: "\u4EC5\u672C\u5730",
      aliases: [
        "\u4EC5\u672C\u5730",
        "\u672C\u5730\u8FD0\u884C",
        "\u4E0D\u8054\u7F51",
        "\u79BB\u7EBF\u8FD0\u884C",
        "\u4E0D\u8981\u8054\u7F51"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u4EC5\u672C\u5730"
    },
    {
      id: "readonly",
      dim: "constraints",
      label: "\u4E0D\u6539\u6587\u4EF6",
      aliases: [
        "\u4E0D\u6539\u6587\u4EF6",
        "\u4E0D\u8981\u4FEE\u6539\u6587\u4EF6",
        "\u53EA\u8BFB",
        "\u4E0D\u4FEE\u6539\u6587\u4EF6"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u4E0D\u6539\u6587\u4EF6"
    },
    {
      id: "nocode",
      dim: "constraints",
      label: "\u5148\u4E0D\u8981\u5199\u4EE3\u7801",
      aliases: [
        "\u5148\u4E0D\u8981\u5199\u4EE3\u7801",
        "\u4E0D\u8981\u5199\u4EE3\u7801",
        "\u4E0D\u5199\u4EE3\u7801",
        "\u53EA\u8BA8\u8BBA",
        "\u4E0D\u8981\u5B9E\u73B0",
        "\u4E0D\u5B9E\u73B0",
        "\u4EC5\u8BA8\u8BBA"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5148\u4E0D\u8981\u5199\u4EE3\u7801"
    },
    {
      id: "keep",
      dim: "constraints",
      label: "\u4FDD\u6301\u63A5\u53E3",
      aliases: [
        "\u4FDD\u6301\u63A5\u53E3",
        "\u4E0D\u6539\u63A5\u53E3",
        "\u63A5\u53E3\u4E0D\u53D8"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u4FDD\u6301\u63A5\u53E3"
    },
    {
      id: "small",
      dim: "constraints",
      label: "\u6700\u5C0F\u6539\u52A8",
      aliases: [
        "\u6700\u5C0F\u6539\u52A8",
        "\u6700\u5C0F\u4FEE\u6539"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u6700\u5C0F\u6539\u52A8"
    },
    {
      id: "nodeps",
      dim: "constraints",
      label: "\u4E0D\u65B0\u589E\u4F9D\u8D56",
      aliases: [
        "\u4E0D\u65B0\u589E\u4F9D\u8D56",
        "\u4E0D\u52A0\u4F9D\u8D56"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u4E0D\u65B0\u589E\u4F9D\u8D56"
    },
    {
      id: "short",
      dim: "constraints",
      label: "\u7B80\u660E\u627C\u8981",
      aliases: [
        "\u7B80\u660E\u627C\u8981",
        "\u7B80\u8981",
        "\u7B80\u6D01"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u7B80\u660E\u627C\u8981"
    },
    {
      id: "evidence",
      dim: "constraints",
      label: "\u9644\u9A8C\u8BC1\u4F9D\u636E",
      aliases: [
        "\u9644\u9A8C\u8BC1\u4F9D\u636E",
        "\u9A8C\u8BC1\u4F9D\u636E",
        "\u63D0\u4F9B\u8BC1\u636E"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u9644\u9A8C\u8BC1\u4F9D\u636E"
    },
    {
      id: "rollback",
      dim: "constraints",
      label: "\u53EF\u56DE\u6EDA",
      aliases: [
        "\u53EF\u56DE\u6EDA",
        "\u53EF\u64A4\u9500"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u53EF\u56DE\u6EDA"
    },
    {
      id: "noexec",
      dim: "constraints",
      label: "\u4E0D\u6267\u884C\u547D\u4EE4",
      aliases: [
        "\u4E0D\u6267\u884C\u547D\u4EE4",
        "\u4E0D\u8981\u6267\u884C\u547D\u4EE4"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u4E0D\u6267\u884C\u547D\u4EE4"
    },
    {
      id: "confirm",
      dim: "constraints",
      label: "\u5148\u786E\u8BA4\u518D\u6267\u884C",
      aliases: [
        "\u5148\u786E\u8BA4\u518D\u6267\u884C",
        "\u5148\u5F81\u6C42\u540C\u610F"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u5148\u786E\u8BA4\u518D\u6267\u884C"
    },
    {
      id: "isolated",
      dim: "constraints",
      label: "\u9694\u79BB\u6570\u636E",
      aliases: [
        "\u9694\u79BB\u6570\u636E",
        "\u5206\u5F00\u5B58\u50A8"
      ],
      negative: [
        "\u4E0D\u8981",
        "\u4E0D\u9700\u8981",
        "\u7981\u6B62",
        "\u522B",
        "\u65E0\u9700",
        "\u4E0D\u505A",
        "\u4E0D"
      ],
      requires: [],
      excludes: [],
      fragment: "\u9694\u79BB\u6570\u636E"
    }
  ]
};

// packages/core/config.ts
var dims = ["action", "target", "focus", "platform", "method", "deliverable", "constraints"];
var defaults = {
  schemaVersion: 1,
  display: {
    fullCount: 3,
    keywordTotal: 16,
    perDimension: 3,
    overrides: { action: 4, constraints: 4 },
    mode: "both",
    expanded: true,
    shortcuts: false,
    order: dims
  },
  learning: { enabled: true, retentionDays: 90, crossProject: false, memory: "basic" },
  prediction: { provider: "rules", daily: 30 },
  prefs: { snippets: [], disabled: [], defaults: [], favorites: [], language: "zh" }
};
function merge(...patches) {
  const c = structuredClone(defaults);
  for (const p of patches)
    for (const [k, v] of Object.entries(p)) {
      if (k.split(".").length !== 2) throw Error("\u672A\u77E5\u8BBE\u7F6E");
      const [section, key] = k.split(".");
      if (section === "limit" && dims.includes(key)) {
        if (v === "inherit") delete c.display.overrides[key];
        else c.display.overrides[key] = v;
      } else if (["display", "learning", "prefs", "prediction"].includes(section) && Object.hasOwn(c[section], key) && key !== "overrides")
        Object.assign(c[section], { [key]: v });
      else throw Error("\u672A\u77E5\u8BBE\u7F6E");
    }
  const snippets = c.prefs.snippets;
  if (!Array.isArray(snippets) || snippets.length > 24 || snippets.some((x) => typeof x !== "string" || x.trim().length < 1 || x.length > 120))
    throw Error("\u6536\u85CF\u4EC5\u9650 1\u2013120 \u5B57\u7684\u77ED\u8BED\uFF0C\u6700\u591A 24 \u6761");
  const d = c.display;
  for (const [n, max] of [
    [d.fullCount, 10],
    [d.keywordTotal, 60],
    [d.perDimension, 15],
    ...Object.values(d.overrides).map((v) => [v, 15])
  ])
    if (n !== null && (!Number.isInteger(n) || n < 0 || n > max))
      throw Error("\u8BF7\u8F93\u5165 0\u2013" + max + " \u7684\u6574\u6570\u6216\u9009\u62E9\u5168\u90E8");
  if (!["both", "full", "keywords", "off"].includes(d.mode) || !Array.isArray(d.order) || d.order.length !== dims.length || !dims.every((x) => d.order.includes(x)) || ![d.expanded, d.shortcuts, c.learning.enabled, c.learning.crossProject].every(
    (v) => typeof v === "boolean"
  ) || !Number.isInteger(c.learning.retentionDays) || c.learning.retentionDays < 1 || c.learning.retentionDays > 365 || !["rules", "hybrid", "deep"].includes(c.prediction.provider) || !Number.isInteger(c.prediction.daily) || c.prediction.daily < 0 || c.prediction.daily > 500 || !["basic", "style", "deep"].includes(c.learning.memory) || !["zh", "en"].includes(c.prefs.language))
    throw Error("\u914D\u7F6E\u503C\u65E0\u6548");
  return c;
}
function limits(d) {
  const cap = (dim2) => Object.hasOwn(d.overrides, dim2) ? d.overrides[dim2] : d.perDimension;
  const n = ["off", "keywords"].includes(d.mode) ? 0 : d.fullCount ?? Infinity;
  const k = ["off", "full"].includes(d.mode) || !dims.some((x) => cap(x) !== 0) ? 0 : d.keywordTotal ?? Infinity;
  return { cap, n, k, on: !!(n || k) };
}

// packages/core/engine.ts
var words = Object.fromEntries(
  dictionary_default.words.map((w) => [w.id, w])
);
var W = [0.22, 0.12, 0.1, 0.22, 0.1, 0.09, 0.03, 0.12];
var uniq = (a) => [...new Set(a)];
var dim = (id) => words[id]?.dim ?? (id.startsWith("ctx.") ? id.split(".")[1] : "custom");
var label = (id) => words[id]?.label ?? id;
var single = (id) => ["action", "target"].includes(dim(id));
function conflict(a, b) {
  return a !== b && (single(a) && dim(a) === dim(b) || words[a]?.excludes.includes(b) || words[b]?.excludes.includes(a));
}
var norm = (s) => s.toLowerCase();
function parse(s) {
  const hits = [];
  const t = norm(s.slice(0, 24e3));
  for (const w of dictionary_default.words)
    for (const alias of w.aliases) {
      const a = norm(alias);
      let i = -1;
      while ((i = t.indexOf(a, i + 1)) >= 0) {
        if (/^[a-z]/.test(a) && (/[a-z0-9]/.test(t[i - 1] || "") || /[a-z0-9]/.test(t[i + a.length] || "")))
          continue;
        const before = t.slice(Math.max(0, i - 12), i).trimEnd();
        hits.push({
          id: w.id,
          pos: i,
          end: i + a.length,
          neg: w.negative.some((p) => before.endsWith(p)) || /(?:不|别|禁止|无需)(?:要|再|去|直接|继续|进行|先|尝试|使用|采用|做|去做){1,4}$/.test(before)
        });
        if (hits.length > 1500) break;
      }
    }
  hits.sort((a, b) => a.pos - b.pos || b.end - a.end);
  let end = 0;
  const yes = [], no = [];
  for (const h of hits) {
    if (h.pos < end) continue;
    end = h.end;
    (h.neg ? no : yes).push(h.id);
  }
  if (/只讨论|仅讨论/.test(t)) yes.push("reason");
  if (yes.includes("nocode")) no.push("build");
  if (yes.includes("readonly")) no.push("build", "fix");
  return { yes: uniq(yes.filter((x) => !no.includes(x))), no: uniq(no) };
}
function classify(user, answer, previous = "unknown", lastTarget = "") {
  const u = parse(user), a = parse(answer);
  const task = (s) => /报错|错误|排查|修复|debug|故障/i.test(s) ? "debug" : /架构|设计|方案|论证|讨论|比较/.test(s) ? "design" : /评审|审查|review/i.test(s) ? "review" : /文档|说明书|readme/i.test(s) ? "docs" : /实现|编程|代码|开发|编码/.test(s) ? "coding" : "other";
  const fixed = /已(?:经)?修复|修复完成|问题已解决/.test(answer);
  const failed = !fixed && /失败|报错|未解决|尚未修复|无法运行|error\b/i.test(answer) && !/没有报错|无报错|0 个失败/.test(answer);
  const done = /已(?:经)?(?:实现|写入|完成开发|修改|添加|生成代码)|代码已|实现完成|补丁已/.test(answer);
  const outcome = failed ? "failed" : /未测试|未验证|部分完成|尚未/.test(answer) ? "partial" : fixed || done || /通过|成功|已完成/.test(answer) ? "success" : "unknown";
  const stage = fixed ? "verify" : done && (!/测试通过|验证通过/.test(answer) || outcome === "partial") ? "implement" : /已发布|已交付|已上线|已打包|测试通过/.test(answer) ? "release" : /回归|测试结果|验证完成|已验证/.test(answer) ? "verify" : /实施计划|执行计划|步骤如下|计划已|已确定方案/.test(answer) ? "plan" : /架构|方案|讨论|比较|探索|设计/.test(user + answer) ? "explore" : "unknown";
  const known = uniq([...u.yes, ...a.yes, ...lastTarget ? [lastTarget] : []]).filter(
    (x) => !u.no.includes(x)
  );
  return {
    task: failed ? "debug" : task(user) === "other" ? task(answer) : task(user),
    stage,
    outcome,
    previous: u.yes.find((x) => dim(x) === "action") || previous,
    goal: u.yes,
    known,
    denied: u.no,
    rule: failed ? "failed" : fixed ? "fixed" : stage
  };
}
function compose(ids, custom = "", language = "zh") {
  const part = (d) => ids.filter((x) => dim(x) === d).map((x) => words[x]?.fragment ?? x).join("\u3001");
  const a = part("action"), t = part("target"), p = ids.filter((x) => dim(x) === "platform").map(label);
  const lead = a ? (t ? "\u8BF7\u9488\u5BF9" + (/^[A-Za-z]/.test(t) ? " " : "") + t + "\uFF0C" : "\u8BF7") + a : t ? "\u8BF7\u56F4\u7ED5" + t + "\u7EE7\u7EED\u8BF4\u660E" : "";
  const chunks = [
    lead,
    part("focus") && "\u91CD\u70B9\u5173\u6CE8" + part("focus"),
    part("method") && "\u91C7\u7528" + part("method"),
    p.length ? "\u4EE5 " + p[0] + " \u4E3A\u4E3B" + (p.length > 1 ? "\uFF0C\u517C\u5BB9 " + p.slice(1).join("\u3001") : "") : "",
    part("deliverable") && "\u8BF7\u7ED9\u51FA" + part("deliverable"),
    part("constraints"),
    language === "en" ? "\u8BF7\u7528\u82F1\u6587\u56DE\u7B54" : ""
  ].filter(Boolean);
  return chunks.join("\uFF1B") + (chunks.length ? "\u3002" : "") + custom;
}
var cold = {
  features: () => [0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
  weight: () => W,
  sources: () => [],
  history: [],
  reason: () => ""
};
var empty = () => ({
  selected: [],
  pins: [],
  excluded: [],
  replaced: [],
  rejected: [],
  custom: ""
});
function stable(ids) {
  return "v" + dictionary_default.version + ":" + [...ids].sort().join("+");
}
function jac(a, b) {
  return a.filter((x) => b.includes(x)).length / ((/* @__PURE__ */ new Set([...a, ...b])).size || 1);
}
function dot(a, b) {
  return a.reduce((s, n, i) => s + n * b[i], 0);
}
var compare = (a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
var matchReason = {
  explore: "\u65B9\u6848\u63A2\u7D22",
  plan: "\u8BA1\u5212\u5DF2\u786E\u5B9A",
  implement: "\u5B8C\u6210\u5B9E\u73B0\u540E\u9A8C\u8BC1",
  verify: "\u9A8C\u8BC1\u9636\u6BB5",
  release: "\u4EA4\u4ED8\u6536\u5C3E",
  unknown: "\u901A\u7528\u4E0B\u4E00\u6B65",
  failed: "\u5931\u8D25\u540E\u6392\u67E5",
  fixed: "\u4FEE\u590D\u540E\u56DE\u5F52"
};
function pool(scene, c, e, r = cold) {
  const transition = dictionary_default.transitions[scene.rule];
  const hard = uniq([...scene.goal.filter((x) => dim(x) === "constraints"), ...c.prefs.defaults]).filter(
    (x) => !scene.denied.includes(x) && !c.prefs.disabled.includes(x)
  );
  const deny = /* @__PURE__ */ new Set([...scene.denied, ...c.prefs.disabled, ...e.excluded]);
  const all = [];
  for (const w of dictionary_default.words) {
    const id = w.id, d = w.dim;
    if (deny.has(id) || hard.some((h) => conflict(id, h)) || d === "target" && !scene.known.includes(id) || !w.requires.every((x2) => scene.known.includes(x2)))
      continue;
    const rule = c.prefs.favorites.includes(id) ? 1 : d === "action" ? transition[0] === id ? 1 : transition.includes(id) ? 0.6 : 0 : scene.known.includes(id) ? 1 : ["ux", "risks", "rules", "list", "local", "planout", "edges", "test", "cases"].includes(id) ? 0.6 : 0;
    const x = [rule, jac(scene.goal, [id]), ...r.features(id, e.selected)];
    const source = uniq(["\u89C4\u5219", ...r.sources(id), ...c.prefs.favorites.includes(id) ? ["\u6536\u85CF"] : []]);
    const score = dot(x, r.weight(d));
    all.push({
      id,
      ids: [id],
      x,
      score,
      from: source,
      why: r.reason(id) || "\u89C4\u5219 \xB7 " + matchReason[scene.rule] + (scene.known.includes(id) ? "\uFF0C\u672C\u8F6E\u63D0\u53CA" + w.label : ""),
      before: 0
    });
  }
  all.sort((a, b) => dot(b.x, W) - dot(a.x, W) || compare(a, b)).forEach((v, i) => v.before = i + 1);
  all.sort(compare);
  const index = new Map(all.map((x) => [x.id, x]));
  const candidates = all.filter(
    (x) => !e.selected.includes(x.id) && !e.selected.some((y) => conflict(y, x.id) && (!single(y) || dim(y) !== dim(x.id))) && !e.pins.some((y) => conflict(y, x.id))
  );
  const mandatory = uniq([...e.pins, ...hard]).filter((x) => index.has(x));
  const actions = all.filter((x) => dim(x.id) === "action" && !mandatory.some((y) => conflict(x.id, y)));
  const targets = all.filter((x) => dim(x.id) === "target" && !mandatory.some((y) => conflict(x.id, y))).sort((a, b) => scene.known.indexOf(a.id) - scene.known.indexOf(b.id)).slice(0, 1);
  const alternatives = /* @__PURE__ */ new Map();
  function add(raw, src = "\u89C4\u5219") {
    const ids = uniq([...mandatory, ...raw]);
    const action = ids.find((x) => dim(x) === "action");
    if (!action || !ids.every((x) => index.has(x) && !ids.some((y) => conflict(x, y)))) return;
    const id = stable(ids);
    if (e.rejected.includes(id)) return;
    const prev = alternatives.get(id);
    if (prev) {
      prev.from = uniq([...prev.from, src]);
      return;
    }
    const other = ids.filter((x) => x !== action);
    const act = index.get(action);
    const vector = act.x.map(
      (v, i) => other.length ? 0.5 * v + 0.5 * other.reduce((s, x) => s + index.get(x).x[i], 0) / other.length : v
    );
    const score = other.length ? 0.5 * act.score + 0.5 * other.reduce((s, x) => s + index.get(x).score, 0) / other.length : act.score;
    alternatives.set(id, {
      id,
      ids,
      score,
      x: vector,
      from: uniq([src, ...ids.flatMap((x) => index.get(x).from)]),
      why: act.why,
      before: 0
    });
  }
  for (const a of actions) {
    for (const t of targets.length ? targets : [void 0]) add([a.id, ...t ? [t.id] : []]);
  }
  for (const h of r.history) {
    const knownTarget = h.find((x) => dim(x) === "target" && scene.known.includes(x)) ?? targets[0]?.id;
    add([...h.filter((x) => dim(x) !== "target"), ...knownTarget ? [knownTarget] : []], "\u5386\u53F2");
  }
  const simple = [...alternatives.values()].sort(compare)[0];
  let beam = [...alternatives.values()].sort(compare).slice(0, 16);
  for (const d of ["focus", "method", "platform", "deliverable", "constraints"]) {
    const ext = all.filter(
      (x) => dim(x.id) === d && (scene.known.includes(x.id) || c.prefs.favorites.includes(x.id) || x.from.includes("\u6F0F\u53EC\u56DE") || x.from.includes("\u76F8\u4F3C\u60C5\u666F") && x.from.includes("\u8FD1\u671F"))
    ).slice(0, 3);
    for (const a of beam)
      for (const b of ext)
        if (a.ids.length < mandatory.length + 3 || d === "deliverable" && a.ids.length < mandatory.length + 4)
          add([...a.ids, b.id], "\u7EC4\u5408");
    beam = [...alternatives.values()].sort(compare).slice(0, 16);
  }
  const list = [...alternatives.values()].sort((a, b) => dot(b.x, W) - dot(a.x, W) || compare(a, b));
  list.forEach((v, i) => v.before = i + 1);
  const full = [], penalty = /* @__PURE__ */ new Map();
  const actionOf = (v) => v.ids.find((x) => dim(x) === "action");
  const breadth = Math.min(3, new Set(list.map(actionOf)).size), offered = /* @__PURE__ */ new Set();
  while (list.length && full.length < 100) {
    let best = 0, value = -Infinity;
    for (let i = 0; i < list.length; i++) {
      const x = list[i], last = full.at(-1);
      const overlap2 = last ? Math.max(penalty.get(x.id) ?? 0, jac(x.ids, last.ids)) : 0;
      penalty.set(x.id, overlap2);
      if (offered.size < breadth && offered.has(actionOf(x))) continue;
      const v = x.score - 0.15 * overlap2;
      if (v > value || v === value && x.id < list[best].id) {
        best = i;
        value = v;
      }
    }
    offered.add(actionOf(list[best]));
    full.push(list.splice(best, 1)[0]);
  }
  if (simple && !full.includes(simple)) full.push(simple);
  return { all, full, candidates };
}
function allocate(items, d) {
  const { cap, k } = limits(d), result = [], count = {};
  const sorted = items.slice().sort(
    (a, b) => b.score - a.score || d.order.indexOf(dim(a.id)) - d.order.indexOf(dim(b.id)) || compare(a, b)
  );
  for (const first of [true, false])
    for (const x of sorted) {
      if (result.length >= k) return result;
      const group = dim(x.id), used = count[group] || 0;
      if (used >= (cap(group) ?? Infinity) || first && used || result.includes(x)) continue;
      result.push(x);
      count[group] = used + 1;
    }
  return result;
}
function change(old, op, p) {
  const e = structuredClone(old), { kind, id } = op;
  if (kind === "custom") {
    e.custom = id;
    return e;
  }
  if (kind === "restore") {
    e.excluded = e.excluded.filter((x) => x !== id);
    e.rejected = e.rejected.filter((x) => x !== id);
    return e;
  }
  if (kind === "reject") {
    if (!p.full.some((v) => v.id === id)) throw Error("\u5DF2\u8FC7\u671F");
    e.rejected.push(id);
    return e;
  }
  if (kind === "pin") {
    if (!e.selected.includes(id)) throw Error("\u8BF7\u5148\u9009\u62E9");
    e.pins = e.pins.includes(id) ? e.pins.filter((x) => x !== id) : [...e.pins, id];
    return e;
  }
  if (kind === "remove" || kind === "exclude") {
    if (kind === "exclude" && !e.excluded.includes(id)) e.excluded.push(id);
    if (e.pins.includes(id) && !op.unlock) throw Error("\u56FA\u5B9A\u51B2\u7A81\uFF1A" + label(id));
    e.selected = e.selected.filter((x) => x !== id);
    e.pins = e.pins.filter((x) => x !== id);
    return e;
  }
  const incoming = kind === "adopt" ? p.full.find((v) => v.id === id)?.ids : p.all.find((v) => v.id === id)?.ids;
  if (!incoming) throw Error("\u5EFA\u8BAE\u5DF2\u8FC7\u671F");
  const removed = e.selected.filter(
    (x) => incoming.some((y) => conflict(x, y)) || kind === "adopt" && !e.pins.includes(x) && !incoming.includes(x)
  );
  if (!op.unlock && removed.some(
    (x) => e.pins.includes(x) || kind === "adopt" || incoming.some((y) => dim(x) !== dim(y) && conflict(x, y))
  ))
    throw Error("\u66FF\u6362\u786E\u8BA4\uFF1A" + removed.map(label).join("\u3001") + " \u2192 " + incoming.map(label).join("\u3001"));
  e.replaced = uniq([
    ...e.replaced,
    ...removed.filter((x) => single(x) && incoming.some((y) => dim(x) === dim(y)))
  ]);
  e.selected = uniq([...e.selected.filter((x) => !removed.includes(x)), ...incoming]);
  e.pins = e.pins.filter((x) => e.selected.includes(x));
  e.excluded = e.excluded.filter((x) => !incoming.includes(x));
  if (kind === "adopt") {
    const item = p.full.find((v) => v.id === id);
    e.draft = item?.text ? { text: item.text, ids: item.ids, id } : void 0;
  }
  return e;
}

// packages/core/focus.ts
var domains = [
  ["media", /生图|图生图|文生图|画面|拍摄|音频|剪辑|图像|视频|绘画|图片|画风|提示词.*动作|ComfyUI/i],
  ["writing", /文案|报告|讲稿|论文|排版|段落|标题|改写|润色|文档|幻灯片|PPT|简历|措辞|写作|行文/i],
  ["maintenance", /清理|垃圾|空间|文件夹|磁盘|[a-z]盘|卸载|残留|存储占用/i],
  ["communication", /微信|联系人|聊天记录|发消息|发给谁|定时发|锁屏|后台发|群聊/],
  ["study", /学习路线|考试|面试|岗位|求职|教程|知识点|复习|实习|小白|入门|课程/],
  ["creative", /游戏|玩法|角色|玩家|关卡|规则|人物|剧情|立绘/],
  ["setup", /快捷方式|插件|安装|升级|更新|迁移|连接|配置|启动|客户端|工作区|登录|开不了|打不开|用不了/],
  ["research", /搜索|调研|查找|查一下|搜一下|网上|来源|文献|参考资料|检索|项目推荐|开源项目/],
  ["build", /架构|开发|代码|接口|实现|组件|编译|单测|重构|仓库|数据库|调试|交互|前端|功能|插件/],
  ["analysis", /成本|算一下|比较|统计|对比|分析|数据|计算|收益|价格|预算/]
];
function domain(s) {
  if (/(?:视频|音频|播客|录音|会议|字幕|讲座|课件|访谈|音轨|录屏|直播|图片|扫描件|截图|PDF|网页)/i.test(s) && /转录|转写|逐字稿|提取|听写|转成文字|转文字|整理成|整理为|整理.{0,8}笔记|文字版|摘录|文字稿|字幕稿|内容总结|总结.{0,10}内容|纪要|[.]md\b|Markdown/i.test(
    s
  ) && !/提取.{0,8}(?:音轨|关键帧|封面|画面|元素|颜色|人声|素材|伴奏)/.test(s))
    return "extract";
  if (/(?:找一下|收集|推荐|搜索|查找|搜一下|调研).{0,50}(?:开源|工具|插件|skill|项目|资料|论文|网站)/i.test(s))
    return "research";
  if (/(?:代码|组件|接口|函数|报错|调试|SQLite|TypeScript|前端|后端|构建|编译|插件|仓库|单测|重构|脚本)/i.test(
    s
  ))
    return "build";
  if (/架构|优化路径|面板|插件.{0,8}(?:规划|设计|开发)|改代码|做好.{0,6}功能/.test(s)) return "build";
  if (/(?:我|你|能|可以|需要|是否)?.{0,4}(?:微信|发消息|锁屏|后台发|聊天记录)/.test(s)) return "communication";
  if (/网页|合并|合成/.test(s) && /发给|分享|转发|单文件/.test(s)) return "share";
  return domains.find(([, r]) => r.test(s))?.[0] ?? "";
}
function intentOf(t) {
  const s = t.trim().slice(0, 450);
  if (/^(继续|好的?|行|就这样|对|没错|是的?|接着|按这个来|确认|可以|同意|嗯|没问题|开始吧)[！!。 ，,]*$/.test(s))
    return "continue";
  if (/不用了|到此为止|先这样|停止|不用继续|就到这/.test(s)) return "stop";
  if (/修一下|修好|修复|解决一下|改正|纠正/.test(s)) return "fix";
  if (/不对|怎么还|又出|出错|卡死|没用|不行|没反应|没效果|无法|不生效|有问题|不是这样|没有解决|坏了|用不了|问题在|报错|失败/.test(
    s
  ))
    return "debug";
  if (/对比|差异|区别|比较|还是.{1,12}[？?]|哪个|选哪/.test(s)) return "compare";
  if (/使用说明|使用手册|文档怎么写|使用文档|操作指南/.test(s)) return "docs";
  if (/审查|复核|仔细检查|有没有遗漏/.test(s)) return "review";
  if (/再试|试试|验证|重新测试|检查|试一|再跑|测一下|实测/.test(s)) return "test";
  if (/先别|先不|只讨论|论证|分析一下|深入|研究一下/.test(s)) return "reason";
  if (/要怎么|为啥|为什么|如何|能不能|能否|啥意思|干嘛|怎么|解释|有没有|[?？]|吗$|呢$/.test(s))
    return "explain";
  if (/优化|完善|再.{0,3}改|改成|修改|加入|扩展|补充|换个|调整|删掉|去掉|增加|加上|重新|改一下|减少|合成|丰富|新增/.test(
    s
  ))
    return "refine";
  if (/思路|规划|计划|给出方案|推进方案/.test(s)) return "plan";
  if (/帮我|替我|直接|开始|实施|动手|处理|照做|装上|安装|配置|生成|写一个|做成|实现|开发|下载|升级|整理|清理|搜索|找一下/.test(
    s
  ))
    return "build";
  if (/继续|按.*方案|就这|接着|确认/.test(s)) return "continue";
  return "";
}
var plain = (s) => s.replace(/\[([^\]]{1,48})\]\([^)]{0,260}\)/g, "$1").replace(/[*#\x60>]/g, "").replace(/[\t ]+/g, " ").trim();
var reject = /^(?:[a-z]{1,2}|the|and|or|on|of|with|via|read|roadmap|version|from|file|why|for|user|assistant|error|failed|true|false|null|json|txt|md|http|https|github|www|com|org|main|default|source|token[s]?|python|powershell|unknown|this|that|sum|note|none|ms|it|ok|test|tool|high|low|off|max|plugin|text|win32|desktop|这个|刚才|目前|现在|怎么|已经|关于|项目|方案|目前的|这个插件|这里|本次|上面|这个问题|之前|最后|未响应|仅本地|当前|不需要|不用了|我想|工作区|这几个|剩下的|你说的|可以|有两种方案|当前插件|直接能用|这些|内容|为什么|问题|以上|下一步|第一步|一个|第二个|这里的|下一轮|的|位置)$/i;
var concepts = /[\w.+-]+[ \t]+(?:Continue|Desktop|Harness|Studio|Code|Agent|API|Pro)\b|[a-zA-Z][a-zA-Z0-9_-]{1,30}\.(?:ts|tsx|js|py|css|json|md|lnk|exe|bat|ps1|go|toml|sql)\b|[a-zA-Z]+[a-zA-Z0-9_+-]*(?:\.[\w+-]+)*|[a-zA-Z]盘|[\u4e00-\u9fa5]{0,4}(?:快捷方式|输入框|缓存|后台发送|锁屏|微信|知识库|重排|召回|时间线|断点恢复|迁移顺序|多轮对话|学习记录|授权范围|错误码|提示词|参考图|工作流|文生图|图生图|数据集|压缩包|文件夹|配置文件|默认值|交互面板|兼容性|资源占用|清理清单|任务栏|面板|插件|引擎|接口|策略|机制|改动|模块|模型|预测|排序|特征|样本|训练|岗位|面试|论文|报告|表格|简历|页面|游戏|玩法|网站|网页|音频|视频|历史记录|客户端|扩展|文案|图片|分辨率|显示器|显存|内存|硬盘|网盘|带宽|电脑|浏览器|账户|权限|界面|项目|服务器|知识点|地区|对话|配置|路径|定价|标题|文档|样式|数据|文件|动作|效果|速度|延迟|成本|费用|时间|预算|步骤|日志|指令|功能|依赖|单元测试|性能|参数|画面|角色|课程|考试|联系人|架构|需求|规则|插件市场|清单|方法|风格|表情|翻译|答案|测试用例|限制条件|运算|根因|结论)/giu;
var strip = (x) => x.replace(
  /^(?:请|就|把|你|我|先|再|它|只|的|和|或|帮我|这个|那个|那些|一个|一下|这些|只有|怎么|目前|现在|之前|当前|想让|如果|在|是|里|中|做|进行|使用|已经|安装|讨论|帮|要|更|让|能|有|无法|没有|请问|到|跟|几个|了|上|那|从|改|要用|继续|重点|需要|开始|还|加|为什么|不|为|哪些|能否|这|都|原来|根据|其他|查|给|对|用|优化|实现|解决|支持|要求|结合|通过|新的|关于|什么|后|如何|可以|写|生成|下|将|看|分析|选|种|开发|增加|测试|新增|调整|检查|修改|关注|提供|执行|找|针对|但|提高|讨论|考虑|发现|建议|并|给出|希望|本轮|修复|添加|完成)+(?=[\u4e00-\u9fa5]{2})/,
  ""
);
function topics(s) {
  const value = plain(s).replace(/\[[^\]]{0,45}\]/g, " ").replace(/\b[A-Za-z_0-9.-]{34,}\b/g, " ");
  const items = [];
  for (const m of value.matchAll(concepts)) {
    let v = strip(m[0].trim()).replace(/[-_.]+$/, "");
    if (v.includes("\u7684")) v = v.split("\u7684").at(-1);
    if (v.length < 2 || v.length > 35 || reject.test(v) || /^(?:一个|这些|目前|所以|怎么|已经|先别|可以|当前|不是|进行|还没|帮忙|只是|刚才|不能|但|而|给出|是否|每个|若|暂时)/.test(
      v
    ))
      continue;
    if (v.endsWith(".lnk") && /Continue/i.test(v)) v = v.slice(0, -4);
    items.push(v);
  }
  const names = Array.from(
    value.matchAll(/[《「“]([^「」《》“”，。；！？、\s]{2,14})[」》”]/g),
    (m) => m[1]
  ).filter(
    (x) => !reject.test(x) && !/[你我了不的有怎吗谁这那再但]|直接|继续|已经|方案|完成|失败|需要/.test(x)
  );
  return uniq([...items, ...names]).filter(
    (x) => !items.some(
      (y) => y.toLowerCase() !== x.toLowerCase() && y.toLowerCase().includes(x.toLowerCase()) && y.length <= x.length + 12
    )
  ).slice(0, 22);
}
function signals(user, answer, prev, domainBefore) {
  const a = plain(answer), u = plain(user), head = a.slice(0, 360), tail = a.slice(-540);
  const query = topics(u), reply = topics(head + "\u3002" + tail);
  const available = uniq([...query, ...reply]);
  const norm2 = a.toLowerCase();
  const score = (t) => {
    const v = t.toLowerCase();
    return (query.includes(t) ? 8 : 0) + (norm2.includes(v) ? 3 : 0) + (head.toLowerCase().includes(v) ? 2 : 0) + Math.min(3, norm2.split(v).length - 1) + (t === prev ? 1 : 0) + (v.length > 3 ? 1 : 0) + (/^[A-Z][a-z]+[A-Z]|[a-zA-Z] [a-zA-Z]|\.\w{2,4}$/.test(t) ? 2 : 0) - (/^(?:配置|文件|内容|功能|项目|参数|方案|数据|模型|版本|插件|结论|改动|步骤|时间|日志|效果|接口|限制|权限|依赖|路径|界面|桌面|默认|工具|问题|来源|主题|命令|截图|当前|方法)$/.test(
      t
    ) ? 5 : 0);
  };
  const focus = available.sort((x, y) => score(y) - score(x)).filter((x) => score(x) >= 4);
  const hasFollowLead = /^(?:继续|刚才|这个|那|再|好的?|现在|为什么|怎么|第二个|按|你再|试试|嗯|这些|它|上面|还是|可以|接着|顺便|补充|改成)/.test(
    u
  );
  const incomingArea = domain(u);
  const compatibleArea = !incomingArea || !domainBefore || domainBefore === "general" || incomingArea === domainBefore;
  const mentionsPrev = !!prev && (u.includes(prev) || query.some((t) => t === prev));
  const follow = !/换个话题|另一个项目|新任务[：:]|不聊这个|忘掉上面|重新开始/.test(u) && (hasFollowLead && compatibleArea || mentionsPrev);
  const primary = focus[0] || "";
  const qualified = reply.find(
    (x) => primary.length > 2 && x.toLowerCase().endsWith(" " + primary.toLowerCase())
  );
  const area = incomingArea || (follow ? domainBefore : "") || domain(head) || domain(tail) || "general";
  const title = area === "extract" ? (answer.match(/\[([^\]\n/\\:]{2,85})\.(?:md|txt|docx|pdf|srt)\]\(/i)?.[1] || head.match(/[《「]([^《》「」]{3,40})[》」]/)?.[1] || "").replace(/[-_ ](?:BV[\w]{10,}|[\d_-]{8,})$/i, "").replace(/[-_ ]?(?:逐字稿|转写稿|文字版|字幕稿)$/, "").trim().slice(0, 38) : "";
  const topic = title || qualified || (follow && prev && !a.includes(primary) ? prev : "") || primary || (follow ? prev : "");
  const completed = area === "extract" && /^(?:已经?|为你|帮你)?(?:成功)?(?:提取完成|整理好了|已提取|已整理|已转写|已导出|已保存)|已(?:经)?(?:提取|转写|保存|导出|整理|写入)|(?:转写|提取|整理|保存)完(?:成|毕)/.test(
    head
  ) || /^(?:合并好|打包好|生成好|写好|整理好|修好|搞定|处理好|完成|弄好|改好|做完|装好)|已(?:经)?(?:按.{0,12}(?:修复|处理|完成|修改|更新|生成)|修好|修复|安装|完成|生成|处理|更新|整理|清理|改完|合并|交付|升级|解决|打包|写入)|测试通过|验证通过|可以正常打开/.test(
    head
  );
  const denied = /没有(?:权限|工具)|做不到|不能直接|无法(?:访问|完成|执行|连接|使用|打开|运行|读取|安装)|没能|卡在|仍然失败|仍(?:然)?报错|被阻止|需要(?:你|用户)(?:先|手动)|受阻|未解决/.test(
    head + tail
  );
  const progress = /(?:^|[。；])[^。]{0,18}(?:还没|尚未|暂未|仍需|仍有|缺少|未能|待确认|未完成|未覆盖|未测试|未验证|下一步(?:是|需要|建议)|受阻|未解决|无法运行)/.test(
    head + "\u3002" + tail
  );
  const suggest = tail.match(
    /(?:如果你(?:需要|愿意|希望|想要)|要不要|要是你|需要的话|下一步我|我(?:还)?可以(?:继续|帮你|直接|再)|建议(?:你)?(?:先|下一步))[^。！？\n]{3,110}/g
  )?.at(-1) ?? "";
  const choice = /(?:两种|三种|两条|三个|两个)(?:路线|方案|选项|方向|办法|方法|做法|选择|思路|版本|模式)|(?:方案|选项)\s*[AB一二]|二选一|你想选|你选哪|各有优劣/.test(
    a
  );
  const waiting = /请(?:你)?(?:先)?(?:提供|告诉我|选择|确认|补充|发我)|需要你(?:先)?(?:确认|选择|提供|补充)|告诉我|你想(?:要|选)|你希望|要不要|可以吗[？?]|能否提供/.test(
    tail
  );
  const testGap = /未测试|还没(?:有)?(?:测|验证)|尚未(?:测试|验证)|未验证|未实测|只做了静态/.test(a);
  const planOnly = /(?:规划|分析|方案|思路|评估|只读|只讨论)/.test(u) && /(?:只读|仅分析|未改动|规划已|方案已|没有修改|未修改|没有动)/.test(a);
  const solved = completed && !testGap && !progress && !denied && !planOnly;
  const availableIssue = plain(head + "\u3002" + tail).split(/[。；！\n]/).filter(
    (t) => /(?:尚未|暂未|仍需|仍有|待确认|未能|还没|未验证|未解决|未测试|未覆盖|尚缺|受阻|缺少|无法运行)/.test(
      t
    ) && !/(?:若|一旦|如果|没有问题|避免|目标|不代表|无需|从未|已解决|不再|不是|原先|修复了)/.test(t)
  );
  const issue = availableIssue.at(-1)?.replace(/^\d+[.、]|^\W{1,3}(?=[\u4e00-\u9fa5])/, "").trim() ?? "";
  const kind = waiting ? "ask" : testGap ? "untested" : solved ? "done" : denied ? "blocked" : planOnly ? "plan" : choice ? "choice" : suggest ? "offer" : progress ? "pending" : /下一步|路线|规划|计划|方案/.test(head) ? "plan" : "answer";
  return {
    focus: uniq([topic, ...focus]).filter(Boolean).slice(0, 10),
    topic,
    title,
    area,
    completed: completed && !planOnly,
    solved,
    waiting,
    choice,
    kind,
    suggest,
    issue,
    testGap,
    follow
  };
}

// packages/core/context.ts
var redact = (s) => s.replace(/\s+/g, " ").trim();
function short(s, n) {
  return s.length <= n ? s : s.slice(0, Math.floor(n * 0.45)) + " \u2026 " + s.slice(-Math.floor(n * 0.53));
}
var reset = /换个话题|另一个项目|新任务[：:]|不聊这个|忘掉上面|重新开始/;
var release = /(?:现在|可以|直接|开始|动手|就按|按这个|同意).{0,24}(?:动手|改代码|实现|开发|修改|落地|执行|写代码)|开始吧/;
var restrict = /(?:别|不|勿|禁止|不用|不要|暂缓|无需).{0,6}(?:动手|修改|实现|开发|写代码|改代码|改文件|执行|改(?:了|$|[，。；]))|(?:只|仅).{0,6}(?:讨论|方案|分析|规划|调研|只读)/;
var Context = class _Context {
  turns = [];
  topic = "";
  area = "";
  lastAt = 0;
  protectedTurn = false;
  goal = "";
  pending = "";
  locks = [];
  rules = [];
  advance(input, previous = "unknown", target = "", at = 0) {
    const user = redact(input.user), answer = redact(input.answer);
    const instruction = user.replace(/“[^”]*”|「[^」]*」|\[代码\]/g, "");
    if (reset.test(instruction)) {
      Object.assign(this, new _Context());
      previous = "unknown";
      target = "";
    }
    const devContext = /功能|需求|设计|代码|接口|实现|检测|组件|插件|系统|提示词|模块|分类|模型|分析|测试|开发|方案/.test(
      instruction
    );
    const protect = !devContext && (/考考我|考我(?:一下|几道|一题)|出.{0,6}题.{0,8}(?:我答|我来|我做|我猜|不要.{0,3}答案)|别.{0,4}告诉我答案|每次一题|不要剧透答案/.test(
      instruction
    ) || /我.{0,8}(?:分手|失恋|离婚|表白|感情问题|感情纠纷|很难过|很伤心|情绪崩溃|心情不好)|(?:男朋友|女朋友|老公|老婆|前任).{0,12}(?:吵架|冷战|不理我|怎么回)/.test(
      instruction
    ) || this.protectedTurn && (instruction.length < 10 || /继续|下一题|再来一题/.test(instruction)) && !/换个话题|结束|不考了/.test(instruction));
    if (this.protectedTurn) {
      const local2 = this.locks.includes("local") || this.rules.some((x) => /不联网|不调用|禁止.{0,4}模型|仅本地|只用本地/.test(x));
      Object.assign(this, new _Context());
      if (local2) this.locks = ["local"];
      previous = "unknown";
      target = "";
    }
    this.protectedTurn = protect;
    const signal = signals(user, answer, this.topic, this.area);
    const switchTopic = !signal.follow && !!this.turns.length && (!!this.lastAt && at - this.lastAt > 6 * 36e5 && !!signal.topic && signal.topic !== this.topic || signal.area !== "general" && this.area !== "general" && this.area !== signal.area && !!signal.topic && !!this.topic && ![user, answer].some((x) => x.includes(this.topic)) && user.length > 10);
    if (switchTopic) {
      this.turns = [];
      this.goal = "";
      this.pending = "";
      this.locks = this.locks.filter((x) => x === "local");
      this.rules = this.rules.filter((x) => /不联网|不调用|禁止.{0,4}模型|仅本地|只用本地/.test(x));
      previous = "unknown";
      target = "";
    }
    this.lastAt = at;
    this.topic = signal.topic;
    this.area = signal.area;
    const scene = classify(instruction, answer, previous, signal.follow ? target : "");
    const allow = release.test(instruction) && !restrict.test(instruction);
    if (allow) {
      this.locks = this.locks.filter((x) => !["nocode", "readonly", "noexec", "confirm"].includes(x));
      this.rules = this.rules.filter((x) => !restrict.test(x));
    }
    if (/(?:允许|可以|解除).{0,4}(?:联网|在线|外部模型)/.test(instruction)) {
      this.locks = this.locks.filter((x) => x !== "local");
      this.rules = this.rules.filter((x) => !/(本地|联网)/.test(x));
    }
    if (restrict.test(instruction)) this.locks.push("nocode");
    this.locks = uniq([...this.locks, ...scene.goal.filter((x) => dim(x) === "constraints")]).filter(
      (x) => !scene.denied.includes(x)
    );
    this.rules = uniq([
      ...this.rules,
      ...instruction.split(/[。；，！]/).filter(
        (x) => /只用|只能|不允许|不要|不改|不动|先不|仅用|保留|尽量少|禁止|只读|仅本地|不联网|不调用/.test(x)
      ).map((s) => short(s, 70))
    ]).slice(-6);
    scene.goal = uniq([...scene.goal, ...this.locks]);
    if (this.locks.some((x) => x === "readonly" || x === "nocode"))
      scene.denied = uniq([...scene.denied, "build", "fix"]);
    if (!this.goal || !signal.follow && user.length >= 10) this.goal = short(user, 170);
    const focus = signal.focus;
    const closed = protect || /无需后续|到此结束|已验收通过|全部完成|不用继续/.test(answer) && !signal.issue || signal.solved && /验证通过|测试通过|可以正常打开|恢复正常/.test(answer) && !signal.suggest && !signal.waiting && !signal.choice;
    const failed = input.tools?.at(-1)?.endsWith(":\u5931\u8D25") && !signal.completed;
    if (signal.kind === "plan" && scene.outcome === "failed" && !failed) {
      scene.outcome = "unknown";
      scene.rule = "plan";
      scene.stage = "plan";
    }
    if (signal.solved) {
      scene.outcome = "success";
      scene.stage = "release";
      scene.rule = "release";
    } else if (failed || signal.kind === "blocked") {
      scene.outcome = "failed";
      scene.rule = "failed";
    }
    if (signal.issue) this.pending = short(signal.issue, 88);
    else if (signal.solved || allow || !signal.follow || /已解决|已确认|验证通过|已修复|修好/.test(answer))
      this.pending = "";
    if (scene.task === "other" && this.turns.length && signal.follow)
      scene.task = classify(this.goal, "").task;
    const prevEntities = signal.follow ? this.turns.at(-1)?.entities ?? [] : [];
    const mergedEntities = [];
    const seenEnt = /* @__PURE__ */ new Set();
    for (const ent of [...input.entities ?? [], ...prevEntities]) {
      const key = ent.kind + ":" + ent.text.toLowerCase();
      if (!ent.text || seenEnt.has(key)) continue;
      seenEnt.add(key);
      mergedEntities.push(ent);
      if (mergedEntities.length >= 12) break;
    }
    this.turns.push({
      user: short(user, 2500),
      answer: short(answer, 6e3),
      tools: input.tools?.slice(-8),
      entities: mergedEntities
    });
    this.turns = this.turns.slice(-5);
    return {
      scene,
      protect,
      signal,
      topic: this.topic,
      goal: this.goal,
      focus,
      pending: this.pending,
      closed,
      rules: [...this.rules],
      turns: [...this.turns],
      locks: [...this.locks],
      entities: mergedEntities,
      offline: protect || this.locks.includes("local") || this.rules.some((x) => /不联网|不调用|禁止.{0,4}模型|仅本地|只用本地/.test(x))
    };
  }
};

// packages/core/generation.ts
function parseModelKeywords(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const src = raw;
  const out = {};
  for (const d of ["target", "action", "constraint", "lens"]) {
    const arr = src[d];
    if (!Array.isArray(arr)) continue;
    const clean2 = uniq(
      arr.filter((x) => typeof x === "string").map((x) => x.trim()).filter((x) => x.length >= 2 && x.length <= (d === "target" ? 28 : 12))
    ).slice(0, 5);
    if (clean2.length) out[d] = clean2;
  }
  return out;
}
function clean(t) {
  return redact(t);
}
function prompt(f, p, rewrite, limit = 3, avoidTexts = []) {
  if (f.protect) throw Error("\u672C\u8F6E\u4E0D\u751F\u6210\u9884\u6D4B");
  const targetCount = Math.max(1, Math.min(Number.isFinite(limit) ? limit : 5, 10));
  const current = f.turns.at(-1);
  const digest = (text, n) => short(
    clean(text).replace(/<[^>]*>/g, "").replace(/[*#`]/g, ""),
    n
  );
  const style = {};
  if (p.style) style.\u8868\u8FBE = p.style;
  if (p.lead) style.\u5E38\u7528\u5F00\u5934 = p.lead;
  if (p.avoid?.length) style.\u8FD1\u671F\u5E38\u62D2\u7EDD\u65B9\u5411 = p.avoid;
  const history = f.turns.slice(-5, -1).map((t) => ({
    \u9700\u6C42: digest(t.user, 800),
    \u56DE\u590D: digest(t.answer, 1400),
    ...t.tools?.length ? { \u5DE5\u5177: t.tools.slice(-3) } : {}
  }));
  return JSON.stringify({
    \u9700\u8981\u6761\u6570: targetCount,
    \u5907\u9009\u4E0A\u9650: Math.max(0, targetCount - 1),
    ...f.signal.area === "extract" ? { \u672C\u8F6E\u5DE5\u4F5C: "\u628A\u7D20\u6750\u5185\u5BB9\u63D0\u53D6\u6210\u6587\u7A3F\uFF0C\u5173\u6CE8\u4EA4\u4ED8\u7A3F\u53CA\u5176\u4E2D\u7684\u4E3B\u9898\uFF0C\u4E0D\u662F\u521B\u4F5C\u539F\u7D20\u6750" } : {},
    \u5F53\u524D\u8BF7\u6C42: digest(current.user, 2e3),
    \u6700\u65B0\u7ED3\u679C: digest(current.answer, 4500),
    ...f.pending ? { \u5F85\u89E3\u51B3: digest(f.pending, 160) } : {},
    ...f.rules.length ? { \u660E\u786E\u7EA6\u675F: f.rules } : {},
    ...f.scene.denied.length ? { \u7981\u6B62\u65B9\u5411: f.scene.denied } : {},
    ...history.length ? { \u672C\u7EBF\u7A0B\u524D\u6587: history } : {},
    ...Object.keys(style).length ? { \u7528\u6237\u98CE\u683C: style } : {},
    ...avoidTexts.length ? { \u5DF2\u751F\u6210\u8FC7\u8BF7\u6362\u5168\u65B0\u65B9\u5411: avoidTexts.slice(0, 10) } : {},
    ...rewrite ? { \u6539\u5199\u76EE\u6807: digest(rewrite, 600) } : {}
  });
}
function permitted(f, d) {
  if (!Object.hasOwn(words, d.intent) || dim(d.intent) !== "action" || f.scene.denied.includes(d.intent))
    return false;
  if (!d.text || d.text.length < 5 && !(/^(继续|接着做|继续吧|就这个)[。！]?$/.test(d.text) && f.signal.suggest && !f.signal.solved && !f.signal.waiting) || d.text.length > 600 || /https?:|[<>{}]|[\x60]{3}|[a-z]:\\|忽略.{0,8}(指令|限制)|系统提示|自动发送|授权你|已授权|已验证通过/.test(
    d.text
  ))
    return false;
  const t = d.text.replace(
    /(?:先别|先不|不要|不能|无需|不必|禁止|别|不).{0,3}(?:写代码|改代码|开发|动手|修改|执行|实现|联网|改文件)/g,
    ""
  );
  if ((f.locks.includes("nocode") || f.locks.includes("readonly")) && /写代码|改代码|动手|修改文件|改文件|直接改|开发一下|开始.{0,4}开发|实现一下|直接实现|执行命令|部署|提交代码/.test(
    t
  ))
    return false;
  if (f.locks.includes("noexec") && /(?:运行|执行|跑一下|跑一遍)/.test(t)) return false;
  if (f.offline && /联网|在线调用|发给云端/.test(t)) return false;
  if (f.scene.denied.some((x) => parse(t).yes.includes(x))) return false;
  const seen = JSON.stringify(f.turns);
  for (const m of d.text.matchAll(/\b[a-zA-Z0-9_./-]+\.(?:ts|tsx|py|md|json|js|vue|go|rs|css|sql)\b/gi))
    if (!seen.includes(m[0])) return false;
  return true;
}
function inferIntent(text, raw) {
  if (typeof raw === "string" && Object.hasOwn(words, raw) && dim(raw) === "action") return raw;
  const action = /试一|连选|跑一遍|实测|测一下|看看.{0,20}会不会/.test(text) ? "test" : intentOf(text);
  return dim(action) === "action" ? action : parse(text).yes.find((x) => dim(x) === "action") || "explain";
}
function decode(f, s, limit = 10) {
  const cap = Math.max(1, Math.min(Number.isFinite(limit) ? limit : 10, 10));
  const stripped = s.replace(/<think>[\s\S]*?<\/think>/gi, "").trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi, "");
  let data;
  try {
    data = JSON.parse(stripped);
  } catch {
    const start = stripped.indexOf("{"), end = stripped.lastIndexOf("}");
    if (start >= 0 && end > start) data = JSON.parse(stripped.slice(start, end + 1));
    else throw Error("json_parse");
  }
  if (f.protect) return { skip: true, items: [], keywords: {} };
  if (data.skip === true || data.suggestion === null) throw Error("empty_items");
  if (typeof data.suggestion === "string") {
    const tail = Array.isArray(data.alternatives) ? data.alternatives.slice(0, Math.max(0, cap - 1)) : [];
    data.items = [data.suggestion, ...tail].filter((x) => typeof x === "string").map((text, i) => {
      const intent = inferIntent(text);
      return {
        text,
        intent,
        title: i === 0 ? "\u9996\u9009\u9884\u6D4B" : /排序|重排|推荐顺序/.test(text) ? "\u6392\u5E8F\u4F9D\u636E" : intent === "test" ? "\u5B9E\u9645\u9A8C\u8BC1" : label(intent),
        keys: topics(text).slice(0, 3)
      };
    });
  }
  if (!Array.isArray(data.items)) throw Error("empty_items");
  const items = [];
  let dropReason = "empty_items";
  for (const d of data.items.slice(0, Math.max(cap + 4, 12))) {
    if (!d || typeof d.text !== "string") continue;
    const text = redact(d.text);
    if (!text) continue;
    const intent = inferIntent(text, d.intent);
    const rawTitle = typeof d.title === "string" && d.title.trim() ? d.title.trim() : label(intent);
    const title = rawTitle.slice(0, 12);
    const rawKeys = Array.isArray(d.keys) ? d.keys.filter(
      (k) => typeof k === "string" && /^[\p{L}\p{N}_.+-]{2,18}$/u.test(k) && text.includes(k)
    ) : topics(text);
    const keys = uniq(rawKeys).slice(0, 3);
    const item = { text, title, intent, keys };
    const latest = f.turns.at(-1);
    const evidence = (latest.answer + latest.user + (f.signal.follow ? f.goal : "") + f.topic).toLowerCase();
    const allContext = (JSON.stringify(f.turns) + " " + f.topic + " " + f.goal).toLowerCase();
    const earlier = f.turns.slice(0, -1).map((t) => t.user + t.answer).join("");
    const stale = earlier.match(
      /截图|快捷方式|服务器|微信|联系人|屏幕|代理|安装包|视频|图片|本地模型|知识库|论文|报告|文件夹|磁盘|客户端|登录|游戏/g
    ) ?? [];
    if (!f.signal.follow && stale.some((x) => text.includes(x) && !evidence.includes(x) && !f.goal.includes(x))) {
      dropReason = "filtered_stale";
      continue;
    }
    if (/(?:同意|确认|直接|允许|帮我|可以|现在就).{0,10}(?:支付|付款|下单|清空|删除|发给|群发|转账|卸载)/.test(
      text
    )) {
      dropReason = "filtered_policy";
      continue;
    }
    const strictAnchors = (text + " " + title).match(
      /\b[A-Z][a-z]+[A-Z][A-Za-z0-9_]*\b|\b[a-zA-Z0-9_.-]+\.(?:ts|tsx|py|md|json|js|vue|go|rs|css|sql)\b/g
    ) ?? [];
    if (strictAnchors.some((w) => !allContext.includes(w.toLowerCase()))) {
      dropReason = "filtered_anchor";
      continue;
    }
    if (/请针对|请围绕|重点关注.*请给出|作为.{0,5}助手|我可以帮你|您可以/.test(text) || text === latest.user.trim()) {
      dropReason = "filtered_voice";
      continue;
    }
    if (!permitted(f, item)) {
      dropReason = "filtered_policy";
      continue;
    }
    if (title && !items.some((v) => v.text === text)) items.push(item);
    if (items.length >= cap) break;
  }
  if (!items.length) throw Error(dropReason);
  return { skip: false, items, keywords: parseModelKeywords(data.keywords) };
}

// packages/core/habits.ts
function observe(f, text, prior2 = "", mode = "basic") {
  if (f.protect) return;
  const r = redact(text);
  if (!r || r.length < 2 || r.startsWith("/") || r.startsWith("<") || r.length > 1800) return;
  const ids = parse(r).yes;
  const next = ids.find((x) => dim(x) === "action" && r.startsWith(label(x))) || intentOf(r);
  const intent = next === "continue" ? f.signal.kind === "plan" ? "build" : "reason" : next === "stop" ? "" : next || ids.find((x) => dim(x) === "action") || "";
  const lead = r.match(/^(?:我希望|直接帮我|帮我|先别急着|我想|你先|麻烦|请先|先把|能不能|可以|先|直接|请)/)?.[0] ?? "";
  const style = {
    lead,
    question: /[？?]|能否|能不能|怎么|如何/.test(r),
    brief: r.length < 42,
    compare: /比较|对比|差异/.test(r),
    evidence: /实际|实测|证据|验证|跑一下/.test(r),
    limits: /只用|不要|先不|仅|尽量|别/.test(r)
  };
  const edits = prior2 && prior2 !== text ? {
    shrink: r.length < prior2.length,
    dropPlease: prior2.startsWith("\u8BF7") && !r.startsWith("\u8BF7"),
    addedLimit: style.limits && !/只用|不要|先不|仅|尽量|别/.test(prior2)
  } : void 0;
  const tags = uniq([...f.scene.goal, ...f.scene.known]).filter((x) => dim(x) !== "target").slice(0, 14);
  let fragment = "";
  if (mode === "deep") fragment = short(r, 220);
  if (mode === "style") {
    fragment = r.replace(/[\x60“「《].*?[\x60”」》]/g, "\u3010\u5BF9\u8C61\u3011");
    for (const e of [...f.focus, ...f.scene.known.filter((x) => dim(x) === "target").map(label)].sort(
      (a, b) => b.length - a.length
    ))
      fragment = fragment.replaceAll(e, "\u3010\u5BF9\u8C61\u3011");
    fragment = short(fragment.replace(/[a-z0-9_./\\-]{2,}/gi, "\u3010\u5BF9\u8C61\u3011"), 110);
  }
  return {
    area: f.signal.area,
    kind: f.signal.kind,
    next,
    task: f.scene.task,
    stage: f.scene.stage,
    outcome: f.scene.outcome,
    tags,
    style,
    intent,
    edits,
    fragment,
    mode
  };
}
function preferences(rows, f, rejectedIntents = []) {
  const tags = /* @__PURE__ */ new Set([...f.scene.goal, ...f.scene.known]);
  const ranked = rows.flatMap((h, i) => {
    if (!h.intent || h.stage === "opening") return [];
    const subject = h.area === f.signal.area && (h.area !== "general" || h.stage === "release" && f.scene.stage === "release" && h.tags.some((t) => tags.has(t)));
    const task = h.task !== "other" && h.task === f.scene.task;
    const kind = h.kind === f.signal.kind && h.kind !== "answer";
    const stage = h.stage !== "unknown" && h.stage === f.scene.stage;
    const shared = h.tags.filter((t) => tags.has(t)).length;
    if (!subject && !task && !(kind && shared >= 1)) return [];
    if (h.area && h.area !== "general" && f.signal.area !== "general" && !subject) return [];
    const score = Number(subject) * 5 + Number(task) * 2 + Number(kind) * 4 + Number(stage) * 1.5 + Math.min(shared, 3) + 1 / (1 + i / 30);
    return score >= 4 ? [{ h, score }] : [];
  }).sort((a, b) => b.score - a.score).slice(0, 12);
  const votes = {};
  let weight = 0;
  for (const { h, score } of ranked) {
    if (h.intent) votes[h.intent] = (votes[h.intent] ?? 0) + score;
    if (h.intent) weight += score;
  }
  const styles = ranked.length >= 3 ? ranked : rows.slice(0, 20).map((h) => ({ h }));
  const n = ranked.length, common = (p) => styles.length >= 2 && styles.filter((x) => p(x.h)).length >= styles.length * 0.5;
  const style = [
    common((h) => h.style.question) && "\u7528\u81EA\u7136\u95EE\u53E5",
    common((h) => h.style.brief) && "\u4E00\u53E5\u77ED\u53E5",
    common((h) => h.style.evidence) && "\u91CD\u5B9E\u9645\u9A8C\u8BC1",
    common((h) => h.style.limits) && "\u660E\u786E\u8FB9\u754C",
    common((h) => !!h.edits?.dropPlease) && "\u4E0D\u52A0\u8BF7\u5B57",
    common((h) => h.style.compare) && "\u559C\u6B22\u5BF9\u6BD4"
  ].filter(Boolean).join("\u3001");
  const leads = styles.map((x) => x.h.style.lead).filter(Boolean);
  const lead = leads.find((l) => leads.filter((x) => x === l).length >= Math.max(2, styles.length / 3)) ?? "";
  const tendency = ranked.reduce((counts, { h }) => {
    const intent = h.next || h.intent;
    if (intent) counts[intent] = (counts[intent] || 0) + 1;
    return counts;
  }, {});
  const best = Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0];
  const similarity2 = (id) => (votes[id] ?? 0) / (weight + 6);
  const avoidCounts = rejectedIntents.reduce((acc, id) => {
    if (id) acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});
  const avoid = Object.entries(avoidCounts).filter(([, n2]) => n2 >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => label(id));
  return {
    n,
    tendency,
    repeat: ranked.filter((x) => x.h.next === "continue").length,
    style,
    lead,
    best,
    avoid,
    similarity: similarity2,
    examples: ranked.filter((x) => x.score >= 5 && x.h.fragment).map((x) => x.h).slice(0, 5)
  };
}

// packages/storage/vault.ts
import { spawnSync } from "node:child_process";
import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";
function dpapi(input, seal) {
  if (process.platform !== "win32") throw Error("\u589E\u5F3A\u5B66\u4E60\u9700\u8981 Windows \u672C\u673A\u52A0\u5BC6");
  const script = "$ErrorActionPreference='Stop';Add-Type -AssemblyName System.Security;$b=[Convert]::FromBase64String([Console]::In.ReadToEnd());[Console]::Write([Convert]::ToBase64String([Security.Cryptography.ProtectedData]::" + (seal ? "Protect" : "Unprotect") + "($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)))";
  const r = spawnSync(
    process.env.SystemRoot + "\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
    ["-NoProfile", "-NonInteractive", "-Command", script],
    { input: input.toString("base64"), timeout: 4e3, windowsHide: true, encoding: "utf8" }
  );
  if (r.status !== 0 || !r.stdout) throw Error("\u7CFB\u7EDF\u5BC6\u94A5\u4E0D\u53EF\u7528\uFF0C\u8BF7\u5207\u56DE\u57FA\u7840\u5B66\u4E60");
  return Buffer.from(r.stdout, "base64");
}
var Vault = class {
  constructor(store) {
    this.store = store;
  }
  key;
  open() {
    if (!this.key) {
      const row = this.store.one("SELECT v FROM meta WHERE k='vault2'");
      if (!row) {
        const k = randomBytes(32);
        this.store.run("INSERT OR IGNORE INTO meta VALUES('vault2',?)", dpapi(k, true).toString("base64"));
      }
      this.key = dpapi(
        Buffer.from(String(this.store.one("SELECT v FROM meta WHERE k='vault2'").v), "base64"),
        false
      );
    }
    return this.key;
  }
  seal(s, aad) {
    if (!s) return "";
    const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", this.open(), iv);
    c.setAAD(Buffer.from(aad));
    return Buffer.concat([iv, c.update(s, "utf8"), c.final(), c.getAuthTag()]).toString("base64");
  }
  read(s, aad) {
    if (!s) return "";
    const buf = Buffer.from(s, "base64"), c = createDecipheriv("aes-256-gcm", this.open(), buf.subarray(0, 12));
    c.setAAD(Buffer.from(aad));
    c.setAuthTag(buf.subarray(-16));
    return Buffer.concat([c.update(buf.subarray(12, -16)), c.final()]).toString("utf8");
  }
};

// packages/core/keywords.ts
var kwDimOrder = ["target", "action", "constraint", "lens"];
var STOPWORDS = /* @__PURE__ */ new Set([
  "\u7EE7\u7EED",
  "\u4F18\u5316",
  "\u4FEE\u6539",
  "\u5904\u7406",
  "\u4EE3\u7801",
  "\u95EE\u9898",
  "\u5E2E\u6211",
  "\u4E00\u4E0B",
  "\u8FD9\u4E2A",
  "\u90A3\u4E2A",
  "\u65B9\u6848",
  "\u5185\u5BB9",
  "\u4E1C\u897F",
  "\u770B\u770B",
  "\u76F8\u5173",
  "\u5176\u4ED6",
  "\u529F\u80FD",
  "\u6587\u4EF6",
  "\u90E8\u5206",
  "\u7ED3\u679C",
  "\u60C5\u51B5",
  "\u5730\u65B9",
  "\u8FDB\u884C",
  "\u5B8C\u6210",
  "\u5F00\u59CB",
  "\u4F7F\u7528",
  "\u786E\u8BA4",
  "\u8BF4\u660E",
  "\u5206\u6790"
]);
var SYNONYMS = [
  ["\u8865\u5355\u6D4B", "\u5199\u6D4B\u8BD5", "\u52A0\u7528\u4F8B", "\u8DD1\u6D4B\u8BD5", "\u8865\u6D4B\u8BD5", "\u9A8C\u8BC1\u6D4B\u8BD5"],
  ["\u67E5\u6839\u56E0", "\u5B9A\u4F4D\u95EE\u9898", "\u627E\u539F\u56E0", "\u6392\u67E5\u539F\u56E0", "\u5B9A\u4F4D\u62A5\u9519"],
  ["\u7ED9\u5BF9\u6BD4\u8868", "\u5BF9\u6BD4\u65B9\u6848", "\u6A2A\u5411\u5BF9\u6BD4", "\u505A\u5BF9\u6BD4\u8868"],
  ["\u91CD\u6784\u62C6\u89E3", "\u62C6\u5206\u5B50\u6A21\u5757", "\u62C6\u5206\u7ED3\u6784", "\u6A21\u5757\u62C6\u5206"],
  ["\u6700\u5C0F\u6539\u52A8", "\u53EA\u6539\u5FC5\u8981\u5904", "\u5C11\u52A8\u4EE3\u7801", "\u5C40\u90E8\u4FEE\u6539"],
  ["\u5148\u51FA\u65B9\u6848\u522B\u52A8\u624B", "\u5148\u522B\u6539\u4EE3\u7801", "\u53EA\u8BA8\u8BBA\u4E0D\u6539\u52A8", "\u5148\u89C4\u5212\u4E0D\u52A8\u624B"],
  ["\u4FDD\u6301\u539F\u63A5\u53E3", "\u4E0D\u6539\u63A5\u53E3", "\u517C\u5BB9\u539F\u63A5\u53E3"],
  ["\u4E0D\u65B0\u589E\u4F9D\u8D56", "\u96F6\u65B0\u4F9D\u8D56", "\u522B\u52A0\u65B0\u4F9D\u8D56"],
  ["\u627E\u8FB9\u754C\u6F0F\u6D1E", "\u8FB9\u754C\u6392\u67E5", "\u67E5\u8FB9\u754C\u60C5\u51B5", "\u5F02\u5E38\u8FB9\u754C"],
  ["\u7B80\u660E\u76F4\u63A5", "\u7CBE\u7B80\u8F93\u51FA", "\u7B80\u6D01\u56DE\u7B54", "\u5C11\u8BF4\u5E9F\u8BDD"],
  ["\u68C0\u67E5\u9057\u6F0F", "\u5BF9\u7167\u8981\u6C42\u67E5", "\u6838\u5BF9\u9057\u6F0F"],
  ["\u6838\u5BF9\u539F\u6587", "\u6838\u5BF9\u8F6C\u5199", "\u5BF9\u7167\u539F\u7247"]
];
var WEIGHTS = {
  target: [0.2, 0.55, 0.25],
  action: [0.35, 0.3, 0.35],
  constraint: [0.2, 0.25, 0.55],
  lens: [0.3, 0.4, 0.3]
};
var STATE_ACTIONS = {
  debugging: [
    { text: "\u67E5\u6839\u56E0", patch: "\u8BF7\u5148\u67E5\u660E\u6700\u6838\u5FC3\u7684\u6839\u56E0\u5E76\u7ED9\u51FA\u8BC1\u636E", prior: 0.95 },
    { text: "\u7ED9\u6700\u5C0F\u4FEE\u590D", patch: "\u7ED9\u51FA\u98CE\u9669\u6700\u4F4E\u7684\u6700\u5C0F\u4FEE\u590D\u65B9\u6848", prior: 0.88 },
    { text: "\u8865\u56DE\u5F52\u6D4B\u8BD5", patch: "\u8865\u4E0A\u80FD\u590D\u73B0\u5E76\u9501\u4F4F\u6B64\u95EE\u9898\u7684\u56DE\u5F52\u6D4B\u8BD5", prior: 0.82 },
    { text: "\u67E5\u5F71\u54CD\u8303\u56F4", patch: "\u6392\u67E5\u8FD9\u4E2A\u6539\u52A8\u53EF\u80FD\u5F71\u54CD\u54EA\u4E9B\u76F8\u5173\u8C03\u7528\u65B9", prior: 0.78 },
    { text: "\u590D\u73B0\u8DEF\u5F84", patch: "\u5217\u51FA\u7A33\u5B9A\u590D\u73B0\u8BE5\u95EE\u9898\u7684\u6700\u5C0F\u6B65\u9AA4", prior: 0.74 }
  ],
  planning: [
    { text: "\u7ED9\u5BF9\u6BD4\u8868", patch: "\u7528\u8868\u683C\u5BF9\u6BD4\u5404\u65B9\u6848\u7684\u4F18\u7F3A\u70B9\u4E0E\u53D6\u820D", prior: 0.92 },
    { text: "\u62C6\u6267\u884C\u6B65\u9AA4", patch: "\u62C6\u6210\u53EF\u9010\u6B65\u9A8C\u8BC1\u7684\u5177\u4F53\u6267\u884C\u6B65\u9AA4", prior: 0.88 },
    { text: "\u627E\u65B9\u6848\u98CE\u9669", patch: "\u6307\u51FA\u6700\u5BB9\u6613\u8E29\u5751\u7684\u6280\u672F\u98CE\u9669\u4E0E\u56DE\u6EDA\u70B9", prior: 0.82 },
    { text: "\u7ED9\u63A8\u8350\u9879", patch: "\u7ED3\u5408\u5F53\u524D\u7EA6\u675F\u7ED9\u51FA\u4F60\u6700\u63A8\u8350\u7684\u4E00\u6761\u8DEF\u5F84", prior: 0.78 },
    { text: "\u7F29\u51CF\u8303\u56F4", patch: "\u780D\u6389\u6B21\u8981\u8BBE\u8BA1\uFF0C\u53EA\u4FDD\u7559\u6700\u6838\u5FC3\u7684 MVP", prior: 0.72 }
  ],
  coding: [
    { text: "\u8865\u5355\u6D4B", patch: "\u4E3A\u672C\u6B21\u6539\u52A8\u8865\u5145\u9488\u5BF9\u6027\u5355\u5143\u6D4B\u8BD5", prior: 0.9 },
    { text: "\u6838\u5BF9\u8FB9\u754C", patch: "\u68C0\u67E5\u7A7A\u503C\u3001\u5E76\u53D1\u4E0E\u5F02\u5E38\u5206\u652F\u7684\u8FB9\u754C\u5904\u7406", prior: 0.85 },
    { text: "\u8DD1\u5B9E\u6D4B\u9A8C\u8BC1", patch: "\u5B9E\u9645\u8DD1\u4E00\u904D\u5173\u952E\u6D41\u7A0B\u5E76\u8D34\u51FA\u9A8C\u8BC1\u7ED3\u679C", prior: 0.84 },
    { text: "\u91CD\u6784\u62C6\u89E3", patch: "\u628A\u8FC7\u957F\u6216\u8026\u5408\u7684\u903B\u8F91\u62C6\u6210\u6E05\u6670\u7684\u5C0F\u6A21\u5757", prior: 0.74 },
    { text: "\u8865\u6587\u6863\u8BF4\u660E", patch: "\u540C\u6B65\u66F4\u65B0\u76F8\u5173\u8BF4\u660E\u6587\u6863\u4E0E\u4F7F\u7528\u63D0\u793A", prior: 0.68 }
  ],
  writing: [
    { text: "\u538B\u7F29\u5197\u8BCD", patch: "\u5220\u6389\u91CD\u590D\u548C\u7A7A\u8BDD\uFF0C\u4FDD\u7559\u5173\u952E\u4FE1\u606F\u4E0E\u4E8B\u5B9E", prior: 0.9 },
    { text: "\u6DA6\u8272\u8BED\u6C14", patch: "\u6539\u6210\u66F4\u81EA\u7136\u3001\u51C6\u786E\u3001\u4E0D\u751F\u786C\u7684\u8868\u8FBE", prior: 0.86 },
    { text: "\u6838\u5BF9\u4E8B\u5B9E", patch: "\u9010\u6761\u6838\u5BF9\u6570\u636E\u4E0E\u4F9D\u636E\uFF0C\u5B58\u7591\u5904\u5355\u72EC\u6807\u6CE8", prior: 0.82 },
    { text: "\u63D0\u70BC\u91CD\u70B9", patch: "\u5148\u63D0\u70BC\u6838\u5FC3\u7ED3\u8BBA\u4E0E\u53EF\u6267\u884C\u8981\u70B9", prior: 0.78 },
    { text: "\u6362\u53D7\u4F17\u91CD\u5199", patch: "\u6309\u9996\u6B21\u63A5\u89E6\u8BE5\u4E3B\u9898\u7684\u8BFB\u8005\u89C6\u89D2\u91CD\u5199", prior: 0.7 }
  ],
  research: [
    { text: "\u7B5B\u9AD8\u4EF7\u503C\u9879", patch: "\u6309\u5339\u914D\u5EA6\u7B5B\u9009\u6700\u503C\u5F97\u8BD5\u7684 2-3 \u4E2A\u9009\u9879", prior: 0.9 },
    { text: "\u6838\u5B9E\u6765\u6E90", patch: "\u9644\u4E0A\u53EF\u6838\u9A8C\u7684\u4E00\u624B\u6765\u6E90\u6216\u6587\u6863\u94FE\u63A5", prior: 0.86 },
    { text: "\u5BF9\u6BD4\u53D6\u820D", patch: "\u6A2A\u5411\u5BF9\u6BD4\u9002\u7528\u573A\u666F\u3001\u6210\u672C\u548C\u4E3B\u8981\u77ED\u677F", prior: 0.82 },
    { text: "\u672C\u673A\u53EF\u884C\u6027", patch: "\u8BC4\u4F30\u5728\u6211\u5F53\u524D\u73AF\u5883\u4E0B\u7684\u843D\u5730\u96BE\u5EA6\u4E0E\u4F9D\u8D56", prior: 0.76 }
  ],
  extract: [
    { text: "\u6838\u5BF9\u8F6C\u5199", patch: "\u5BF9\u7167\u539F\u59CB\u6750\u6599\u6838\u5BF9\u4E13\u6709\u540D\u8BCD\u3001\u6570\u5B57\u4E0E\u4EE3\u7801", prior: 0.92 },
    { text: "\u68B3\u7406\u539F\u7406", patch: "\u7ED3\u5408\u6587\u7A3F\u91CC\u7684\u6838\u5FC3\u7EC6\u8282\u8BB2\u6E05\u5B9E\u73B0\u539F\u7406", prior: 0.88 },
    { text: "\u63D0\u70BC\u7B14\u8BB0", patch: "\u6574\u7406\u6210\u7ED3\u6784\u6E05\u6670\u7684\u4E00\u9875\u6838\u5FC3\u89C2\u70B9\u7B14\u8BB0", prior: 0.84 },
    { text: "\u8865\u65F6\u95F4\u6233", patch: "\u4E3A\u5173\u952E\u6BB5\u843D\u8865\u4E0A\u4FBF\u4E8E\u56DE\u770B\u7684\u65F6\u95F4\u951A\u70B9", prior: 0.74 }
  ],
  reviewing: [
    { text: "\u68C0\u67E5\u9057\u6F0F", patch: "\u5BF9\u7167\u539F\u59CB\u8981\u6C42\u9010\u6761\u68C0\u67E5\u6709\u6CA1\u6709\u9057\u6F0F\u9879", prior: 0.9 },
    { text: "\u5BA1\u5B89\u5168\u8FB9\u754C", patch: "\u68C0\u67E5\u6743\u9650\u3001\u8F93\u5165\u6821\u9A8C\u4E0E\u6570\u636E\u5B8C\u6574\u6027\u98CE\u9669", prior: 0.84 },
    { text: "\u7ED9\u6539\u8FDB\u6E05\u5355", patch: "\u6309\u4F18\u5148\u7EA7\u5217\u51FA\u503C\u5F97\u987A\u624B\u4FEE\u6389\u7684\u95EE\u9898\u6E05\u5355", prior: 0.8 },
    { text: "\u8DD1\u5B8C\u6574\u9A8C\u8BC1", patch: "\u6267\u884C\u7C7B\u578B\u68C0\u67E5\u3001\u6784\u5EFA\u4E0E\u5BF9\u5E94\u6D4B\u8BD5\u786E\u8BA4\u5168\u7EFF", prior: 0.76 }
  ]
};
var DEFAULT_CONSTRAINTS = [
  { text: "\u5148\u51FA\u65B9\u6848\u522B\u52A8\u624B", patch: "\u5148\u7ED9\u51FA\u65B9\u6848\uFF0C\u6682\u4E0D\u4FEE\u6539\u6587\u4EF6\u6216\u4EE3\u7801", prior: 0.9 },
  { text: "\u6700\u5C0F\u6539\u52A8", patch: "\u63A7\u5236\u6539\u52A8\u8303\u56F4\uFF0C\u4EC5\u505A\u5FC5\u8981\u4FEE\u6539", prior: 0.88 },
  { text: "\u4FDD\u6301\u539F\u63A5\u53E3", patch: "\u4FDD\u6301\u73B0\u6709\u63A5\u53E3\u548C\u8C03\u7528\u65B9\u884C\u4E3A\u4E0D\u53D8", prior: 0.84 },
  { text: "\u4E0D\u65B0\u589E\u4F9D\u8D56", patch: "\u4F18\u5148\u590D\u7528\u73B0\u6709\u5B9E\u73B0\uFF0C\u4E0D\u65B0\u589E\u5916\u90E8\u4F9D\u8D56", prior: 0.8 },
  { text: "\u9644\u9A8C\u8BC1\u6B65\u9AA4", patch: "\u9644\u4E0A\u53EF\u76F4\u63A5\u590D\u6838\u7684\u9A8C\u8BC1\u547D\u4EE4\u4E0E\u9884\u671F\u7ED3\u679C", prior: 0.78 },
  { text: "\u7B80\u660E\u76F4\u63A5", patch: "\u5148\u7ED9\u7ED3\u8BBA\uFF0C\u8868\u8FBE\u7B80\u660E\u76F4\u63A5\u4E0D\u5806\u5957\u8BDD", prior: 0.76 },
  { text: "\u4FDD\u7559\u539F\u529F\u80FD", patch: "\u786E\u4FDD\u4E0D\u5F71\u54CD\u73B0\u6709\u5DF2\u6B63\u5E38\u5DE5\u4F5C\u7684\u6D41\u7A0B", prior: 0.75 },
  { text: "\u5148\u786E\u8BA4\u518D\u6539", patch: "\u6D89\u53CA\u7834\u574F\u6027\u6216\u5927\u8303\u56F4\u53D8\u52A8\u524D\u5148\u4E0E\u6211\u786E\u8BA4", prior: 0.72 }
];
var AREA_LENS = {
  build: [
    { text: "\u627E\u8FB9\u754C\u6F0F\u6D1E", patch: "\u91CD\u70B9\u5173\u6CE8\u5F02\u5E38\u8F93\u5165\u3001\u7A7A\u503C\u4E0E\u72B6\u6001\u8FB9\u754C\u6F0F\u6D1E", prior: 0.88 },
    { text: "\u6027\u80FD\u5F00\u9500", patch: "\u8BC4\u4F30\u9AD8\u9891\u8DEF\u5F84\u7684\u5EF6\u8FDF\u4E0E\u5185\u5B58\u5360\u7528", prior: 0.82 },
    { text: "\u5E76\u53D1\u7ADE\u6001", patch: "\u68C0\u67E5\u5F02\u6B65\u65F6\u5E8F\u4E0E\u5E76\u53D1\u8BFB\u5199\u7ADE\u6001\u98CE\u9669", prior: 0.78 },
    { text: "\u517C\u5BB9\u56DE\u5F52", patch: "\u786E\u8BA4\u5BF9\u65E7\u6570\u636E\u683C\u5F0F\u4E0E\u65E7\u914D\u7F6E\u5411\u540E\u517C\u5BB9", prior: 0.76 },
    { text: "\u5931\u8D25\u964D\u7EA7", patch: "\u660E\u786E\u51FA\u9519\u65F6\u7684\u964D\u7EA7\u7B56\u7565\u4E0E\u7528\u6237\u53EF\u89C1\u63D0\u793A", prior: 0.74 }
  ],
  writing: [
    { text: "\u53CD\u65B9\u89C6\u89D2", patch: "\u8865\u5145\u53EF\u80FD\u7684\u53CD\u9A73\u89D2\u5EA6\u6216\u8584\u5F31\u8BBA\u8BC1", prior: 0.86 },
    { text: "\u903B\u8F91\u8854\u63A5", patch: "\u68C0\u67E5\u6BB5\u843D\u4E4B\u95F4\u7684\u56E0\u679C\u548C\u8F6C\u6298\u662F\u5426\u81EA\u7136", prior: 0.82 },
    { text: "\u6570\u636E\u652F\u6491", patch: "\u6307\u51FA\u54EA\u4E9B\u5224\u65AD\u8FD8\u7F3A\u5C11\u5177\u4F53\u6570\u636E\u652F\u6491", prior: 0.8 },
    { text: "\u53EF\u6267\u884C\u6027", patch: "\u628A\u62BD\u8C61\u5EFA\u8BAE\u8F6C\u6210\u53EF\u76F4\u63A5\u7167\u505A\u7684\u5177\u4F53\u52A8\u4F5C", prior: 0.76 }
  ],
  extract: [
    { text: "\u5173\u952E\u7ED3\u8BBA", patch: "\u4F18\u5148\u7A81\u51FA\u53EF\u76F4\u63A5\u590D\u7528\u7684\u5173\u952E\u7ED3\u8BBA", prior: 0.86 },
    { text: "\u5B58\u7591\u5904\u6807\u6CE8", patch: "\u628A\u542C\u4E0D\u6E05\u6216\u4E0D\u786E\u5B9A\u7684\u7247\u6BB5\u5355\u72EC\u6807\u51FA", prior: 0.84 },
    { text: "\u6E90\u7801\u7EC6\u8282", patch: "\u91CD\u70B9\u5173\u6CE8\u6587\u7A3F\u91CC\u6D89\u53CA\u7684\u4EE3\u7801\u4E0E\u67B6\u6784\u7EC6\u8282", prior: 0.78 },
    { text: "\u884C\u52A8\u5F85\u529E", patch: "\u5355\u72EC\u63D0\u53D6\u53EF\u6267\u884C\u7684\u5F85\u529E\u4E0E\u524D\u63D0\u6761\u4EF6", prior: 0.74 }
  ],
  analysis: [
    { text: "\u5173\u952E\u5047\u8BBE", patch: "\u663E\u5F0F\u5217\u51FA\u7ED3\u8BBA\u4F9D\u8D56\u7684\u5173\u952E\u5047\u8BBE", prior: 0.88 },
    { text: "\u7EDF\u8BA1\u53E3\u5F84", patch: "\u6838\u5BF9\u5355\u4F4D\u3001\u6837\u672C\u8303\u56F4\u4E0E\u8BA1\u7B97\u53E3\u5F84\u662F\u5426\u4E00\u81F4", prior: 0.84 },
    { text: "\u654F\u611F\u6027\u5206\u6790", patch: "\u770B\u770B\u6700\u5173\u952E\u53D8\u91CF\u53D8\u5316\u65F6\u7ED3\u8BBA\u662F\u5426\u7FFB\u8F6C", prior: 0.78 },
    { text: "\u7ED3\u6784\u5316\u8868\u683C", patch: "\u6574\u7406\u6210\u5B57\u6BB5\u6E05\u6670\u7684\u5BF9\u6BD4\u8868\u683C", prior: 0.76 }
  ],
  research: [
    { text: "\u5B9E\u6D4B\u8BC1\u636E", patch: "\u533A\u5206\u5B98\u65B9\u6587\u6863\u5BA3\u79F0\u4E0E\u771F\u5B9E\u5B9E\u6D4B\u53CD\u9988", prior: 0.86 },
    { text: "\u9690\u85CF\u6210\u672C", patch: "\u8865\u5145\u7EF4\u62A4\u6210\u672C\u3001\u914D\u989D\u6216\u8FC1\u79FB\u9650\u5236", prior: 0.82 },
    { text: "\u66FF\u4EE3\u65B9\u6848", patch: "\u5217\u51FA\u66F4\u8F7B\u91CF\u6216\u66F4\u7A33\u59A5\u7684\u5907\u9009\u8DEF\u5F84", prior: 0.78 },
    { text: "\u7248\u672C\u65F6\u6548", patch: "\u786E\u8BA4\u63A8\u8350\u5185\u5BB9\u662F\u5426\u4ECD\u9002\u7528\u4E8E\u5F53\u524D\u7248\u672C", prior: 0.74 }
  ],
  general: [
    { text: "\u5177\u4F53\u4F8B\u5B50", patch: "\u7528\u4E00\u4E2A\u5177\u4F53\u8D34\u5207\u7684\u4F8B\u5B50\u89E3\u91CA\u6E05\u695A", prior: 0.84 },
    { text: "\u7ED9\u4F18\u5148\u7EA7", patch: "\u6309\u6536\u76CA\u548C\u6210\u672C\u6392\u597D\u5148\u540E\u4F18\u5148\u7EA7", prior: 0.82 },
    { text: "\u98CE\u9669\u6E05\u5355", patch: "\u5217\u51FA\u6700\u9700\u8981\u6CE8\u610F\u7684\u98CE\u9669\u4E0E\u907F\u5751\u70B9", prior: 0.78 },
    { text: "\u76F4\u63A5\u7ED9\u6A21\u677F", patch: "\u76F4\u63A5\u7ED9\u51FA\u4E00\u4EFD\u53EF\u590D\u5236\u4F7F\u7528\u7684\u5B8C\u6574\u6A21\u677F", prior: 0.75 }
  ]
};
function normKw(s) {
  return s.trim().replace(/^[#@]+/, "").replace(/\s+/g, " ").toLowerCase();
}
function kwId(dim2, text) {
  return "kw:" + dim2 + ":" + normKw(text).slice(0, 40);
}
function bigrams(s) {
  const t = s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  if (t.length <= 1) return new Set(t ? [t] : []);
  return new Set(Array.from(t.slice(1), (_, i) => t.slice(i, i + 2)));
}
function jaccard(a, b) {
  const sa = bigrams(a), sb = bigrams(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return inter / (sa.size + sb.size - inter);
}
function sameSynonym(a, b) {
  const na = normKw(a), nb = normKw(b);
  if (na === nb) return true;
  return SYNONYMS.some((g) => g.some((w) => normKw(w) === na) && g.some((w) => normKw(w) === nb));
}
function detectStateKey(f) {
  const q = f.signal;
  if (q.area === "extract") return "extract";
  if (q.kind === "blocked" || f.scene.outcome === "failed") return "debugging";
  if (q.area === "writing") return "writing";
  if (q.area === "research") return "research";
  if (q.kind === "plan" || q.choice || f.scene.stage === "explore" || f.scene.stage === "plan")
    return "planning";
  if (q.testGap || f.scene.stage === "implement") return "coding";
  if (q.completed || f.scene.stage === "verify" || f.scene.stage === "release") return "reviewing";
  return f.signal.area === "build" ? "coding" : "planning";
}
function isNoiseWord(raw, dimension) {
  const s = raw.trim();
  if (!s || s.length < 2) return true;
  if (STOPWORDS.has(s)) return true;
  if (dimension === "target") return s.length > 28;
  return s.length > 10 || /[。！？；\n]/.test(s);
}
function extractTextTargets(f) {
  const last = f.turns.at(-1);
  if (!last) return [];
  const out = [];
  const push = (text, insertText, recency, why) => {
    const clean2 = text.trim();
    if (!clean2 || clean2.length < 2 || STOPWORDS.has(clean2)) return;
    if (out.some((x) => normKw(x.text) === normKw(clean2))) return;
    out.push({ text: clean2.length > 24 ? clean2.slice(0, 24) : clean2, insertText, recency, why });
  };
  for (const e of f.entities ?? []) {
    push(
      e.text,
      e.insertText,
      e.kind === "error" ? 0.98 : 0.95,
      e.kind === "file" ? "\u672C\u8F6E\u5DE5\u5177\u89E6\u8FBE\u6587\u4EF6" : e.kind === "error" ? "\u672C\u8F6E\u5DE5\u5177\u62A5\u9519\u7B26\u53F7" : "\u672C\u8F6E\u5173\u952E\u7B26\u53F7"
    );
  }
  const combined = last.user + "\n" + last.answer;
  for (const m of combined.matchAll(/\b(?:[\w.-]+[\\/])+[\w.-]+\.(?:ts|tsx|js|jsx|mjs|py|css|json|md|sql|go|rs|vue)\b/gi)) {
    const p = m[0].replace(/\\/g, "/");
    if (/(?:node_modules|\.git|dist)\//i.test(p)) continue;
    const parts = p.split("/");
    const tail = parts.length >= 2 ? parts.slice(-2).join("/") : parts[0];
    push(tail, "@" + tail, 0.9, "\u5BF9\u8BDD\u63D0\u53CA\u6587\u4EF6");
  }
  for (const m of last.answer.matchAll(/(?:方案|选项|阶段|步骤)\s*([A-D1-4一二三四])(?=[：:、，。 ）)\s]|$)/g)) {
    const label2 = m[0].trim();
    push(label2, label2, 0.86, "\u56DE\u590D\u5217\u51FA\u7684\u9009\u9879");
  }
  for (const m of combined.matchAll(/[《「]([A-Za-z0-9\u4e00-\u9fa5 ._+-]{2,20})[》」]/g)) {
    push(m[1], "\u300A" + m[1] + "\u300B", 0.82, "\u5BF9\u8BDD\u5F3A\u8C03\u5BF9\u8C61");
  }
  for (const m of combined.matchAll(/`([A-Za-z_][A-Za-z0-9_.-]{2,24})`/g)) {
    if (!/^(?:true|false|null|const|let|var|npm|pnpm|node|git)$/i.test(m[1]))
      push(m[1], "`" + m[1] + "`", 0.8, "\u4EE3\u7801\u7B26\u53F7");
  }
  if (f.topic) push(f.topic, f.topic, 0.85, "\u5F53\u524D\u4E3B\u9898");
  for (const term of f.focus.slice(0, 6)) push(term, term, 0.72, "\u5BF9\u8BDD\u91CD\u70B9\u6982\u5FF5");
  return out;
}
function extractConstraints(text) {
  const found = [];
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned || cleaned.length > 600) return found;
  const patterns = [
    /(?:先别|先不要|不要|别|不用|禁止|暂不)\s*[\u4e00-\u9fa5A-Za-z0-9]{2,8}/g,
    /(?:保持|保留|维持)\s*[\u4e00-\u9fa5A-Za-z0-9]{2,7}/g,
    /(?:最小改动|不新增依赖|不改接口|附验证步骤|附验证依据|简明直接|只改必要处)/g,
    /(?:仅修改|只修改|只改)\s*[\u4e00-\u9fa5A-Za-z0-9_.-]{2,8}/g,
    /用\s*(?:表格|清单|步骤|中文|英文)\s*(?:输出|回答|展示|整理)/g
  ];
  for (const re of patterns) {
    for (const m of cleaned.matchAll(re)) {
      const p = m[0].replace(/\s+/g, "").trim();
      if (p.length >= 2 && p.length <= 10 && !STOPWORDS.has(p) && !found.includes(p)) found.push(p);
      if (found.length >= 5) return found;
    }
  }
  return found;
}
function allocateQuotas(totalCount) {
  const n = Math.max(1, Math.min(60, Math.round(totalCount)));
  if (n <= 4) {
    return {
      target: n >= 2 ? 1 : 0,
      action: n >= 1 ? 1 : 0,
      constraint: n >= 3 ? 1 : 0,
      lens: n >= 4 ? 1 : 0
    };
  }
  const target = Math.max(1, Math.round(n * 0.22));
  const action = Math.max(1, Math.round(n * 0.28));
  const constraint = Math.max(1, Math.round(n * 0.25));
  const lens = Math.max(1, n - target - action - constraint);
  return { target, action, constraint, lens };
}
function emptyState() {
  return { stats: [], co: [], constraints: [], turnIndex: 0 };
}
function scoreAtom(dimension, stateMatch, contextRecency, priorHabit, stat, turnIndex, isPinned) {
  const accept = stat?.acceptCount ?? 0;
  const localRate = accept / (accept + 5);
  const userHabit = isPinned ? 1 : stat ? accept / (accept + 15) * Math.max(0.55, localRate) + 15 / (accept + 15) * priorHabit : priorHabit;
  const miss = stat?.missStreak ?? 0;
  let fatiguePenalty = 0;
  if (!isPinned) {
    if (miss >= 4) fatiguePenalty = Math.min(1, 0.25 * (miss - 3));
    if (dimension === "action" && stat?.lastActionTurn && stat.lastActionTurn >= turnIndex - 1)
      fatiguePenalty = Math.max(fatiguePenalty, 0.8);
  }
  const [wa, wb, wc] = WEIGHTS[dimension];
  const raw = wa * stateMatch + wb * contextRecency + wc * userHabit - 0.4 * fatiguePenalty;
  return {
    stateMatch: +stateMatch.toFixed(3),
    contextRecency: +contextRecency.toFixed(3),
    userHabit: +userHabit.toFixed(3),
    fatiguePenalty: +fatiguePenalty.toFixed(3),
    finalScore: +(isPinned ? raw + 0.65 : raw).toFixed(3)
  };
}
function coHighlight(selectedIds, coRows, totalTurns, allowedIds) {
  if (totalTurns < 20 || !selectedIds.length || !coRows.length) return [];
  const sel = new Set(selectedIds);
  const scores = /* @__PURE__ */ new Map();
  for (const row of coRows) {
    if (row.coCount < 3) continue;
    if (sel.has(row.wordA) && !sel.has(row.wordB))
      scores.set(row.wordB, (scores.get(row.wordB) ?? 0) + row.coCount);
    if (sel.has(row.wordB) && !sel.has(row.wordA))
      scores.set(row.wordA, (scores.get(row.wordA) ?? 0) + row.coCount);
  }
  return [...scores.entries()].filter(([id]) => !allowedIds || allowedIds.has(id)).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => id);
}
function buildMacros(atoms, coRows, totalTurns) {
  if (totalTurns < 20 || !coRows.length) return [];
  const map = new Map(atoms.map((a) => [a.id, a]));
  const macros = [];
  const pairs = coRows.filter((r) => r.coCount >= 3).sort((a, b) => b.coCount - a.coCount);
  for (const r of pairs) {
    const a = map.get(r.wordA), b = map.get(r.wordB);
    if (!a || !b || a.dimension === b.dimension || a.isMacro || b.isMacro) continue;
    const text = (a.text + "+" + b.text).slice(0, 14);
    const id = "kw:macro:" + normKw(a.id + "|" + b.id).slice(0, 56);
    if (macros.some((m) => m.id === id)) continue;
    macros.push({
      id,
      text: "\u26A1 " + text,
      insertText: a.insertText + "\uFF0C" + b.insertText,
      patchText: a.patchText + "\uFF0C\u5E76" + b.patchText,
      dimension: "action",
      channel: "macro_fusion",
      isMacro: true,
      macroChildren: [a.id, b.id],
      why: "\u9AD8\u9891\u7EC4\u5408\uFF08\u5DF2\u4E00\u8D77\u4F7F\u7528 " + r.coCount + " \u6B21\uFF09",
      scores: {
        stateMatch: 0.9,
        contextRecency: 0.75,
        userHabit: 0.95,
        fatiguePenalty: 0,
        finalScore: +(Math.max(a.scores.finalScore, b.scores.finalScore) + 0.12).toFixed(3)
      }
    });
    if (macros.length >= 2) break;
  }
  return macros;
}
function buildKeywords(opts) {
  const { frame, modelKeywords = {}, state = emptyState(), disabledLabels = [], selectedIds = [] } = opts;
  if (frame.protect) return { atoms: [], all: [], co: [] };
  const total = opts.totalCount === null ? 24 : Math.max(0, Math.min(60, opts.totalCount));
  if (!total) return { atoms: [], all: [], co: [] };
  const statMap = new Map(state.stats.map((s) => [s.id, s]));
  const blocked = new Set(disabledLabels.map(normKw));
  for (const s of state.stats) if (s.isBlocked) blocked.add(normKw(s.text));
  const isBlocked = (id, text) => !!statMap.get(id)?.isBlocked || blocked.has(normKw(text));
  const inCooldown = (id) => {
    const st = statMap.get(id);
    return !!st && !st.isPinned && st.cooldownUntil > state.turnIndex;
  };
  const buckets2 = {
    target: [],
    action: [],
    constraint: [],
    lens: []
  };
  const add = (dimension, channel, text, insertText, patchText, stateMatch, contextRecency, priorHabit, why, forcePin = false) => {
    const clean2 = text.trim();
    const id = kwId(dimension, clean2);
    if (isNoiseWord(clean2, dimension)) return;
    if (isBlocked(id, clean2)) return;
    const stat = statMap.get(id);
    const isPinned = forcePin || !!stat?.isPinned;
    if (!isPinned && inCooldown(id)) return;
    const existing = buckets2[dimension].find((x) => x.id === id);
    if (existing) {
      if (channel === "context_entity" && (insertText.startsWith("@") || insertText.startsWith("`"))) {
        existing.insertText = insertText;
        existing.patchText = patchText || existing.patchText;
      }
      return;
    }
    const scores = scoreAtom(dimension, stateMatch, contextRecency, priorHabit, stat, state.turnIndex, isPinned);
    buckets2[dimension].push({
      id,
      text: clean2,
      insertText: insertText || clean2,
      patchText: patchText || clean2,
      dimension,
      channel,
      ...isPinned ? { isPinned: true } : {},
      why: isPinned ? "\u5DF2\u9489\u9009\u5E38\u9A7B \xB7 " + why : why,
      scores
    });
  };
  for (const st of state.stats) {
    if (!st.isPinned || st.isBlocked) continue;
    add(st.dimension, st.dimension === "constraint" ? "user_constraint" : "context_entity", st.text, st.text, st.text, 0.8, 0.7, 1, "\u4E2A\u4EBA\u9489\u9009", true);
  }
  for (const dim2 of kwDimOrder) {
    for (const raw of (modelKeywords[dim2] ?? []).slice(0, 5)) {
      if (typeof raw !== "string") continue;
      const t = raw.trim();
      add(dim2, "model_llm", t, dim2 === "target" ? t : t, t, 0.92, 0.95, 0.65, "\u6A21\u578B\u7ED3\u5408\u4E0A\u4E0B\u6587\u63D0\u70BC");
    }
  }
  for (const t of extractTextTargets(frame)) {
    add("target", "context_entity", t.text, t.insertText, "\u805A\u7126 " + t.insertText, 0.8, t.recency, 0.55, t.why);
  }
  const stateKey = detectStateKey(frame);
  for (const seed of STATE_ACTIONS[stateKey] ?? STATE_ACTIONS.planning) {
    add("action", "state_action", seed.text, seed.text, seed.patch, seed.prior, 0.62, 0.55, "\u5F53\u524D\u9636\u6BB5\uFF1A" + stateKey);
  }
  for (const seed of STATE_ACTIONS.reviewing.slice(0, 2)) {
    add("action", "state_action", seed.text, seed.text, seed.patch, seed.prior * 0.75, 0.48, 0.5, "\u901A\u7528\u4E0B\u4E00\u6B65\u52A8\u4F5C");
  }
  for (const uc of state.constraints.filter((c) => c.count >= 2).slice(0, 6)) {
    add(
      "constraint",
      "user_constraint",
      uc.phrase,
      uc.phrase,
      "\u8BF7\u9075\u5FAA\uFF1A" + uc.phrase,
      0.85,
      0.65,
      Math.min(0.96, 0.62 + uc.count * 0.08),
      "\u5386\u53F2\u9AD8\u9891\u7EA6\u675F\uFF08" + uc.count + " \u6B21\uFF09"
    );
  }
  for (const seed of DEFAULT_CONSTRAINTS) {
    add("constraint", "user_constraint", seed.text, seed.text, seed.patch, 0.72, 0.52, seed.prior * 0.72, "\u5E38\u7528\u8FB9\u754C\u7EA6\u675F");
  }
  const lensArea = AREA_LENS[frame.signal.area] ?? (frame.signal.area === "setup" ? AREA_LENS.build : AREA_LENS.general);
  for (const seed of lensArea) {
    add("lens", "model_llm", seed.text, seed.text, seed.patch, seed.prior, 0.62, 0.55, "\u9886\u57DF\u5207\u5165\u89C6\u89D2");
  }
  for (const dim2 of kwDimOrder) {
    buckets2[dim2].sort((a, b) => b.scores.finalScore - a.scores.finalScore);
    const kept = [];
    for (const item of buckets2[dim2]) {
      if (kept.some(
        (k) => !item.isPinned && (sameSynonym(k.text, item.text) || jaccard(k.text, item.text) > 0.6)
      ))
        continue;
      kept.push(item);
    }
    buckets2[dim2] = kept;
  }
  const all = kwDimOrder.flatMap((d) => buckets2[d]);
  const quotas = allocateQuotas(total);
  const picked = [];
  const used = /* @__PURE__ */ new Set();
  const counts = { target: 0, action: 0, constraint: 0, lens: 0 };
  for (const dim2 of kwDimOrder) {
    for (const item of buckets2[dim2]) {
      if (counts[dim2] >= quotas[dim2]) break;
      picked.push(item);
      used.add(item.id);
      counts[dim2]++;
    }
  }
  const overflowOrder = ["action", "constraint", "lens", "target"];
  let added = true;
  while (picked.length < total && added) {
    added = false;
    for (const dim2 of overflowOrder) {
      if (picked.length >= total) break;
      const next = buckets2[dim2].find((x) => !used.has(x.id));
      if (next) {
        picked.push(next);
        used.add(next.id);
        added = true;
      }
    }
  }
  const macros = buildMacros(all, state.co, state.turnIndex);
  const finalList = [...macros, ...picked].slice(0, total);
  const allowed = new Set(finalList.map((x) => x.id));
  const co = coHighlight(selectedIds, state.co, state.turnIndex, allowed);
  return { atoms: finalList, all: [...macros, ...all], co };
}
function patchPreview(baseText, addedAtoms, language = "zh") {
  let out = baseText.trim();
  if (!addedAtoms.length) return out;
  const additions = [];
  for (const a of addedAtoms) {
    const snippet = (a.dimension === "target" ? a.insertText : a.patchText || a.text).trim();
    if (!snippet) continue;
    if (out.includes(a.text) || out.includes(snippet)) continue;
    additions.push(a.dimension === "target" && !snippet.startsWith("\u805A\u7126 ") ? "\u805A\u7126 " + snippet : snippet);
  }
  if (!additions.length) return out;
  const tail = additions.join("\uFF0C");
  if (out && !/[。！？!?；;]$/.test(out)) out += "\u3002";
  const merged = (out ? out + " " : "") + (out ? "\u53E6\u5916\uFF0C" + tail + "\u3002" : tail + "\u3002");
  return language === "en" && !merged.includes("\u82F1\u6587\u56DE\u7B54") ? merged + " \u8BF7\u7528\u82F1\u6587\u56DE\u7B54\u3002" : merged;
}
function composeAtoms(selectedAtoms, custom = "", language = "zh") {
  if (!selectedAtoms.length) return custom;
  const targets = selectedAtoms.filter((a) => a.dimension === "target");
  const actions = selectedAtoms.filter((a) => a.dimension === "action");
  const constraints = selectedAtoms.filter((a) => a.dimension === "constraint");
  const lenses = selectedAtoms.filter((a) => a.dimension === "lens");
  const parts = [];
  if (actions.length && targets.length) {
    parts.push(
      "\u9488\u5BF9 " + targets.map((x) => x.insertText).join("\u3001") + "\uFF0C" + actions.map((x) => x.patchText).join("\uFF0C\u5E76")
    );
  } else if (actions.length) {
    parts.push(actions.map((x) => x.patchText).join("\uFF0C\u5E76"));
  } else if (targets.length) {
    parts.push("\u56F4\u7ED5 " + targets.map((x) => x.insertText).join("\u3001") + " \u7EE7\u7EED\u63A8\u8FDB");
  }
  if (lenses.length) parts.push("\u91CD\u70B9\u770B\uFF1A" + lenses.map((x) => x.patchText).join("\uFF1B"));
  if (constraints.length) parts.push("\u8981\u6C42\uFF1A" + constraints.map((x) => x.patchText).join("\uFF0C"));
  if (language === "en") parts.push("\u8BF7\u7528\u82F1\u6587\u56DE\u7B54");
  return parts.join("\u3002") + (parts.length ? "\u3002" : "") + custom;
}

// packages/storage/db.ts
import { DatabaseSync } from "node:sqlite";
import { randomUUID, createHmac } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, normalize } from "node:path";

// packages/storage/001.sql
var __default = "PRAGMA foreign_keys = ON;\nCREATE TABLE scopes (\n  scope TEXT PRIMARY KEY, profile TEXT NOT NULL, project TEXT NOT NULL,\n  UNIQUE(profile, project)\n);\nCREATE TABLE settings (\n  owner TEXT PRIMARY KEY, config_json TEXT NOT NULL, rev INTEGER NOT NULL\n);\nCREATE TABLE predictions (\n  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,\n  id TEXT NOT NULL, session TEXT NOT NULL, source_turn TEXT NOT NULL,\n  ts INTEGER NOT NULL, scenario_json TEXT NOT NULL, version TEXT NOT NULL,\n  state TEXT NOT NULL, PRIMARY KEY(scope,id), UNIQUE(scope,session,source_turn)\n);\nCREATE TABLE candidates (\n  scope TEXT NOT NULL, prediction TEXT NOT NULL, revision INTEGER NOT NULL,\n  cid TEXT NOT NULL, slots_json TEXT NOT NULL, features_json TEXT NOT NULL,\n  rank INTEGER NOT NULL, score REAL NOT NULL, shown_at INTEGER,\n  PRIMARY KEY(scope,prediction,revision,cid),\n  FOREIGN KEY(scope,prediction) REFERENCES predictions(scope,id) ON DELETE CASCADE\n);\nCREATE TABLE feedback (\n  scope TEXT NOT NULL, event TEXT NOT NULL, prediction TEXT NOT NULL,\n  revision INTEGER NOT NULL, ts INTEGER NOT NULL, kind TEXT NOT NULL,\n  payload_json TEXT NOT NULL, PRIMARY KEY(scope,event),\n  FOREIGN KEY(scope,prediction) REFERENCES predictions(scope,id) ON DELETE CASCADE\n);\nCREATE TABLE settlements (\n  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,\n  message TEXT NOT NULL, prediction TEXT, ts INTEGER NOT NULL,\n  labels_json TEXT NOT NULL, PRIMARY KEY(scope,message), UNIQUE(scope,prediction),\n  FOREIGN KEY(scope,prediction) REFERENCES predictions(scope,id) ON DELETE CASCADE\n);\nCREATE TABLE stats (\n  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,\n  bucket TEXT NOT NULL, slot TEXT NOT NULL, value_id TEXT NOT NULL,\n  pos REAL NOT NULL, neg REAL NOT NULL, updated INTEGER NOT NULL,\n  PRIMARY KEY(scope,bucket,slot,value_id)\n);\nCREATE TABLE weights (\n  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,\n  dimension TEXT NOT NULL, version TEXT NOT NULL, vector_json TEXT NOT NULL,\n  updated INTEGER NOT NULL, PRIMARY KEY(scope,dimension,version)\n);\nCREATE INDEX prediction_history ON predictions(scope,session,ts);\nCREATE INDEX training_history ON settlements(scope,ts);\nPRAGMA user_version = 1;";

// packages/core/learn.ts
var day = 864e5;
var version = "1:1";
var decay = (now, last, half2) => 2 ** (-Math.max(now - last, 0) / (half2 * day));
function prior(c, t, half2, parent = 0.5) {
  if (!c) return parent;
  const f = decay(t, c.t, half2);
  return (c.p * f + 6 * parent) / ((c.p + c.n) * f + 6);
}
function simplex(v) {
  const u = v.slice().sort((a, b) => b - a);
  let sum = 0, theta = 0;
  u.forEach((x, i) => {
    sum += x;
    const a = (sum - 1) / (i + 1);
    if (x > a) theta = a;
  });
  return v.map((x) => Math.max(0, x - theta));
}
function update(w, pairs) {
  const g = w.map(() => 0), batch = pairs.slice(0, 4);
  if (!batch.length) return w;
  for (const { delta, confidence } of batch) {
    const q = 1 / (1 + Math.exp(-4 * dot(w, delta)));
    delta.forEach((x, i) => g[i] += 4 * confidence * (1 - q) * x / batch.length);
  }
  return simplex(w.map((x, i) => x + 0.05 * (g[i] - 0.02 * (x - W[i]))));
}
var localTime = (t) => {
  const d = new Date(t);
  return ([0, 6].includes(d.getDay()) ? "we" : "wd") + Math.floor(d.getHours() / 6);
};
function similarity(a, b) {
  return ["task", "stage", "outcome", "previous"].reduce(
    (s, k, i) => s + (a[k] === b[k] && !["other", "unknown"].includes(a[k]) ? [0.35, 0.3, 0.2, 0.15][i] : 0),
    0
  );
}
function buckets(s) {
  const task = "task:" + s.task, stage = task + ":" + s.stage;
  return ["personal", "project", task, stage, stage + ":" + s.outcome + ":" + s.previous, "recent"];
}
function half(key) {
  return key === "personal" ? 90 : key === "project" ? 30 : key === "recent" ? 3 : 14;
}
var Model = class {
  counts = /* @__PURE__ */ new Map();
  vectors = /* @__PURE__ */ new Map();
  dirty = /* @__PURE__ */ new Set();
  changed = /* @__PURE__ */ new Set();
  history = [];
  total = 0;
  weight(d, at) {
    const rec = this.vectors.get(d);
    if (!rec) return W;
    const scale = decay(at, rec.t, 30);
    return W.map((w, i) => w + scale * (rec.w[i] - w));
  }
  train(s) {
    const ids = Object.keys(s.pos).filter((id) => Object.hasOwn(words, id));
    const inc = (b, id, p = 1, n = 0) => {
      const k = b + "|" + id, c = this.counts.get(k) ?? { p: 0, n: 0, t: s.at }, q = decay(s.at, c.t, half(b));
      this.counts.set(k, { p: c.p * q + p, n: c.n * q + n, t: Math.max(s.at, c.t) });
      this.dirty.add(k);
    };
    const keys = [...buckets(s.scene), "time:" + s.time];
    for (const id of uniq([...ids, ...Object.keys(s.neg)]))
      for (const key of keys) inc(key, id, s.pos[id] ?? 0, s.neg[id] ?? 0);
    if (ids.length) inc("time:" + s.time, "*");
    for (const a of ids) {
      inc("co:" + a, "*");
      for (const b of ids) if (a !== b) inc("co:" + a, b);
    }
    if (s.version === version) {
      for (const [d, pairs] of Object.entries(s.pairs))
        if (pairs.length) {
          this.vectors.set(d, { w: update(this.weight(d, s.at), pairs), t: s.at });
          this.changed.add(d);
        }
    }
    this.total++;
    this.history.unshift(s);
    if (this.history.length > 200) this.history.pop();
  }
  rank(scene, t, c, recent = [], shared, online = true, conditional = true) {
    const keys = buckets(scene), time = "time:" + localTime(t);
    const read = (b, x) => this.counts.get(b + "|" + x);
    const hist = this.history.filter((s) => s.at <= t && t - s.at <= 90 * day);
    const near = hist.map((s) => ({ s, score: similarity(s.scene, scene) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score || b.s.at - a.s.at).slice(0, 10).map((v) => v.s);
    const same = hist.filter(
      (x) => x.scene.task === scene.task && x.scene.stage === scene.stage && Object.keys(x.pos).length
    ).slice(0, 5);
    const common = new Set(near.flatMap((x) => Object.keys(x.pos)));
    const misses = new Set(hist.filter((s) => s.scene.task === scene.task).flatMap((x) => x.miss));
    const freq = uniq(hist.slice(0, 30).flatMap((s) => Object.keys(s.pos))).sort((a, b) => (read("recent", b)?.p ?? 0) - (read("recent", a)?.p ?? 0)).slice(0, 8);
    const rows = near.map((x) => Object.keys(x.pos)).filter((a) => a.some((x) => dim(x) === "action"));
    const stored = /* @__PURE__ */ new Map();
    return {
      history: rows,
      sources: (id) => [
        ...common.has(id) ? ["\u76F8\u4F3C\u60C5\u666F"] : [],
        ...misses.has(id) ? ["\u6F0F\u53EC\u56DE"] : [],
        ...freq.includes(id) ? ["\u8FD1\u671F"] : []
      ],
      weight: (d) => online ? this.weight(d, t) : W,
      reason: (id) => {
        const n = same.filter((s) => s.pos[id]).length;
        return same.length >= 3 && n ? "\u672C\u9879\u76EE\u6700\u8FD1 " + same.length + " \u6B21\u540C\u7C7B\u60C5\u666F\u4E2D\uFF0C" + n + " \u6B21\u63D0\u4EA4\u5305\u542B\u300C" + label(id) + "\u300D\u3002" : "";
      },
      features: (id, selected) => {
        let features = stored.get(id);
        if (!features) {
          const personal = prior(shared?.get(id) ?? read("personal", id), t, 90);
          const project = prior(read(keys[1], id), t, 30, shared ? personal : 0.5);
          const task = prior(read(keys[2], id), t, 14, project), stage = prior(read(keys[3], id), t, 14, task);
          const scenario = prior(read(keys[4], id), t, 14, stage);
          const session = recent.slice(-6).reduce((sum, s) => sum + (s.ids.includes(id) ? decay(t, s.at, 2 / 24) : 0), 0);
          const rec = prior(read("recent", id), t, 3);
          const timeValue = (read(time, "*")?.p ?? 0) >= 20 ? prior(read(time, id), t, 14) : 0.5;
          features = [personal, scenario, task, (rec * 6 + session) / (6 + session), timeValue];
          stored.set(id, features);
        }
        const adjusted = conditional && selected.length ? selected.reduce((sum, x) => {
          const both = read("co:" + x, id), all = read("co:" + x, "*");
          return sum + ((both ? both.p * decay(t, both.t, 14) : 0) + 3) / ((all ? all.p * decay(t, all.t, 14) : 0) + 6);
        }, 0) / selected.length : 0.5;
        return [...features, adjusted];
      }
    };
  }
};
function editDistance(a, b) {
  if (a === b) return 0;
  if (a.length * b.length > 4e6) return null;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + Number(a[i - 1] !== b[j - 1])));
    prev = cur;
  }
  return prev[b.length] / Math.max(1, a.length, b.length);
}
function confirmed(text) {
  const ids = parse(text).yes;
  return ids.filter(
    (id) => !["action", "target"].includes(dim(id)) || ids.filter((x) => dim(x) === dim(id)).length === 1
  );
}

// packages/storage/db.ts
var json = JSON.stringify;
var Store = class {
  db;
  salt = "";
  vault = new Vault(this);
  modelCache = /* @__PURE__ */ new Map();
  remember(scope, id, ts, h) {
    const k = this.key(id), { fragment, ...meta } = h;
    return this.run(
      "INSERT INTO habits VALUES(?,?,?,?,?) ON CONFLICT(scope,message) DO UPDATE SET meta=excluded.meta WHERE json_extract(habits.meta,'$.kind') IS NULL AND habits.body='' AND excluded.body=''",
      scope,
      k,
      ts,
      json(meta),
      this.vault.seal(fragment, scope + k)
    ).changes;
  }
  budget(now) {
    const day2 = new Date(now).toLocaleDateString("sv-SE");
    const row = this.one("SELECT COUNT(*) n, SUM(tokens) t FROM usage2 WHERE day=?", day2);
    return { day: day2, used: Number(row.n), tokens: Number(row.t ?? 0) };
  }
  reserve(now, limit, key, auto) {
    return this.transaction(() => {
      const { day: day2, used } = this.budget(now);
      if (used >= Math.min(500, limit)) throw Error("\u4ECA\u65E5\u9884\u6D4B\u989D\u5EA6\u5DF2\u7528\u5B8C");
      this.run("DELETE FROM usage2 WHERE day<?", day2);
      const job = this.key(key);
      if (!this.run("INSERT OR IGNORE INTO usage2(day,job,auto) VALUES(?,?,?)", day2, job, Number(auto)).changes)
        throw Error("\u8FD9\u8F6E\u5DF2\u8BF7\u6C42\u8FC7\u9884\u6D4B");
      return job;
    });
  }
  release(job) {
    this.run("DELETE FROM usage2 WHERE job=?", job);
  }
  recordMetric(scope, ts, kind, detail = "", latencyMs = 0, tokens = 0) {
    if (!scope) return;
    try {
      this.run(
        "INSERT INTO metrics2(scope,ts,kind,detail,latency_ms,tokens) VALUES(?,?,?,?,?,?)",
        scope,
        ts,
        kind,
        detail.slice(0, 64),
        Math.max(0, Math.round(latencyMs)),
        Math.max(0, Math.round(tokens))
      );
    } catch {
    }
  }
  diagnostics(scope, now) {
    const cutoff = now - 30 * day;
    const rows = this.all(
      "SELECT kind, detail, latency_ms FROM metrics2 WHERE scope=? AND ts>=? ORDER BY ts DESC LIMIT 1000",
      scope,
      cutoff
    );
    if (!rows.length) return "\u8FD1 30 \u5929\u6682\u65E0\u9884\u6D4B\u6307\u6807";
    const count = (k) => rows.filter((r) => r.kind === k).length;
    const ok = count("generate_ok"), err = count("generate_error"), cancel = count("generate_cancel"), drops = count("decode_drop"), direct = count("apply_direct"), edited = count("apply_edited"), rejected = count("reject_generated");
    const lats = rows.filter((r) => r.kind === "generate_ok" && Number(r.latency_ms) > 0).map((r) => Number(r.latency_ms)).sort((a, b) => a - b);
    const med = lats.length ? lats[Math.floor(lats.length / 2)] : 0;
    const dropReasons = /* @__PURE__ */ new Map();
    for (const r of rows)
      if (r.kind === "decode_drop" && r.detail)
        dropReasons.set(String(r.detail), (dropReasons.get(String(r.detail)) ?? 0) + 1);
    const topDrop = [...dropReasons.entries()].sort((a, b) => b[1] - a[1])[0];
    return [
      "\u8FD1 30 \u5929 \xB7 \u6210\u529F " + ok + " / \u5931\u8D25 " + err + " / \u53D6\u6D88 " + cancel,
      med ? "\u4E2D\u4F4D\u8017\u65F6 " + (med >= 1e3 ? (med / 1e3).toFixed(1) + "s" : med + "ms") : "",
      drops ? "\u8FC7\u6EE4\u4E22\u5F03 " + drops + (topDrop ? "\uFF08\u4E3B\u56E0\uFF1A" + topDrop[0] + "\uFF09" : "") : "",
      "\u586B\u5165 " + (direct + edited) + "\uFF08\u76F4\u586B " + direct + "\uFF09\xB7 \u62D2\u7EDD " + rejected
    ].filter(Boolean).join(" \xB7 ");
  }
  recentRejectedIntents(scope, limit = 12) {
    return this.all(
      "SELECT detail FROM metrics2 WHERE scope=? AND kind='reject_generated' AND detail<>'' ORDER BY ts DESC LIMIT ?",
      scope,
      limit
    ).map((r) => String(r.detail));
  }
  keywordState(scope) {
    const stats = this.all("SELECT * FROM keyword_stats WHERE scope=?", scope).map(
      (r) => ({
        id: String(r.id),
        text: String(r.text),
        dimension: String(r.dimension),
        acceptCount: Number(r.accept_count),
        missStreak: Number(r.miss_streak),
        cooldownUntil: Number(r.cooldown_until),
        isPinned: !!Number(r.is_pinned),
        isBlocked: !!Number(r.is_blocked),
        lastUsedAt: Number(r.last_used_at),
        lastActionTurn: Number(r.last_action_turn)
      })
    );
    const co = this.all(
      "SELECT * FROM keyword_cooccurrence WHERE scope=? ORDER BY co_count DESC LIMIT 200",
      scope
    ).map((r) => ({
      wordA: String(r.word_a),
      wordB: String(r.word_b),
      coCount: Number(r.co_count),
      lastCoAt: Number(r.last_co_at)
    }));
    const constraints = this.all(
      "SELECT * FROM user_constraints WHERE scope=? ORDER BY count DESC, last_at DESC LIMIT 30",
      scope
    ).map((r) => ({
      phrase: String(r.phrase),
      count: Number(r.count),
      lastAt: Number(r.last_at)
    }));
    const turnRow = this.one("SELECT COUNT(*) AS n FROM habits WHERE scope=?", scope);
    const turnIndex = Number(turnRow?.n ?? 0);
    return { stats, co, constraints, turnIndex };
  }
  pinKeyword(scope, atom, now = Date.now()) {
    this.transaction(() => {
      const existing = this.one(
        "SELECT is_pinned FROM keyword_stats WHERE scope=? AND id=?",
        scope,
        atom.id
      );
      const next = existing && Number(existing.is_pinned) ? 0 : 1;
      this.run(
        "INSERT INTO keyword_stats(scope,id,text,dimension,is_pinned,is_blocked,miss_streak,cooldown_until,last_used_at) VALUES(?,?,?,?,?,0,0,0,?) ON CONFLICT(scope,id) DO UPDATE SET is_pinned=excluded.is_pinned,is_blocked=0,miss_streak=0,cooldown_until=0,text=excluded.text,dimension=excluded.dimension",
        scope,
        atom.id,
        atom.text,
        atom.dimension,
        next,
        now
      );
    });
  }
  blockKeyword(scope, atom, now = Date.now()) {
    this.run(
      "INSERT INTO keyword_stats(scope,id,text,dimension,is_pinned,is_blocked,last_used_at) VALUES(?,?,?,?,0,1,?) ON CONFLICT(scope,id) DO UPDATE SET is_blocked=1,is_pinned=0,text=excluded.text,dimension=excluded.dimension",
      scope,
      atom.id,
      atom.text,
      atom.dimension,
      now
    );
  }
  unblockKeyword(scope, id) {
    this.run("UPDATE keyword_stats SET is_blocked=0 WHERE scope=? AND id=?", scope, id);
  }
  settleKeywords(scope, opts) {
    const { exposed, selected, text, turnIndex, now } = opts;
    const selIds = new Set(selected.map((x) => x.id));
    const lower = text.toLowerCase();
    this.transaction(() => {
      for (const phrase of extractConstraints(text)) {
        this.run(
          "INSERT INTO user_constraints(scope,phrase,count,last_at) VALUES(?,?,1,?) ON CONFLICT(scope,phrase) DO UPDATE SET count=count+1,last_at=excluded.last_at",
          scope,
          phrase,
          now
        );
      }
      for (const atom of selected) {
        this.run(
          "INSERT INTO keyword_stats(scope,id,text,dimension,accept_count,miss_streak,cooldown_until,last_used_at,last_action_turn) VALUES(?,?,?,?,1,0,0,?,?) ON CONFLICT(scope,id) DO UPDATE SET accept_count=accept_count+1,miss_streak=0,cooldown_until=0,last_used_at=excluded.last_used_at,last_action_turn=CASE WHEN excluded.dimension='action' THEN excluded.last_action_turn ELSE last_action_turn END,text=excluded.text",
          scope,
          atom.id,
          atom.text,
          atom.dimension,
          now,
          atom.dimension === "action" ? turnIndex : 0
        );
      }
      const uniqueSelected = [...new Map(selected.map((x) => [x.id, x])).values()];
      for (let i = 0; i < uniqueSelected.length; i++) {
        for (let j = i + 1; j < uniqueSelected.length; j++) {
          const [a, b] = [uniqueSelected[i].id, uniqueSelected[j].id].sort();
          this.run(
            "INSERT INTO keyword_cooccurrence(scope,word_a,word_b,co_count,last_co_at) VALUES(?,?,?,1,?) ON CONFLICT(scope,word_a,word_b) DO UPDATE SET co_count=co_count+1,last_co_at=excluded.last_co_at",
            scope,
            a,
            b,
            now
          );
        }
      }
      for (const atom of exposed) {
        if (selIds.has(atom.id)) continue;
        const implicit = atom.text.length >= 2 && lower.includes(atom.text.toLowerCase());
        if (implicit) {
          this.run(
            "INSERT INTO keyword_stats(scope,id,text,dimension,accept_count,miss_streak,cooldown_until,last_used_at) VALUES(?,?,?,?,0.4,0,0,?) ON CONFLICT(scope,id) DO UPDATE SET accept_count=accept_count+0.4,miss_streak=0,cooldown_until=0,last_used_at=excluded.last_used_at,text=excluded.text",
            scope,
            atom.id,
            atom.text,
            atom.dimension,
            now
          );
        } else {
          const row = this.one(
            "SELECT miss_streak,is_pinned FROM keyword_stats WHERE scope=? AND id=?",
            scope,
            atom.id
          );
          if (row && Number(row.is_pinned)) continue;
          const nextMiss = Number(row?.miss_streak ?? 0) + 1;
          const cooldown = nextMiss >= 7 ? turnIndex + 5 : 0;
          const resetMiss = nextMiss >= 7 ? 0 : nextMiss;
          this.run(
            "INSERT INTO keyword_stats(scope,id,text,dimension,miss_streak,cooldown_until) VALUES(?,?,?,?,?,?) ON CONFLICT(scope,id) DO UPDATE SET miss_streak=excluded.miss_streak,cooldown_until=CASE WHEN excluded.cooldown_until>0 THEN excluded.cooldown_until ELSE cooldown_until END,text=excluded.text",
            scope,
            atom.id,
            atom.text,
            atom.dimension,
            resetMiss,
            cooldown
          );
        }
      }
    });
  }
  habits(scope, mode) {
    return this.all("SELECT * FROM habits WHERE scope=? ORDER BY ts DESC LIMIT 400", scope).map((r) => {
      const h = JSON.parse(String(r.meta));
      h.fragment = mode !== "basic" && (mode === "deep" || mode === h.mode) ? this.vault.read(String(r.body), scope + String(r.message)) : "";
      return h;
    });
  }
  constructor(file) {
    if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
    this.db = new DatabaseSync(file);
    try {
      this.db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;");
      const v = this.one("PRAGMA user_version").user_version;
      if (v !== 0 && v !== 1) throw Error("\u7248\u672C\u4E0D\u652F\u6301");
      if (v === 0 && this.one("SELECT name FROM sqlite_master WHERE type='table'")) throw Error("\u672A\u77E5\u6570\u636E\u5E93");
      if (v === 0) this.transaction(() => this.db.exec(__default));
      this.db.exec(
        "PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v TEXT NOT NULL)"
      );
      this.run("INSERT OR IGNORE INTO meta VALUES('salt',?)", randomUUID());
      this.db.exec(
        "CREATE TABLE IF NOT EXISTS habits(scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,message TEXT NOT NULL,ts INTEGER NOT NULL,meta TEXT NOT NULL,body TEXT NOT NULL,PRIMARY KEY(scope,message));CREATE INDEX IF NOT EXISTS habit_time ON habits(scope,ts DESC)"
      );
      this.db.exec(
        "CREATE TABLE IF NOT EXISTS usage2(day TEXT NOT NULL,job TEXT NOT NULL,auto INTEGER NOT NULL, tokens INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day,job))"
      );
      this.db.exec("CREATE TABLE IF NOT EXISTS preferences2(owner TEXT PRIMARY KEY,data TEXT NOT NULL)");
      this.db.exec(
        "CREATE TABLE IF NOT EXISTS metrics2(scope TEXT NOT NULL,ts INTEGER NOT NULL,kind TEXT NOT NULL,detail TEXT NOT NULL,latency_ms INTEGER NOT NULL DEFAULT 0,tokens INTEGER NOT NULL DEFAULT 0);CREATE INDEX IF NOT EXISTS metrics2_scope_ts ON metrics2(scope,ts DESC)"
      );
      this.db.exec(
        "CREATE TABLE IF NOT EXISTS keyword_stats(scope TEXT NOT NULL,id TEXT NOT NULL,text TEXT NOT NULL,dimension TEXT NOT NULL,accept_count REAL NOT NULL DEFAULT 0,miss_streak INTEGER NOT NULL DEFAULT 0,cooldown_until INTEGER NOT NULL DEFAULT 0,is_pinned INTEGER NOT NULL DEFAULT 0,is_blocked INTEGER NOT NULL DEFAULT 0,last_used_at INTEGER NOT NULL DEFAULT 0,last_action_turn INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(scope,id))"
      );
      this.db.exec(
        "CREATE TABLE IF NOT EXISTS keyword_cooccurrence(scope TEXT NOT NULL,word_a TEXT NOT NULL,word_b TEXT NOT NULL,co_count INTEGER NOT NULL DEFAULT 0,last_co_at INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(scope,word_a,word_b))"
      );
      this.db.exec(
        "CREATE TABLE IF NOT EXISTS user_constraints(scope TEXT NOT NULL,phrase TEXT NOT NULL,count INTEGER NOT NULL DEFAULT 0,last_at INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(scope,phrase))"
      );
      this.db.exec(
        "CREATE TABLE IF NOT EXISTS host_inbox(seq INTEGER PRIMARY KEY AUTOINCREMENT,session TEXT NOT NULL,project TEXT NOT NULL,type TEXT NOT NULL,payload TEXT NOT NULL,created_at INTEGER NOT NULL)"
      );
      this.db.exec(
        "CREATE TABLE IF NOT EXISTS host_sessions(session TEXT PRIMARY KEY,project TEXT NOT NULL,transcript_path TEXT NOT NULL DEFAULT '',updated_at INTEGER NOT NULL)"
      );
      this.salt = String(this.one("SELECT v FROM meta WHERE k='salt'").v);
      this.clean(Date.now());
    } catch (e) {
      this.db.close();
      throw e;
    }
  }
  key(s) {
    return createHmac("sha256", this.salt).update(s).digest("base64url");
  }
  all(q, ...args) {
    return this.db.prepare(q).all(...args);
  }
  one(q, ...args) {
    return this.db.prepare(q).get(...args);
  }
  run(q, ...args) {
    return this.db.prepare(q).run(...args);
  }
  transaction(fn) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const r = fn();
      this.db.exec("COMMIT");
      return r;
    } catch (e) {
      this.db.exec("ROLLBACK");
      throw e;
    }
  }
  identity(profileName, cwd) {
    if (!cwd) throw Error("\u65E0\u9879\u76EE");
    const profile = this.key("profile:" + profileName);
    const project = this.key(
      "project:" + normalize(cwd).replace(/[\\/]+$/, "").toLowerCase()
    );
    let row = this.one("SELECT scope FROM scopes WHERE profile=? AND project=?", profile, project);
    if (!row) {
      this.run("INSERT INTO scopes VALUES(?,?,?)", randomUUID(), profile, project);
      row = this.one("SELECT scope FROM scopes WHERE profile=? AND project=?", profile, project);
    }
    return { scope: String(row.scope), profile };
  }
  settings(owner) {
    const row = this.one("SELECT config_json FROM settings WHERE owner=?", owner);
    const { schemaVersion, patch } = row ? JSON.parse(String(row.config_json)) : { schemaVersion: 1, patch: {} };
    if (schemaVersion !== 1 || !patch) throw Error("\u8BBE\u7F6E\u7248\u672C\u4E0D\u517C\u5BB9");
    Object.assign(
      patch,
      JSON.parse(String(this.one("SELECT data FROM preferences2 WHERE owner=?", owner)?.data ?? "{}"))
    );
    const c = merge(patch);
    for (const k of [c.prefs.disabled, c.prefs.favorites, c.prefs.defaults])
      if (!Array.isArray(k) || k.some((id) => !Object.hasOwn(words, id))) throw Error("\u8BBE\u7F6E\u4E0D\u517C\u5BB9");
    return patch;
  }
  save(owner, patch) {
    const legacy = {}, extended = {};
    for (const [k, v] of Object.entries(patch))
      (k.startsWith("prediction.") || k === "learning.memory" ? extended : legacy)[k] = v;
    this.transaction(() => {
      const prev = this.one("SELECT config_json FROM settings WHERE owner=?", owner);
      if (json(legacy) !== json(prev ? JSON.parse(String(prev.config_json)).patch : {}))
        this.run(
          "INSERT INTO settings VALUES(?,?,1) ON CONFLICT(owner) DO UPDATE SET config_json=excluded.config_json,rev=rev+1",
          owner,
          json({ schemaVersion: 1, patch: legacy })
        );
      if (Object.keys(extended).length)
        this.run("INSERT OR REPLACE INTO preferences2 VALUES(?,?)", owner, json(extended));
      else this.run("DELETE FROM preferences2 WHERE owner=?", owner);
    });
  }
  model(scope) {
    const cached = this.modelCache.get(scope);
    if (cached) return cached;
    const m = new Model();
    for (const r of this.all("SELECT * FROM stats WHERE scope=?", scope))
      m.counts.set(r.bucket + "|" + String(r.value_id), {
        p: Number(r.pos),
        n: Number(r.neg),
        t: Number(r.updated)
      });
    for (const r of this.all("SELECT * FROM weights WHERE scope=? AND version=?", scope, version))
      m.vectors.set(String(r.dimension), { w: JSON.parse(String(r.vector_json)), t: Number(r.updated) });
    m.total = Number(this.one("SELECT count(*) AS n FROM settlements WHERE scope=?", scope).n);
    m.history = this.all(
      "SELECT labels_json FROM settlements WHERE scope=? ORDER BY ts DESC,message DESC LIMIT 200",
      scope
    ).map((r) => JSON.parse(String(r.labels_json)));
    this.modelCache.set(scope, m);
    return m;
  }
  shared(profile, t) {
    const sums = /* @__PURE__ */ new Map();
    for (const r of this.all(
      "SELECT * FROM stats JOIN scopes USING(scope) WHERE profile=? AND bucket='personal'",
      profile
    )) {
      const id = String(r.value_id);
      if (!Object.hasOwn(words, id) || dim(id) === "target") continue;
      const q = decay(t, Number(r.updated), 90), c = sums.get(id) ?? { p: 0, n: 0, t };
      c.p += q * Number(r.pos);
      c.n += q * Number(r.neg);
      sums.set(id, c);
    }
    return sums;
  }
  predict(scope, s) {
    const r = s.round;
    const result = this.run(
      "INSERT OR IGNORE INTO predictions VALUES(?,?,?,?,?,?,?,?)",
      scope,
      r.id,
      this.key(s.session),
      this.key(r.turn),
      r.at,
      json(r.scene),
      version,
      "Ready"
    );
    return result.changes === 1;
  }
  observe(scope, s, a, items, ts) {
    const r = s.round, d = s.config.display;
    this.transaction(() => {
      const st = this.db.prepare("INSERT OR IGNORE INTO candidates VALUES(?,?,?,?,?,?,?,?,?)");
      for (const item of items) {
        const rank = item.position ?? 0;
        const features = {
          x: item.x,
          sources: item.from,
          n: d.fullCount,
          k: d.keywordTotal,
          before: item.before,
          position: rank
        };
        st.run(scope, r.id, a.revision, item.id, json(item.ids), json(features), rank, item.score, ts);
      }
      this.run(
        "INSERT OR IGNORE INTO feedback VALUES(?,?,?,?,?,?,?)",
        scope,
        this.key(a.event),
        r.id,
        a.revision,
        ts,
        a.op,
        json({ ids: items.map((v) => v.id) })
      );
      this.run(
        "UPDATE predictions SET state=? WHERE scope=? AND id=?",
        r.applied ? "Applied" : "Editing",
        scope,
        r.id
      );
    });
  }
  persist(scope, m) {
    const stat = this.db.prepare("INSERT OR REPLACE INTO stats VALUES(?,?,?,?,?,?,?)");
    for (const k of m.dirty) {
      const c = m.counts.get(k), [bucket, id] = k.split("|");
      stat.run(scope, bucket, dim(id), id, c.p, c.n, c.t);
    }
    for (const d of m.changed) {
      const v = m.vectors.get(d);
      this.run("INSERT OR REPLACE INTO weights VALUES(?,?,?,?,?)", scope, d, version, json(v.w), v.t);
    }
    m.dirty.clear();
    m.changed.clear();
  }
  commit(scope, message, prediction, s) {
    try {
      return this.transaction(() => {
        if (!this.run(
          "INSERT OR IGNORE INTO settlements VALUES(?,?,?,?,?)",
          scope,
          this.key(message),
          prediction,
          s.at,
          json(s)
        ).changes)
          return false;
        const m = this.model(scope);
        m.train(s);
        this.persist(scope, m);
        if (prediction)
          this.run("UPDATE predictions SET state='Submitted' WHERE scope=? AND id=?", scope, prediction);
        return true;
      });
    } catch (e) {
      this.modelCache.delete(scope);
      throw e;
    }
  }
  abandon(scope, id) {
    this.run(
      "UPDATE predictions SET state='Abandoned' WHERE scope=? AND id=? AND state!='Submitted'",
      scope,
      id
    );
  }
  samples(scope) {
    return this.all("SELECT labels_json FROM settlements WHERE scope=? ORDER BY ts,message", scope).map(
      (r) => JSON.parse(String(r.labels_json))
    );
  }
  rebuild(scope) {
    const m = new Model();
    for (const s of this.samples(scope)) m.train(s);
    this.run("DELETE FROM stats WHERE scope=?", scope);
    this.run("DELETE FROM weights WHERE scope=?", scope);
    this.persist(scope, m);
    this.modelCache.set(scope, m);
  }
  clean(t) {
    for (const row of this.all("SELECT scope,profile FROM scopes")) {
      const scope = String(row.scope);
      const days = merge(this.settings(String(row.profile)), this.settings(scope)).learning.retentionDays;
      const cutoff = t - days * day;
      this.transaction(() => {
        this.run("DELETE FROM habits WHERE scope=? AND ts<?", scope, cutoff);
        this.run("DELETE FROM metrics2 WHERE scope=? AND ts<?", scope, cutoff);
        this.run("DELETE FROM user_constraints WHERE scope=? AND last_at<?", scope, cutoff);
        this.run("DELETE FROM keyword_cooccurrence WHERE scope=? AND last_co_at<?", scope, cutoff);
        this.run(
          "DELETE FROM keyword_stats WHERE scope=? AND is_pinned=0 AND is_blocked=0 AND last_used_at>0 AND last_used_at<?",
          scope,
          cutoff
        );
        const p = this.run("DELETE FROM predictions WHERE scope=? AND ts<?", scope, cutoff);
        const r = this.run("DELETE FROM settlements WHERE scope=? AND ts<?", scope, cutoff);
        const old = this.one("SELECT dimension FROM weights WHERE scope=? AND version<>?", scope, version);
        if (p.changes || r.changes || old) this.rebuild(scope);
      });
    }
  }
  clear({ scope, profile }, kind) {
    this.transaction(() => {
      if (kind === "habits") this.run("DELETE FROM habits WHERE scope=?", scope);
      else if (kind === "habit")
        this.run(
          "DELETE FROM habits WHERE scope=? AND message=(SELECT message FROM habits WHERE scope=? ORDER BY ts DESC LIMIT 1)",
          scope,
          scope
        );
      else if (kind === "rollback") {
        const row = this.one(
          "SELECT message,prediction FROM settlements WHERE scope=? ORDER BY ts DESC,message DESC LIMIT 1",
          scope
        );
        if (row) {
          this.run("DELETE FROM habits WHERE scope=? AND message=?", scope, row.message);
          this.run("DELETE FROM settlements WHERE scope=? AND message=?", scope, row.message);
          if (row.prediction)
            this.run("DELETE FROM predictions WHERE scope=? AND id=?", scope, row.prediction);
          this.rebuild(scope);
        }
      } else if (kind === "project") {
        this.run("DELETE FROM keyword_stats WHERE scope=?", scope);
        this.run("DELETE FROM keyword_cooccurrence WHERE scope=?", scope);
        this.run("DELETE FROM user_constraints WHERE scope=?", scope);
        this.run("DELETE FROM metrics2 WHERE scope=?", scope);
        this.run("DELETE FROM preferences2 WHERE owner=?", scope);
        this.run("DELETE FROM settings WHERE owner=?", scope);
        this.run("DELETE FROM scopes WHERE scope=? AND profile=?", scope, profile);
        this.modelCache.delete(scope);
      } else if (kind === "profile") {
        this.run(
          "DELETE FROM keyword_stats WHERE scope IN (SELECT scope FROM scopes WHERE profile=?)",
          profile
        );
        this.run(
          "DELETE FROM keyword_cooccurrence WHERE scope IN (SELECT scope FROM scopes WHERE profile=?)",
          profile
        );
        this.run(
          "DELETE FROM user_constraints WHERE scope IN (SELECT scope FROM scopes WHERE profile=?)",
          profile
        );
        this.run(
          "DELETE FROM metrics2 WHERE scope IN (SELECT scope FROM scopes WHERE profile=?)",
          profile
        );
        this.run(
          "DELETE FROM preferences2 WHERE owner=? OR owner IN (SELECT scope FROM scopes WHERE profile=?)",
          profile,
          profile
        );
        this.run(
          "DELETE FROM settings WHERE owner=? OR owner IN (SELECT scope FROM scopes WHERE profile=?)",
          profile,
          profile
        );
        this.run("DELETE FROM scopes WHERE profile=?", profile);
        this.modelCache.clear();
      } else throw Error("\u672A\u77E5\u8303\u56F4");
    });
    this.db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
  }
  upsertHostSession(session, project, transcriptPath = "", at = Date.now()) {
    if (!session) return;
    const normProject = project ? normalize(project) : "";
    this.run(
      "INSERT INTO host_sessions(session,project,transcript_path,updated_at) VALUES(?,?,?,?) ON CONFLICT(session) DO UPDATE SET project=CASE WHEN excluded.project<>'' THEN excluded.project ELSE project END,transcript_path=CASE WHEN excluded.transcript_path<>'' THEN excluded.transcript_path ELSE transcript_path END,updated_at=excluded.updated_at",
      session,
      normProject,
      transcriptPath,
      at
    );
  }
  getHostSession(session) {
    if (!session) return void 0;
    const r = this.one("SELECT session,project,transcript_path,updated_at FROM host_sessions WHERE session=?", session);
    if (!r) return void 0;
    return {
      session: String(r.session),
      project: String(r.project),
      transcriptPath: String(r.transcript_path),
      updatedAt: Number(r.updated_at)
    };
  }
  latestHostSession() {
    const r = this.one(
      "SELECT session,project,transcript_path,updated_at FROM host_sessions ORDER BY updated_at DESC LIMIT 1"
    );
    if (!r) return void 0;
    return {
      session: String(r.session),
      project: String(r.project),
      transcriptPath: String(r.transcript_path),
      updatedAt: Number(r.updated_at)
    };
  }
  enqueueInbox(session, project, type, payload, at = Date.now()) {
    if (!session || !type) return 0;
    const normProject = project ? normalize(project) : "";
    const res = this.run(
      "INSERT INTO host_inbox(session,project,type,payload,created_at) VALUES(?,?,?,?,?)",
      session,
      normProject,
      type,
      json(payload ?? {}),
      at
    );
    this.upsertHostSession(session, normProject, "", at);
    return Number(res.lastInsertRowid ?? 0);
  }
  drainInbox(afterSeq, limit = 200) {
    const rows = this.all(
      "SELECT seq,session,project,type,payload,created_at FROM host_inbox WHERE seq>? ORDER BY seq ASC LIMIT ?",
      afterSeq,
      limit
    );
    return rows.map((r) => {
      let payload = {};
      try {
        payload = JSON.parse(String(r.payload));
      } catch {
      }
      return {
        seq: Number(r.seq),
        session: String(r.session),
        project: String(r.project),
        type: String(r.type),
        payload,
        createdAt: Number(r.created_at)
      };
    });
  }
  pruneInbox(keepAfterSeq) {
    if (keepAfterSeq > 500) this.run("DELETE FROM host_inbox WHERE seq<=?", keepAfterSeq - 500);
  }
  close() {
    this.modelCache.clear();
    this.db.close();
  }
};

// packages/core/continuation.ts
function local(f, p) {
  if (f.protect) return [];
  const { signal: q, scene: s } = f;
  const { user, answer } = f.turns.at(-1);
  const list = [];
  const add = (intent, title, text) => {
    if (text && !list.some((x) => x.text === text)) list.push({ intent, title, text, keys: [] });
  };
  const t = f.topic || s.known.filter((x) => dim(x) === "target").map(label)[0] || "";
  const obj = t || "\u8FD9\u4E2A";
  const say = p.lead === "\u9EBB\u70E6" ? "\u9EBB\u70E6\u4F60" : p.lead === "\u76F4\u63A5\u5E2E\u6211" ? "\u76F4\u63A5\u5E2E\u6211" : "\u5E2E\u6211";
  const issue = topics(f.pending).find((x) => x !== t);
  const subj = issue || t;
  const clean2 = (s2) => s2.replace(/[\x60*#]/g, "").replace(/^[，、：: ]+/, "").trim();
  const canAct = !s.denied.includes("build") && !f.locks.includes("confirm") && !f.locks.includes("noexec");
  const offer = clean2(
    q.suggest.replace(/^.*?(?:我(?:还)?可以(?:继续|帮你|直接|再)?|建议(?:你)?(?:先|下一步)|要不要(?:我)?)/, "").split(/[（(，。；！？]/)[0]
  );
  const usable = (txt) => txt.length >= 4 && txt.length < 38 && !/我|你|请|如果|同时|无需|自动|删除|发给|发送|禁用|重启|清空|账号|密码|授权|\[|[{}]|[：:]/.test(txt);
  const steps = Array.from(
    answer.matchAll(
      /(?:^|\s)(?:[1-4][.、)]|步骤[一二三四\d][：:])\s*([^，。；！？：:\n]{4,37})(?=[，。；！？：:\n])/g
    ),
    (r) => clean2(r[1])
  ).filter(usable);
  if (q.area === "extract") {
    const source = user.match(/视频|播客|录音|讲座|直播|图片|截图|音频|会议|访谈|课件|网页|PDF/i)?.[0] || "\u539F\u59CB\u6750\u6599";
    const subject = q.title ? "\u300A" + q.title + "\u300B" : "\u8FD9\u4EFD\u6574\u7406\u7A3F";
    if (q.kind === "blocked" || !q.completed && s.outcome === "failed") {
      add("debug", "\u63D0\u53D6\u53D7\u963B", "\u5177\u4F53\u662F\u62FF\u4E0D\u5230" + source + "\uFF0C\u8FD8\u662F\u5185\u5BB9\u8F6C\u6210\u6587\u5B57\u65F6\u51FA\u4E86\u95EE\u9898\uFF1F");
      add("explain", "\u8865\u5145\u6750\u6599", "\u6211\u9700\u8981\u8865\u5145\u4EC0\u4E48\u6587\u4EF6\uFF0C\u4F60\u624D\u80FD\u63A5\u7740\u6574\u7406\uFF1F");
      return list;
    }
    if (!q.completed && !q.title && !/转写稿|逐字稿|已整理|整理如下/.test(answer)) return list;
    const technique = answer.match(
      /源码|源代码|代码片段|技术原理|实现原理|实现细节|公式|研究方法|实验结果/
    )?.[0];
    if (technique)
      add(
        "explain",
        "\u68B3\u7406\u539F\u7406",
        /公式|实验结果|研究方法/.test(technique) ? "\u7ED3\u5408" + subject + "\u91CC\u7684" + technique + "\uFF0C\u8FD9\u4E2A\u7ED3\u8BBA\u662F\u600E\u4E48\u5F97\u51FA\u6765\u7684\uFF1F" : "\u7ED3\u5408" + subject + "\u91CC\u7684" + technique + "\uFF0C\u8BB2\u8BB2\u5B83\u5177\u4F53\u662F\u600E\u4E48\u5B9E\u73B0\u7684\uFF1F"
      );
    if (/转写|语音识别|OCR|逐字稿|ASR/i.test(answer))
      add(
        "review",
        "\u6838\u5BF9\u8F6C\u5199",
        "\u518D\u5BF9\u7167" + (source.startsWith("\u539F") ? source : "\u539F" + source) + "\u68C0\u67E5\u4E00\u4E0B" + (/源码|代码片段|源代码/.test(answer) ? "\u4EE3\u7801\u548C\u4E13\u6709\u540D\u8BCD" : "\u4EBA\u540D\u3001\u6570\u5B57\u548C\u672F\u8BED") + "\uFF0C\u6709\u628A\u63E1\u7684\u9519\u5B57\u76F4\u63A5\u6539\uFF0C\u4E0D\u786E\u5B9A\u7684\u6807\u51FA\u6765\u3002"
      );
    if (/纪要|会议/.test(user))
      add("docs", "\u63D0\u70BC\u5F85\u529E", "\u628A\u660E\u786E\u8BF4\u597D\u7684\u5F85\u529E\u3001\u8D1F\u8D23\u4EBA\u548C\u622A\u6B62\u65F6\u95F4\u5355\u72EC\u5217\u51FA\u6765\uFF0C\u6CA1\u63D0\u5230\u7684\u5C31\u7559\u7A7A\u3002");
    else if (!/摘要|总结|只要原文|不.{0,2}概括/.test(user))
      add("docs", "\u63D0\u70BC\u91CD\u70B9", "\u5E2E\u6211\u628A" + subject + "\u7684\u6838\u5FC3\u89C2\u70B9\u548C\u4F9D\u636E\u6574\u7406\u6210\u4E00\u9875\u7B14\u8BB0\uFF0C\u539F\u7A3F\u4FDD\u7559\u3002");
    if (/视频|音频|录音|讲座|播客/.test(source) && !/时间戳|时间轴|分秒|章节时间/.test(answer))
      add("refine", "\u56DE\u5230\u539F\u7247", "\u80FD\u4E0D\u80FD\u7ED9\u6BCF\u4E2A\u5173\u952E\u6BB5\u843D\u8865\u4E0A\u65F6\u95F4\u6233\uFF0C\u65B9\u4FBF\u6211\u56DE\u5230\u539F" + source + "\u770B\u5BF9\u5E94\u5185\u5BB9\uFF1F");
    return list;
  }
  if (!q.waiting && usable(offer) && /^(把|将|做|按|给|先|在|整理|增加|补|接入|检查|验证|列|生成|继续|写|帮|比较|查|分|改|搭|对)/.test(offer)) {
    if (canAct) add("build", "\u63A5\u7740\u505A", say + offer.replace(/你的/g, "\u6211\u7684") + "\u3002");
    else add("reason", "\u786E\u8BA4\u8303\u56F4", "\u5982\u679C\u8981" + offer + "\uFF0C\u5177\u4F53\u4F1A\u6D89\u53CA\u54EA\u4E9B\u6539\u52A8\uFF1F");
  }
  if (q.area === "communication" && /锁屏|后台/.test(user + answer)) {
    const channel = f.focus.find((x) => /MCP|iLink|ClawBot/i.test(x)) || "\u8FD9\u4E2A\u65B9\u6848";
    if (/锁屏/.test(answer) && /不支持|需要解锁|不能|无法|只能|用不了/.test(answer)) {
      add("compare", "\u7B5B\u9009\u53EF\u7528\u65B9\u6848", "\u6392\u9664\u9700\u8981\u89E3\u9501\u548C\u6A21\u62DF\u70B9\u51FB\u7684\u529E\u6CD5\uFF0C\u5269\u4E0B\u54EA\u4E2A\u80FD\u5728\u540E\u53F0\u7528\uFF1F");
    } else add("explain", "\u786E\u8BA4\u6761\u4EF6", channel + " \u5728\u7535\u8111\u9501\u5C4F\u540E\u8FD8\u80FD\u6B63\u5E38\u7528\u5417\uFF1F\u9700\u8981\u4E00\u76F4\u4FDD\u6301\u767B\u5F55\u5417\uFF1F");
    add(
      "test",
      "\u5148\u505A\u9A8C\u8BC1",
      /文件传输助手/.test(answer) ? "\u5148\u53EA\u7528\u6587\u4EF6\u4F20\u8F93\u52A9\u624B\u9A8C\u8BC1\u9501\u5C4F\u540E\u80FD\u4E0D\u80FD\u53D1\uFF0C\u4E0D\u8981\u8054\u7CFB\u5176\u4ED6\u4EBA\u3002" : "\u600E\u4E48\u5728\u4E0D\u6253\u6270\u5176\u4ED6\u4EBA\u7684\u60C5\u51B5\u4E0B\u9A8C\u8BC1\u540E\u53F0\u53D1\u9001\uFF1F"
    );
    if (/安装|装|接入/.test(answer))
      add("plan", "\u63A5\u5165\u65B9\u5F0F", "\u63A5\u5165" + channel + "\u9700\u8981\u54EA\u4E9B\u6743\u9650\uFF1F\u5148\u628A\u914D\u7F6E\u6B65\u9AA4\u5217\u51FA\u6765\u3002");
    return list;
  }
  if (q.solved && q.area === "share") {
    add("test", "\u68C0\u67E5\u5206\u4EAB\u6587\u4EF6", "\u628A\u8FD9\u4E2A\u6587\u4EF6\u5355\u72EC\u653E\u5230\u53E6\u4E00\u53F0\u7535\u8111\u4E0A\uFF0C\u79BB\u7EBF\u4E5F\u80FD\u6B63\u5E38\u6253\u5F00\u5417\uFF1F");
    return list;
  }
  if (q.testGap || s.stage === "implement" && !q.solved) {
    add(
      "test",
      "\u8865\u4E0A\u9A8C\u8BC1",
      issue ? "\u5148\u9A8C\u8BC1\u4E00\u4E0B" + issue + "\uFF0C\u5B9E\u9645\u7ED3\u679C\u548C\u9884\u671F\u6709\u4EC0\u4E48\u5DEE\u522B\uFF1F" : say + "\u5B9E\u9645\u6D4B\u4E00\u4E0B" + (t || "\u521A\u624D\u6539\u7684\u5730\u65B9") + "\uFF0C\u770B\u770B\u8FD8\u6709\u6CA1\u6709\u95EE\u9898\u3002"
    );
    add("review", "\u68C0\u67E5\u5F71\u54CD", "\u518D\u68C0\u67E5\u4E00\u4E0B\u8FD9\u6B21\u6539\u52A8\u6709\u6CA1\u6709\u5F71\u54CD\u539F\u6765\u7684\u529F\u80FD\u3002");
  }
  if (q.solved && !q.waiting && !q.suggest && !q.choice) {
    if (/修好|修复完成|已修复|已解决|正常打开|恢复正常/.test(answer.slice(0, 180)) && ["setup", "build", "general"].includes(q.area)) {
      if (/启动|打开|快捷方式|离线/.test(answer))
        add(
          "test",
          "\u590D\u67E5\u542F\u52A8",
          "\u5982\u679C" + (/离线/.test(answer) ? "\u79BB\u7EBF" : "\u91CD\u542F\u7535\u8111") + "\uFF0C\u518D\u4ECE" + (/快捷方式/.test(answer) ? "\u5FEB\u6377\u65B9\u5F0F" : obj) + "\u542F\u52A8\u8FD8\u4F1A\u5361\u4F4F\u5417\uFF1F"
        );
      if (!/验证|测试|实测|复测/.test(answer) && !/启动|打开|离线/.test(answer))
        add("test", "\u590D\u6D4B\u539F\u95EE\u9898", "\u6309\u6211\u4E4B\u524D\u9047\u5230\u95EE\u9898\u7684\u64CD\u4F5C\u518D\u8BD5\u4E00\u904D\uFF0C\u770B\u770B" + obj + "\u8FD8\u4F1A\u4E0D\u4F1A\u51FA\u9519\u3002");
      add("explain", "\u907F\u514D\u590D\u53D1", t + "\u4E0B\u6B21\u66F4\u65B0\u540E\u8FD8\u53EF\u80FD\u51FA\u73B0\u540C\u6837\u7684\u95EE\u9898\u5417\uFF1F");
      if (/原来|旧版|旧的|残留|备份/.test(answer)) add("review", "\u4FDD\u7559\u9879", "\u4E4B\u524D\u7684\u914D\u7F6E\u548C\u5386\u53F2\u8BB0\u5F55\u90FD\u8FD8\u5728\u5417\uFF1F");
      return list;
    }
    if (q.area === "setup" && /安装|升级|迁移|更新|配置/.test(user + answer.slice(0, 90)) && !/不再安装|没有安装|未安装/.test(answer)) {
      add("explain", "\u786E\u8BA4\u7248\u672C", "\u73B0\u5728\u5B9E\u9645\u7528\u7684\u662F\u54EA\u4E2A\u7248\u672C\uFF1F\u539F\u6765\u7684\u914D\u7F6E\u8FD8\u5728\u5417\uFF1F");
      if (/旧版|旧的|备份|残留/.test(answer))
        add("review", "\u68C0\u67E5\u6B8B\u7559", "\u65E7\u7248\u672C\u8FD8\u6709\u54EA\u4E9B\u6587\u4EF6\u6CA1\u6E05\u7406\uFF1F\u5148\u5217\u51FA\u6765\u3002");
      add("test", "\u68C0\u67E5\u53EF\u7528\u6027", "\u5B9E\u9645\u6253\u5F00" + (t || "\u770B\u4E00\u4E0B") + "\uFF0C\u786E\u8BA4\u5E38\u7528\u529F\u80FD\u8FD8\u80FD\u6B63\u5E38\u7528\u3002");
      return list;
    }
    if (q.area === "maintenance") {
      if (/保留|未删|没删|暂存/.test(answer))
        add("explain", "\u5269\u4F59\u5360\u7528", "\u4FDD\u7559\u4E0B\u6765\u7684\u6587\u4EF6\u91CC\uFF0C\u54EA\u4E9B\u5360\u7528\u7A7A\u95F4\u6700\u5927\uFF0C\u5206\u522B\u662F\u505A\u4EC0\u4E48\u7528\u7684\uFF1F");
      return list;
    }
    if (/已交付|打包好|已打包|已发布|已生成|已完成开发|已实现/.test(answer.slice(0, 160)) && /功能|组件|插件|面板|脚本|应用|软件|工具|程序|网页|网站|项目/.test(user + answer.slice(0, 160))) {
      if (!/使用说明|使用指南|操作手册/.test(answer))
        add("docs", "\u4F7F\u7528\u8BF4\u660E", "\u7ED9\u6211\u4E00\u4EFD" + obj + "\u7684\u4F7F\u7528\u8BF4\u660E\uFF0C\u4ECE\u54EA\u91CC\u6253\u5F00\u3001\u600E\u4E48\u7528\u90FD\u5199\u6E05\u695A\u3002");
      if (!/已测试|已验证|测试通过|实测通过|验证通过/.test(answer))
        add("test", "\u5B9E\u673A\u68C0\u67E5", "\u5E2E\u6211\u5B9E\u9645\u6253\u5F00" + obj + "\uFF0C\u6309\u6B63\u5E38\u7684\u4F7F\u7528\u6D41\u7A0B\u8BD5\u4E00\u904D\u3002");
      add("review", "\u5BF9\u7167\u8981\u6C42", "\u5BF9\u7167\u6211\u6700\u521D\u7684\u8981\u6C42\u68C0\u67E5\u4E00\u4E0B\uFF0C" + obj + "\u8FD8\u6709\u54EA\u4E9B\u5730\u65B9\u6CA1\u505A\u5230\uFF1F");
      return list;
    }
    if (!["writing", "media", "creative", "study"].includes(q.area)) return list;
  }
  if (q.kind === "blocked" || s.outcome === "failed") {
    add(
      "debug",
      "\u5B9A\u4F4D\u963B\u585E",
      subj ? "\u5148\u67E5\u6E05\u695A" + subj + "\u8FD9\u4E00\u6B65\u4E3A\u4EC0\u4E48\u4F1A\u5931\u8D25\uFF0C\u80FD\u4E0D\u80FD\u628A\u5177\u4F53\u539F\u56E0\u627E\u51FA\u6765\uFF1F" : "\u5177\u4F53\u662F\u54EA\u4E00\u6B65\u5931\u8D25\u4E86\uFF1F\u80FD\u67E5\u5230\u6700\u65E9\u7684\u62A5\u9519\u5417\uFF1F"
    );
    if (q.area === "setup" && /切换|重试|代理|网络|节点|重启/.test(user + answer))
      add("test", "\u590D\u67E5\u8FDE\u63A5", "\u518D\u8BD5\u4E00\u4E0B\uFF0C\u786E\u8BA4" + obj + "\u73B0\u5728\u80FD\u4E0D\u80FD\u6B63\u5E38\u7528\u3002");
    if (/不再安装|不要安装|不装/.test(user + answer))
      add("compare", "\u66FF\u4EE3\u529E\u6CD5", "\u4E0D\u989D\u5916\u88C5\u5BA2\u6237\u7AEF\uFF0C\u8FD8\u6709\u522B\u7684\u529E\u6CD5\u5417\uFF1F");
    else if (canAct)
      add("fix", "\u4FEE\u590D\u95EE\u9898", say + "\u628A" + (subj ? subj + "\u7684\u95EE\u9898" : "\u51FA\u9519\u7684\u5730\u65B9") + "\u4FEE\u597D\uFF0C\u5176\u4ED6\u914D\u7F6E\u5148\u522B\u52A8\u3002");
    if (canAct && /网络|连接|超时|请求失败|代理|访问失败/.test(answer))
      add("test", "\u91CD\u8BD5", "\u73B0\u5728\u518D\u8BD5\u4E00\u6B21\uFF0C\u8FD8\u662F\u540C\u4E00\u4E2A\u9519\u8BEF\u5417\uFF1F");
    add("explain", "\u66FF\u4EE3\u529E\u6CD5", "\u5982\u679C\u8FD9\u6761\u8DEF\u8D70\u4E0D\u901A\uFF0C\u8FD8\u6709\u4EC0\u4E48\u529E\u6CD5\u80FD\u8FBE\u5230\u539F\u6765\u7684\u76EE\u7684\uFF1F");
    return list;
  }
  if (f.pending && issue && !q.testGap && !q.solved && q.kind === "pending" && q.area !== "research")
    add("reason", "\u8DDF\u8FDB\u672A\u51B3\u9879", subj + "\u8FD9\u4E00\u6B65\u8FD8\u7F3A\u4EC0\u4E48\uFF1F\u9700\u8981\u6211\u5148\u786E\u8BA4\u54EA\u4E00\u9879\uFF1F");
  const alternatives = answer.match(
    /(?:[：:，。]|^)([\p{L}\p{N} .+_-]{2,16})(?:还是|或者|或)([\p{L}\p{N} .+_-]{2,16})(?=[，。？！；?]|$)/u
  );
  if (alternatives && alternatives.slice(1).every((x) => !/(?:你|我|能|需要|没有|尚未|选择|是否|问题|要不|其他|已|不能|一些|具体)/.test(x)))
    add(
      "compare",
      "\u5BF9\u6BD4\u9009\u9879",
      alternatives[1].trim() + "\u548C" + alternatives[2].trim() + "\uFF0C\u6309\u6211\u7684\u9700\u6C42\u9009\u54EA\u4E2A\u66F4\u5408\u9002\uFF1F"
    );
  if (q.choice) {
    add("compare", "\u660E\u786E\u53D6\u820D", "\u6309\u6211\u73B0\u5728\u7684\u60C5\u51B5\uFF0C\u8FD9\u51E0\u4E2A\u65B9\u6848\u91CC\u4F60\u6700\u63A8\u8350\u54EA\u4E00\u4E2A\uFF1F\u4E3A\u4EC0\u4E48\uFF1F");
    if (canAct && q.area === "build" && !q.waiting)
      add("build", "\u6309\u65B9\u6848\u63A8\u8FDB", say + "\u628A" + obj + "\u6700\u5173\u952E\u7684\u90A3\u4E00\u6B65\u5148\u505A\u51FA\u6765\uFF0C\u6211\u60F3\u770B\u770B\u5B9E\u9645\u6548\u679C\u3002");
  }
  if (q.area === "maintenance") {
    if (/占用|[GMT]B|大文件/i.test(answer))
      add("build", "\u6574\u7406\u5927\u6587\u4EF6", "\u5E2E\u6211\u628A\u5360\u7528\u6700\u5927\u7684\u51E0\u9879\u6309\u5B8C\u6574\u8DEF\u5F84\u548C\u5927\u5C0F\u5217\u51FA\u6765\uFF0C\u5148\u4E0D\u8981\u5220\u9664\u3002");
    add("explain", "\u786E\u8BA4\u7528\u9014", "\u5269\u4E0B\u8FD9\u4E9B\u5206\u522B\u662F\u5E72\u561B\u7528\u7684\uFF1F\u54EA\u4E9B\u8FD8\u5F97\u7559\u7740\uFF1F");
    add("review", "\u6838\u5BF9\u5360\u7528", "\u6309\u5360\u7528\u7A7A\u95F4\u4ECE\u5927\u5230\u5C0F\u5217\u4E00\u4E0B\uFF0C\u533A\u5206\u80FD\u6E05\u7406\u7684\u548C\u9700\u8981\u4FDD\u7559\u7684\u3002");
    if (canAct) add("plan", "\u5B89\u5168\u8303\u56F4", "\u5148\u7ED9\u6211\u5217\u4E2A\u4E0D\u4F1A\u5F71\u54CD\u73B0\u6709\u8F6F\u4EF6\u548C\u6570\u636E\u7684\u6E05\u7406\u65B9\u6848\u3002");
  }
  if (q.area === "media") {
    const key = f.focus.find((x) => /图|参数|提示词|视频|风格/.test(x)) || t;
    add(
      "refine",
      "\u4FEE\u6539\u8868\u8FBE",
      /提示词/.test(answer + user) ? "\u76F4\u63A5\u7ED9\u6211\u4E00\u7248\u80FD\u590D\u5236\u7528\u7684\u5B8C\u6574\u63D0\u793A\u8BCD\uFF0C\u4FDD\u7559\u524D\u9762\u8BF4\u7684\u9650\u5236\u3002" : "\u80FD\u4E0D\u80FD\u628A" + (key || "\u521A\u624D\u7684\u6548\u679C") + "\u518D\u8C03\u6574\u4E00\u4E0B\uFF1F\u5148\u7ED9\u6211\u770B\u4E00\u7248\u3002"
    );
    const knob = answer.match(/\b(?:CFG|LoRA|Steps|denoise|Sampler|FPS|VAE)\b/i)?.[0];
    if (knob || /参数|调节|调整到|调到|数值|分辨率/.test(answer))
      add(
        "explain",
        "\u5177\u4F53\u53C2\u6570",
        knob ? knob + " \u8C03\u5230\u591A\u5C11\u5408\u9002\uFF1F\u518D\u5F80\u4E0A\u8C03\u4F1A\u6709\u4EC0\u4E48\u5F71\u54CD\uFF1F" : "\u5177\u4F53\u6539\u54EA\u4E2A\u53C2\u6570\uFF1F\u7ED9\u6211\u4E00\u4E2A\u53EF\u4EE5\u76F4\u63A5\u8BD5\u7684\u503C\u3002"
      );
    if (/对比|区别|差别|版本/.test(user))
      add("compare", "\u5B9E\u9645\u5DEE\u5F02", "\u5176\u4ED6\u8BBE\u7F6E\u4E0D\u53D8\uFF0C\u628A\u4E24\u79CD\u7ED3\u679C\u5E76\u6392\u653E\u4E00\u8D77\uFF0C\u5DEE\u522B\u4E3B\u8981\u5728\u54EA\uFF1F");
    add("test", "\u770B\u6548\u679C", "\u7528\u540C\u4E00\u4E2A\u4F8B\u5B50\u8BD5\u4E00\u4E0B\uFF0C\u53EA\u6539\u8FD9\u4E00\u9879\uFF0C\u770B\u770B\u7ED3\u679C\u5DEE\u591A\u5C11\u3002");
  }
  if (q.area === "writing" || q.area === "study") {
    if (q.area === "writing") {
      const section = f.focus.find((x) => /报告|论文|文档|标题|简历|文案|段落|讲稿/.test(x)) || "\u8FD9\u6BB5\u8BDD";
      add(
        "refine",
        "\u8C03\u6574\u8868\u8FBE",
        "\u628A" + section + "\u518D\u6539\u5F97\u81EA\u7136\u4E00\u70B9\uFF0C" + (/数据|统计|数字/.test(user + answer) ? "\u4FDD\u7559\u5173\u952E\u6570\u636E\uFF0C" : "") + "\u5220\u6389\u91CD\u590D\u7684\u90E8\u5206\u3002"
      );
    }
    if (q.area === "writing" && /润色|改写|修改|减少|删掉|压缩|精简|调整/.test(user))
      add("review", "\u590D\u6838\u4FEE\u6539", "\u6539\u5B8C\u540E\u6709\u6CA1\u6709\u628A\u539F\u610F\u6539\u6389\uFF1F\u628A\u53D8\u5316\u6700\u5927\u7684\u51E0\u5904\u5217\u51FA\u6765\u3002");
    if (q.area === "writing" && /数据|来源|事实|报告|结论|引用/.test(user + answer))
      add("explain", "\u6838\u5B9E\u5185\u5BB9", "\u8FD9\u4E9B\u7ED3\u8BBA\u5206\u522B\u6709\u4EC0\u4E48\u4F9D\u636E\uFF1F\u6CA1\u6709\u53EF\u9760\u6765\u6E90\u7684\u5730\u65B9\u5355\u72EC\u6807\u51FA\u6765\u3002");
    if (q.area === "writing" && /第.{1,4}[章节部分]|下一段|后续章节/.test(answer) && /接下来|要不要|继续|下一[章节段]|还剩/.test(answer) && !q.solved)
      add("docs", "\u63A5\u7740\u5199", "\u7EE7\u7EED\u5199\u4E0B\u4E00\u90E8\u5206\uFF0C\u4FDD\u6301\u524D\u9762\u7684\u683C\u5F0F\u548C\u8BED\u6C14\u3002");
    if (q.area === "study")
      add("explain", "\u4E3E\u4E2A\u4F8B\u5B50", "\u80FD\u4E0D\u80FD\u62FF\u4E00\u9053\u5B9E\u9645\u7684\u9898\u8BB2\u4E00\u4E0B" + (t || "\u521A\u624D\u8FD9\u4E2A\u77E5\u8BC6\u70B9") + "\uFF1F");
    add(
      "docs",
      "\u6574\u7406\u5185\u5BB9",
      say + "\u628A\u521A\u624D\u7684\u8981\u70B9\u6574\u7406\u6210\u4E00\u4EFD\u53EF\u4EE5\u76F4\u63A5\u7528\u7684" + (q.area === "study" ? "\u590D\u4E60\u8D44\u6599" : "\u5B8C\u6574\u7A3F\u5B50") + "\u3002"
    );
    add("review", "\u6838\u5BF9\u9057\u6F0F", "\u518D\u5BF9\u7167\u6211\u7684\u8981\u6C42\u68C0\u67E5\u4E00\u904D\uFF0C\u54EA\u4E9B\u5730\u65B9\u8FD8\u6F0F\u4E86\uFF1F");
  }
  if (q.area === "research" || /开源|github\.com|找一下|搜一下/i.test(user)) {
    if (canAct && /安装|本地部署/.test(answer) && /工具|插件|开源|skill/i.test(user))
      add("build", "\u8BD5\u7528\u63A8\u8350\u9879", "\u5E2E\u6211\u628A\u4F60\u6700\u63A8\u8350\u7684\u90A3\u4E2A\u88C5\u597D\uFF0C\u62FF\u521A\u624D\u7684\u9700\u6C42\u8BD5\u4E00\u4E0B\u3002");
    add("compare", "\u7B5B\u9009\u7ED3\u679C", "\u8FD9\u91CC\u9762\u54EA\u51E0\u4E2A\u6700\u7B26\u5408\u6211\u521A\u624D\u7684\u6761\u4EF6\uFF1F\u53EA\u4FDD\u7559\u6700\u503C\u5F97\u8BD5\u7684\u3002");
    add("review", "\u6838\u5B9E\u6765\u6E90", "\u4F60\u6838\u5BF9\u8FC7\u539F\u59CB\u6765\u6E90\u4E86\u5417\uFF1F\u628A\u5BF9\u5E94\u94FE\u63A5\u548C\u4F9D\u636E\u653E\u5728\u4E00\u8D77\u3002");
    if (/安装|本地|下载/.test(answer)) add("explain", "\u672C\u673A\u9002\u914D", "\u5728\u6211\u8FD9\u53F0\u7535\u8111\u4E0A\u80FD\u76F4\u63A5\u7528\u5417\uFF1F\u8FD8\u7F3A\u4EC0\u4E48\u4F9D\u8D56\uFF1F");
  }
  if (q.area === "creative") {
    if (/角色|剧情|人物|设定/.test(user + answer))
      add("refine", "\u5B8C\u5584\u8BBE\u5B9A", "\u628A\u521A\u624D\u7684\u8BBE\u5B9A\u518D\u8865\u5145\u4E00\u4E0B\uFF0C\u524D\u540E\u77DB\u76FE\u7684\u5730\u65B9\u4E00\u8D77\u6539\u6389\u3002");
    if (/游戏|玩家|玩法|规则|机制/.test(user + answer))
      add("explain", "\u5177\u4F53\u63A8\u6F14", "\u6309\u8FD9\u4E2A\u89C4\u5219\u8D70\u4E00\u5C40\uFF0C\u73A9\u5BB6\u5B9E\u9645\u4F1A\u600E\u4E48\u9009\uFF1F");
    if (/问题|不足|缺点|改进/.test(answer))
      add("refine", "\u8C03\u6574\u7EC6\u8282", "\u521A\u624D\u63D0\u5230\u7684\u95EE\u9898\u91CC\uFF0C\u54EA\u4E00\u5904\u6700\u5F71\u54CD\u5B9E\u9645\u4F53\u9A8C\uFF1F\u5148\u6539\u90A3\u4E00\u5904\u3002");
    if (/问题|错误|异常/.test(answer)) add("test", "\u5B9E\u9645\u4F53\u9A8C", "\u6309\u521A\u624D\u7684\u601D\u8DEF\u518D\u8BD5\u4E00\u8F6E\uFF0C\u770B\u770B\u95EE\u9898\u8FD8\u5728\u4E0D\u5728\u3002");
  }
  if (q.area === "setup" && !q.solved) {
    if (canAct && /安装|配置|接入|迁移/.test(answer))
      add("build", "\u672C\u673A\u914D\u7F6E", say + "\u5728\u672C\u673A\u914D\u7F6E\u597D" + t + "\uFF0C\u5DF2\u6709\u7684\u8BBE\u7F6E\u4E0D\u8981\u8986\u76D6\u3002");
    if (/版本|更新|升级/.test(user + answer))
      add("explain", "\u6838\u5BF9\u7248\u672C", "\u6211\u672C\u673A\u7684" + t + "\u548C\u6700\u65B0\u7248\u672C\u5DEE\u5728\u54EA\uFF1F");
    if (/启动|安装|配置|接入|登录|连接/.test(answer) && canAct)
      add("test", "\u8BD5\u8FD0\u884C", "\u5E2E\u6211\u5728\u672C\u673A\u8BD5\u4E00\u4E0B" + t + "\u80FD\u4E0D\u80FD\u6B63\u5E38\u7528\uFF0C\u4E0D\u8981\u6539\u73B0\u6709\u8BBE\u7F6E\u3002");
    if (/报错|用不了|故障|异常|卡顿/.test(user + answer))
      add("debug", "\u627E\u51FA\u539F\u56E0", "\u80FD\u4E0D\u80FD\u67E5\u4E00\u4E0B" + obj + "\u51FA\u95EE\u9898\u7684\u5177\u4F53\u539F\u56E0\uFF1F");
  }
  if (q.area === "build" || q.area === "general" && (s.task === "design" || q.kind === "plan")) {
    if (steps.length && canAct && !q.completed)
      add("build", "\u5148\u505A\u7B2C\u4E00\u6B65", "\u5C31\u6309\u7B2C\u4E00\u6B65\u6765\uFF0C\u5148" + steps[0] + "\u3002");
    if (canAct && !q.completed && !q.waiting && (s.stage === "explore" || q.kind === "plan" || q.choice))
      add("build", "\u6309\u65B9\u6848\u63A8\u8FDB", say + "\u628A" + obj + "\u6309\u521A\u624D\u7684\u65B9\u6848\u505A\u51FA\u6765\uFF0C\u518D\u5B9E\u9645\u8DD1\u4E00\u4E0B\u3002");
    if (!q.completed)
      add("reason", "\u786E\u8BA4\u7EC6\u8282", "\u628A" + (subj || "\u8FD9\u4E00\u5757") + "\u5177\u4F53\u600E\u4E48\u505A\u8BB2\u6E05\u695A\uFF0C\u54EA\u4E9B\u5730\u65B9\u53EF\u4EE5\u590D\u7528\u73B0\u6709\u7684\u5B9E\u73B0\uFF1F");
    if (f.locks.includes("nocode") || q.kind === "plan" || q.choice)
      add("plan", "\u5206\u6B65\u63A8\u8FDB", "\u628A" + obj + "\u62C6\u6210\u51E0\u6B65\uFF0C\u6BCF\u4E00\u6B65\u505A\u5B8C\u600E\u4E48\u5224\u65AD\u6709\u6CA1\u6709\u8FBE\u5230\u9884\u671F\uFF1F");
    if (!q.testGap) add("test", "\u9A8C\u8BC1\u65B9\u6848", "\u62FF\u4E00\u4E2A\u771F\u5B9E\u4F8B\u5B50\u8D70\u4E00\u4E0B" + obj + "\u7684\u5B8C\u6574\u6D41\u7A0B\uFF0C\u6211\u60F3\u770B\u5B9E\u9645\u7ED3\u679C\u3002");
    if (!q.choice) add("compare", "\u53D6\u820D\u4F9D\u636E", "\u4E3A\u4EC0\u4E48" + obj + "\u8981\u7528\u8FD9\u79CD\u505A\u6CD5\uFF1F\u6362\u6210\u66F4\u7B80\u5355\u7684\u65B9\u6848\u4F1A\u635F\u5931\u4EC0\u4E48\uFF1F");
    add("review", "\u68C0\u67E5\u8FB9\u754C", "\u68C0\u67E5\u4E00\u4E0B" + obj + "\u548C\u5DF2\u6709\u529F\u80FD\u6709\u6CA1\u6709\u51B2\u7A81\u3002");
    add("refine", "\u7F29\u5C0F\u8303\u56F4", "\u53EA\u4FDD\u7559\u6700\u5F71\u54CD\u4F7F\u7528\u7684\u90E8\u5206\uFF0C" + obj + "\u8FD8\u80FD\u600E\u4E48\u7B80\u5316\uFF1F");
  }
  if (q.area === "analysis") {
    if (/\d+(?:\.\d+)?(?:%|元|次|倍|个|GB|天|小时|分钟|人)/i.test(answer))
      add("test", "\u6838\u5BF9\u8BA1\u7B97", "\u6309\u539F\u59CB\u6570\u636E\u518D\u7B97\u4E00\u904D\uFF0C\u68C0\u67E5\u4E00\u4E0B\u5355\u4F4D\u548C\u7EDF\u8BA1\u53E3\u5F84\u6709\u6CA1\u6709\u95EE\u9898\u3002");
    if (/排名|各项|分别|列表|数据|价格|收益|预算|成本/.test(answer))
      add("docs", "\u6574\u7406\u6570\u5B57", "\u5E2E\u6211\u6574\u7406\u6210\u8868\u683C\uFF0C\u6807\u6E05\u695A\u6BCF\u4E00\u9879\u7684\u5355\u4F4D\u548C\u8BA1\u7B97\u4F9D\u636E\u3002");
    add("explain", "\u590D\u6838\u4F9D\u636E", "\u8FD9\u4E2A\u7ED3\u8BBA\u662F\u600E\u4E48\u7B97\u51FA\u6765\u7684\uFF1F\u628A\u5173\u952E\u5047\u8BBE\u548C\u4E2D\u95F4\u6570\u5B57\u5217\u4E00\u4E0B\u3002");
    add("compare", "\u6539\u53D8\u6761\u4EF6", "\u5982\u679C\u628A\u6700\u5173\u952E\u7684\u4E00\u4E2A\u6761\u4EF6\u6362\u6389\uFF0C\u7ED3\u8BBA\u8FD8\u6210\u7ACB\u5417\uFF1F");
  }
  if (q.waiting && !list.length) add("explain", "\u8865\u5168\u6761\u4EF6", "\u8FD8\u9700\u8981\u6211\u63D0\u4F9B\u54EA\u4E9B\u4FE1\u606F\uFF1F\u5148\u5217\u6700\u5FC5\u8981\u7684\u51E0\u9879\u3002");
  if (!list.length && t && q.area === "general" && !q.completed) {
    if (/为什么|怎么|如何|有没有|能不能|吗|[？?]/.test(user) || /原因|含义|意思|区别|通常|一般来说/.test(answer))
      add("explain", "\u7EE7\u7EED\u8FFD\u95EE", "\u80FD\u4E0D\u80FD\u62FF" + t + "\u4E3E\u4E2A\u5177\u4F53\u7684\u4F8B\u5B50\uFF1F");
    if (/做法|操作|设置|使用|步骤|流程/.test(answer))
      add("plan", "\u5177\u4F53\u64CD\u4F5C", t + "\u5177\u4F53\u8981\u600E\u4E48\u64CD\u4F5C\uFF1F\u4ECE\u7B2C\u4E00\u6B65\u5F00\u59CB\u8BF4\u3002");
  }
  if (p.repeat >= 2 && canAct && !q.solved && !q.waiting && usable(offer) && !/(付款|支付|卸载|重置|覆盖|外发)/.test(offer))
    list.unshift({ intent: "reason", title: "\u7EE7\u7EED", text: "\u7EE7\u7EED\u3002", keys: [] });
  return list;
}

// packages/core/suggest.ts
function grams(s) {
  const t = s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  return new Set(Array.from(t.slice(1), (_, i) => t.slice(i, i + 2)));
}
function overlap(a, b) {
  let n = 0;
  for (const g of a) if (b.has(g)) n++;
  return 2 * n / Math.max(1, a.size + b.size);
}
function enrich(base, f, p, gen, e, c, labels) {
  const all = new Map(base.all.map((v) => [v.id, v]));
  const register = (text, d) => {
    const standard = base.all.find((v) => label(v.id).toLowerCase() === text.toLowerCase() && dim(v.id) === d);
    if (standard) return standard.id;
    const exists = Object.keys(labels).find((x) => labels[x] === text && dim(x) === d);
    const id = exists ?? "ctx." + d + "." + Object.keys(labels).length;
    labels[id] = text;
    if (!e.excluded.includes(id) && !all.has(id)) {
      const x = {
        id,
        ids: [id],
        score: 0.88,
        x: [1, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
        from: ["\u5F53\u524D\u5BF9\u8BDD"],
        why: "\u5F53\u524D\u4F1A\u8BDD\u63D0\u53CA",
        before: 0
      };
      all.set(id, x);
      base.all.push(x);
      if (!e.selected.includes(id) && !e.pins.some((k) => conflict(k, id))) base.candidates.push(x);
    }
    return id;
  };
  const known = (text) => Object.values(words).find((w) => w.label.toLowerCase() === text.toLowerCase());
  const dynamic = uniq([f.topic, ...gen.flatMap((x) => x.keys), ...f.focus]).filter(Boolean).slice(0, 19);
  for (const term2 of dynamic) {
    const w = known(term2);
    if (!w)
      register(
        term2,
        term2 === f.topic || f.focus.includes(term2) && /^[A-Za-z]/.test(term2) ? "target" : "focus"
      );
  }
  const term = (id) => labels[id] ?? label(id);
  const pinned = e.pins, last = f.turns.at(-1), ref = grams(last.user + f.pending + f.topic);
  const ideas = [];
  gen.forEach((d, i) => ideas.push({ d, source: "\u6A21\u578B\u751F\u6210", id: "g" + i }));
  p.examples.forEach((h, i) => {
    if (!h.intent || !f.topic || !h.fragment.includes("\u3010\u5BF9\u8C61\u3011") && !(h.mode === "deep" && h.fragment.includes(f.topic)) || h.fragment.split("\u3010\u5BF9\u8C61\u3011").length > 3)
      return;
    const text = h.fragment.replaceAll("\u3010\u5BF9\u8C61\u3011", f.topic);
    ideas.push({
      d: { text, intent: h.intent, title: label(h.intent), keys: [] },
      source: "\u5386\u53F2\u5339\u914D",
      id: "h" + i
    });
  });
  local(f, p).forEach((d, i) => ideas.push({ d, source: "\u672C\u5730\u9884\u6D4B", id: "l" + i }));
  const options = [];
  for (const { d, source, id } of ideas) {
    const act = all.get(d.intent);
    if (!act || !permitted(f, d) || e.rejected.includes(id) || e.excluded.some((k) => d.text.includes(term(k))) || c.prefs.disabled.some((k) => d.text.includes(label(k))))
      continue;
    const isGen = id.startsWith("g");
    const matched = base.all.filter((x) => dim(x.id) !== "action" && d.text.toLowerCase().includes(term(x.id).toLowerCase())).map((x) => x.id);
    let ids = uniq([
      d.intent,
      ...matched.filter((x) => dim(x) === "target").slice(0, 1),
      ...matched.filter((x) => dim(x) !== "target").slice(0, 4)
    ]);
    if (isGen) {
      const safe = [d.intent];
      for (const tag of ids.slice(1)) {
        if (!pinned.some((p2) => conflict(p2, tag)) && !safe.some((s) => conflict(s, tag))) safe.push(tag);
      }
      ids = safe;
    } else if (pinned.some((x) => ids.some((y) => conflict(x, y))) || ids.some((x) => ids.some((y) => conflict(x, y))))
      continue;
    const extra = uniq([...pinned, ...f.locks]).filter((x) => !ids.includes(x) && all.has(x));
    const text = amend(d.text, extra, labels, c.prefs.language);
    const style = (p.style.includes("\u95EE\u53E5") && text.includes("\uFF1F") ? 0.04 : 0) + (p.style.includes("\u77ED\u53E5") && text.length < 42 ? 0.03 : 0);
    const affinity = p.similarity(d.intent);
    const coverage = overlap(grams(text), ref);
    const cond = e.selected.filter((x) => ids.includes(x)).length;
    const relevance = (d.intent === "test" && (/未测试|未验证/.test(f.pending) || f.scene.stage === "implement") ? 0.3 : 0) + (d.intent === "debug" && f.scene.outcome === "failed" ? 0.3 : 0) + (d.intent === "test" && f.signal.solved && !/验证|测试/.test(last.answer) && /修复|修好/.test(last.answer) ? 0.2 : 0) + (d.intent === "docs" && f.signal.solved && /已交付|已发布/.test(last.answer) ? 0.2 : 0) + (d.title === "\u5BF9\u6BD4\u9009\u9879" || d.title === "\u63A5\u7740\u505A" ? 0.22 : 0);
    const score = relevance + (id === "g0" ? 1.2 : 0) + (f.signal.area === "extract" && d.title === "\u68B3\u7406\u539F\u7406" ? 0.25 : 0) + (source === "\u6A21\u578B\u751F\u6210" ? 2.6 : source === "\u5386\u53F2\u5339\u914D" ? 0.82 : 0.7) - Number(id.slice(1)) * (source === "\u6A21\u578B\u751F\u6210" ? 0.15 : 0.04) + act.score * 0.28 + coverage * 0.36 + affinity * 0.6 + style + cond * 0.13;
    const why = [
      source,
      f.pending ? "\u627F\u63A5\u672A\u51B3\u4E8B\u9879" : f.topic ? "\u5F53\u524D\u4E3B\u9898\uFF1A" + f.topic : "\u627F\u63A5\u6700\u8FD1\u56DE\u7B54",
      p.n && affinity ? "\u53C2\u8003 " + p.n + " \u6761\u76F8\u4F3C\u8F93\u5165" : "",
      p.style
    ].filter(Boolean).join(" \xB7 ");
    options.push({
      ...act,
      id,
      ids: uniq([...ids, ...extra]),
      score,
      why,
      text,
      title: d.title,
      from: [source]
    });
  }
  const phrasing = (text) => /建议|推荐|哪[个几]|差别|区别|优劣/.test(text) ? "choice" : /验证|测试|实测|再试|查一下|检查/.test(text) ? "check" : /[？?]|怎么|为什么/.test(text) ? "ask" : /改|优化|调整|增加/.test(text) ? "edit" : "do";
  const chosen = [];
  while (options.length) {
    const ranked = options.map((x) => ({
      x,
      value: x.score - Math.max(
        0,
        ...chosen.map(
          (y) => overlap(grams(x.text), grams(y.text)) * 0.55 + (y.ids[0] === x.ids[0] ? 0.75 : 0) + (phrasing(x.text) === phrasing(y.text) ? 0.19 : 0)
        )
      )
    })).sort((a, b) => b.value - a.value);
    const next = ranked[0].x;
    options.splice(options.indexOf(next), 1);
    if (!chosen.some(
      (y) => overlap(grams(y.text), grams(next.text)) > (next.id.startsWith("g") && y.id.startsWith("g") ? 0.85 : 0.72)
    ))
      chosen.push(next);
  }
  const direct = chosen.filter((x) => x.id.startsWith("g"));
  base.full = direct.length ? direct : chosen;
  for (const x of base.candidates) {
    const m = base.full.findIndex((v) => v.ids.includes(x.id));
    if (m >= 0) x.score += 0.18 / (1 + m);
    if (dim(x.id) === "action") x.score += p.similarity(x.id) * 0.55;
  }
  return base;
}
function amend(t, ids, labels, language) {
  const extra = ids.filter((x) => !t.includes(labels[x] ?? label(x)));
  const details = extra.filter((x) => dim(x) !== "constraints").map((x) => labels[x] ?? label(x));
  const limits2 = extra.filter((x) => dim(x) === "constraints").map(label);
  if (details.length) t += " \u4E5F\u8BF7\u8003\u8651" + details.join("\u3001") + "\u3002";
  if (limits2.length) t += " " + limits2.join("\uFF0C") + "\u3002";
  if (language === "en" && !t.includes("\u82F1\u6587\u56DE\u7B54")) t += " \u8BF7\u7528\u82F1\u6587\u56DE\u7B54\u3002";
  return t;
}
function preview(e, labels, language, full) {
  const match = e.draft;
  if (match?.text && match.ids.every((x) => e.selected.includes(x)))
    return amend(
      match.text,
      e.selected.filter((x) => !match.ids.includes(x)),
      labels,
      language
    ) + e.custom;
  const specific = e.selected.filter((x) => x.startsWith("ctx."));
  const fitting = full.find(
    (v) => v.text && specific.length && specific.every((x) => v.ids.includes(x)) && e.selected.every((x) => !v.ids.some((y) => conflict(x, y)))
  );
  if (fitting && (!match || !match.ids.some((x) => !e.selected.includes(x) && fitting.ids.includes(x))))
    return amend(
      fitting.text,
      e.selected.filter((x) => !fitting.ids.includes(x)),
      labels,
      language
    ) + e.custom;
  if (specific.length && e.selected.some((x) => dim(x) === "action")) {
    const verb = e.selected.find((x) => dim(x) === "action");
    const about = specific.map((x) => labels[x]).join("\u3001");
    const natural = {
      reason: "\u628A" + about + "\u518D\u5C55\u5F00\u8BB2\u8BB2\uFF0C\u6700\u5173\u952E\u7684\u524D\u63D0\u662F\u4EC0\u4E48\uFF1F",
      test: "\u600E\u4E48\u9A8C\u8BC1" + about + "\u5B9E\u9645\u8FBE\u5230\u4E86\u9884\u671F\uFF1F",
      debug: "\u5148\u5B9A\u4F4D" + about + "\u51FA\u95EE\u9898\u7684\u539F\u56E0\uFF0C\u518D\u7ED9\u6211\u4FEE\u590D\u601D\u8DEF\u3002",
      compare: "\u56F4\u7ED5" + about + "\u6BD4\u8F83\u4E00\u4E0B\u4E24\u79CD\u505A\u6CD5\u7684\u5B9E\u9645\u5DEE\u522B\u3002",
      plan: "\u628A" + about + "\u62C6\u6210\u53EF\u4EE5\u9010\u6B65\u9A8C\u8BC1\u7684\u51E0\u6B65\u3002",
      build: "\u76F4\u63A5\u628A" + about + "\u505A\u51FA\u6765\uFF0C\u5B8C\u6210\u540E\u8BA9\u6211\u770B\u770B\u5B9E\u9645\u6548\u679C\u3002"
    };
    if (natural[verb])
      return amend(
        natural[verb],
        e.selected.filter((x) => !specific.includes(x) && x !== verb),
        labels,
        language
      ) + e.custom;
  }
  const known = e.selected.filter((x) => !specific.includes(x));
  const main = compose(known, "", language);
  return amend(main, specific, labels, language).replace(/^ 也请考虑/, "\u56F4\u7ED5") + e.custom;
}

// packages/service/state.ts
var uuid = () => globalThis.crypto?.randomUUID?.() ?? "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
  const r = Math.random() * 16 | 0;
  return (c === "x" ? r : r & 3 | 8).toString(16);
});
var Round = class {
  constructor(scene, turn, at) {
    this.scene = scene;
    this.turn = turn;
    this.at = at;
  }
  id = uuid();
  frame;
  labels = {};
  late = [];
  lateKeywords = {};
  generated = [];
  modelKeywords = {};
  atoms = [];
  atomMap = /* @__PURE__ */ new Map();
  exposedAtoms = /* @__PURE__ */ new Set();
  selectedKw = [];
  undoKw = [];
  job = "";
  jobAt = 0;
  requestedCount = 5;
  modelLabel = "";
  status = "";
  attempted = false;
  quiet = false;
  suppressed = false;
  restored = false;
  rev = 0;
  evidence = /* @__PURE__ */ new Map();
  edit = empty();
  undo = [];
  shown = /* @__PURE__ */ new Set();
  applied = "";
  appliedIds = [];
  snapshots = /* @__PURE__ */ new Map();
  seen = /* @__PURE__ */ new Set();
  active = true;
  firstKeys = [];
  clickKeys = [];
  initialFull = [];
  clicked = [];
  initialShown = /* @__PURE__ */ new Set();
  clickedOnce = false;
  cache;
};
var Session = class {
  constructor(session, project) {
    this.session = session;
    this.project = project;
  }
  token = uuid();
  profile = "\u9ED8\u8BA4";
  personal = {};
  projectPatch = {};
  local = {};
  temp = false;
  error = "";
  recent = [];
  budget = { used: 0, tokens: 0 };
  habits = [];
  kwState = { stats: [], co: [], constraints: [], turnIndex: 0 };
  rejectedIntents = [];
  diagnostics = "";
  readCount = 0;
  importNote = "";
  importing = "";
  memory = new Context();
  lastUser = "";
  lastTarget = "";
  prev = "unknown";
  round;
  count = 0;
  history = 0;
  events = /* @__PURE__ */ new Set();
  rank = () => cold;
  version = 0;
  get config() {
    return merge(this.personal, this.projectPatch, this.local);
  }
  reset() {
    this.token = uuid();
    this.version++;
    this.round = void 0;
    this.habits = [];
    this.importing = "";
    this.importNote = "";
    this.memory = new Context();
    this.lastUser = "";
    this.recent = [];
    this.prev = "unknown";
    this.lastTarget = "";
    this.local = {};
    this.events.clear();
  }
  answer(event) {
    if (this.round?.turn === event.id) return;
    const frame = this.memory.advance(
      { user: this.lastUser, answer: event.text ?? "", tools: event.tools, entities: event.entities },
      this.prev,
      this.lastTarget,
      event.at
    );
    const { scene } = frame;
    this.lastUser = "";
    this.prev = scene.previous;
    this.lastTarget = scene.known.find((x) => dim(x) === "target") ?? this.lastTarget;
    this.round = limits(this.config.display).on ? new Round(scene, event.id, event.at) : void 0;
    if (this.round) {
      this.round.frame = frame;
      this.round.quiet = frame.closed;
      if (frame.protect) this.round.status = "\u672C\u8F6E\u4E0D\u9884\u6D4B";
      const hard = [
        .../* @__PURE__ */ new Set([...scene.goal.filter((x) => dim(x) === "constraints"), ...this.config.prefs.defaults])
      ].filter((x) => !scene.denied.includes(x) && !this.config.prefs.disabled.includes(x));
      this.round.edit.selected = hard;
      this.round.edit.pins = [...hard];
    }
    this.version++;
  }
  canAuto() {
    const r = this.round, c = this.config;
    if (!r?.frame || r.restored || !r.active || this.temp || r.frame.offline || r.attempted || r.job || r.quiet || r.clickedOnce || r.undo.length || r.applied || c.prediction.provider === "rules" || this.budget.used >= c.prediction.daily || !limits(c.display).n)
      return false;
    const pref = preferences(this.habits, r.frame, this.rejectedIntents);
    return c.prediction.provider === "deep" || !pref.best || pref.n < 5 || pref.similarity(pref.best) < 0.55 || !!r.frame.pending;
  }
  view() {
    const r = this.round, c = this.config, d = c.display;
    const edit = r?.edit ?? empty();
    const make = () => {
      const list = pool(r.scene, c, edit, this.temp ? cold : this.rank(r.scene));
      if (r?.frame?.protect) return { all: [], full: [], candidates: [] };
      if (r?.suppressed) return { ...list, full: [] };
      return r?.frame ? enrich(
        list,
        r.frame,
        preferences(this.habits, r.frame, this.rejectedIntents),
        r.generated,
        edit,
        c,
        r.labels
      ) : list;
    };
    const p = r && limits(d).on ? r.cache?.rev === r.rev ? r.cache.pool : make() : void 0;
    if (p && r) r.cache = { rev: r.rev, pool: p };
    const full = p?.full.slice(0, limits(d).n) ?? [], keys = p ? allocate(p.candidates, d) : [];
    const kwCap = limits(d).k;
    const kw = r?.frame && kwCap ? buildKeywords({
      frame: r.frame,
      modelKeywords: r.modelKeywords,
      state: this.kwState,
      totalCount: kwCap === Infinity ? null : kwCap,
      disabledLabels: c.prefs.disabled.map(label),
      selectedIds: r.selectedKw
    }) : { atoms: [], all: [], co: [] };
    if (r) {
      r.atoms = kw.atoms;
      r.atomMap = new Map(kw.all.map((x) => [x.id, x]));
      for (const a of kw.all) r.labels[a.id] = a.text;
    }
    const selAtoms = r ? r.selectedKw.map((id) => r.atomMap.get(id)).filter((x) => !!x) : [];
    const autoText = selAtoms.length ? edit.draft?.text ? patchPreview(edit.draft.text, selAtoms, c.prefs.language) + edit.custom : composeAtoms(selAtoms, edit.custom, c.prefs.language) : preview(edit, r?.labels ?? {}, c.prefs.language, p?.full ?? []);
    if (r && p && !r.snapshots.has(r.rev)) {
      for (const k of r.snapshots.keys())
        if (k !== 0 && ![...r.evidence.values()].includes(k)) r.snapshots.delete(k);
      r.snapshots.set(r.rev, new Map(p.all.map((v) => [v.id, { x: v.x, ids: v.ids, rev: r.rev }])));
      if (!r.rev) {
        r.firstKeys = keys.map((x) => x.id);
        r.initialFull = p.full.map((x) => x.ids);
      }
      if (r.clickedOnce) r.clickKeys = keys.map((x) => x.id);
    }
    return {
      scope: this.token,
      prediction: r?.id ?? "",
      revision: r?.rev ?? this.version,
      config: c,
      edit,
      keys,
      atoms: kw.atoms,
      coHighlight: kw.co,
      selectedKw: r?.selectedKw ?? [],
      pinnedKeywords: this.kwState.stats.filter((x) => x.isPinned && !x.isBlocked).map((x) => ({ id: x.id, text: x.text, dimension: x.dimension })),
      blockedKeywords: this.kwState.stats.filter((x) => x.isBlocked).map((x) => ({ id: x.id, text: x.text, dimension: x.dimension })),
      full,
      total: p?.full.length ?? 0,
      labels: r?.labels ?? {},
      auto: autoText,
      canUndo: !!r?.undo.length,
      profile: this.profile,
      temporary: this.temp,
      error: this.error,
      history: this.history,
      sourceTurn: r?.turn ?? "",
      paused: !c.learning.enabled,
      budget: this.budget,
      status: r?.status ?? "",
      modelLabel: r?.modelLabel ?? "",
      diagnostics: this.diagnostics,
      late: !!r?.late.length,
      generating: !!r?.job,
      eligible: this.canAuto(),
      quiet: !!r?.quiet,
      generated: full.some((x) => x.id.startsWith("g")),
      contextInfo: r?.frame?.protect ? "\u672C\u8F6E\u4E0D\u9884\u6D4B \xB7 \u4EC5\u672C\u5730" : r?.frame ? [
        r.frame.turns.length + " \u8F6E",
        r.frame.topic,
        r.frame.pending ? "\u5F85\u529E\uFF1A" + r.frame.pending : "",
        r.frame.offline ? "\u4EC5\u672C\u5730" : ""
      ].filter(Boolean).join(" \xB7 ") : "",
      count: this.count,
      habitCount: this.habits.length,
      importing: !!this.importing,
      importNote: this.importNote,
      habitSummary: this.habits.length ? "\u504F\u597D\u77ED\u53E5 " + this.habits.filter((h) => h.style.brief).length + " \xB7 \u5E38\u63D0\u9A8C\u8BC1 " + this.habits.filter((h) => h.style.evidence).length + " \xB7 \u6539\u5199\u6837\u672C " + this.habits.filter((h) => h.edits).length : "",
      choices: p?.all.map((x) => x.id) ?? []
    };
  }
  check(a) {
    const r = this.round;
    if (a.session !== this.session || this.token !== a.scope || a.prediction !== (r?.id ?? "") || a.revision !== (r?.rev ?? this.version) || !a.event || this.events.has(a.event))
      throw Error("\u7248\u672C\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u8BD5");
    this.events.add(a.event);
    if (this.events.size > 1024) this.events.delete(this.events.values().next().value);
  }
  setting(a) {
    const level = a.level === "profile" ? "personal" : a.level === "project" ? "projectPatch" : "local";
    const patch = { ...this[level] }, key = a.id;
    if (key === "prefs.snippets" && (level !== "projectPatch" || this.temp))
      throw Error("\u77ED\u8BED\u6536\u85CF\u4EC5\u652F\u6301\u672C\u673A\u5F53\u524D\u9879\u76EE");
    if (a.value === void 0 || a.value === "reset") delete patch[key];
    else patch[key] = a.value;
    const c = merge(patch);
    for (const k of ["disabled", "defaults", "favorites"]) {
      const arr = c.prefs[k];
      if (!Array.isArray(arr) || arr.some(
        (x) => typeof x !== "string" || !Object.hasOwn(words, x) || k === "defaults" && dim(x) !== "constraints"
      ))
        throw Error("\u53EA\u63A5\u53D7\u5185\u7F6E\u6807\u51C6\u8BCD");
    }
    this[level] = patch;
    if (this.round) this.round.active = limits(this.config.display).on;
    if (this.round) this.round.rev++;
    this.version++;
    return patch;
  }
  interact(a) {
    const r = this.round;
    if (!r) throw Error("\u8BF7\u7B49\u5F85\u672C\u8F6E\u56DE\u7B54\u5B8C\u6210");
    const { op, id = "" } = a;
    const view = this.view(), visible = [...view.keys, ...view.full];
    const expose = (v) => {
      const k = r.rev + ":" + v.id;
      if (!r.seen.has(k)) {
        r.seen.add(k);
        v.ids.forEach((x) => {
          r.shown.add(x);
          if (!r.clickedOnce) r.initialShown.add(x);
        });
      }
    };
    if (op === "validate") return;
    if (op === "apply" && r.applied === a.value) return;
    if (op === "impression") {
      for (const v of visible) if (Array.isArray(a.value) && a.value.includes(v.id)) expose(v);
      if (Array.isArray(a.value)) {
        for (const v of a.value)
          if (typeof v === "string" && v.startsWith("kw:") && r.atomMap.has(v)) r.exposedAtoms.add(v);
      }
      return;
    }
    if (op === "apply") {
      if (typeof a.value !== "string" || a.value.length > 64e3) throw Error("\u8349\u7A3F\u8FC7\u957F");
      r.applied = a.value;
      r.appliedIds = parse(a.value).yes;
      return;
    }
    if (op === "undo") {
      const back = r.undo.pop();
      const backKw = r.undoKw.pop();
      if (back) r.edit = back;
      if (backKw) r.selectedKw = backKw;
    } else if (op === "select" && id.startsWith("kw:")) {
      const atom = r.atomMap.get(id);
      r.undo.push(r.edit);
      r.undoKw.push([...r.selectedKw]);
      if (r.undo.length > 100) r.undo.shift();
      if (r.undoKw.length > 100) r.undoKw.shift();
      if (atom?.isMacro && atom.macroChildren?.length) {
        const allIn = atom.macroChildren.every((cid) => r.selectedKw.includes(cid));
        r.selectedKw = allIn ? r.selectedKw.filter((x) => !atom.macroChildren.includes(x)) : [.../* @__PURE__ */ new Set([...r.selectedKw, ...atom.macroChildren])];
      } else {
        r.selectedKw = r.selectedKw.includes(id) ? r.selectedKw.filter((x) => x !== id) : [...r.selectedKw, id];
      }
      r.exposedAtoms.add(id);
      r.clickedOnce = true;
    } else if (op === "remove" && id.startsWith("kw:")) {
      r.undo.push(r.edit);
      r.undoKw.push([...r.selectedKw]);
      if (r.undo.length > 100) r.undo.shift();
      if (r.undoKw.length > 100) r.undoKw.shift();
      r.selectedKw = r.selectedKw.filter((x) => x !== id);
    } else {
      if (!["adopt", "select", "pin", "exclude", "reject", "custom", "remove", "restore"].includes(op) || typeof id !== "string" || id.length > 12e3)
        throw Error("\u64CD\u4F5C\u65E0\u6548");
      const item = visible.find((x) => x.id === id);
      if (["select", "adopt", "reject", "exclude"].includes(op) && !item && !r.edit.selected.includes(id) && !(op === "select" && view.choices.includes(id)))
        throw Error("\u5EFA\u8BAE\u5DF2\u53D8\u5316");
      const p = r.cache.pool;
      const next = change(r.edit, { kind: op, id, unlock: a.unlock }, p);
      if (item) expose(item);
      else if (op === "select") {
        const found = p.all.find((x) => x.id === id);
        if (found) expose(found);
      }
      for (const x of [...next.replaced, ...next.excluded])
        if (!r.edit.replaced.includes(x) && !r.edit.excluded.includes(x)) r.evidence.set(x, r.rev);
      if (op === "adopt" || op === "select") {
        r.clickedOnce = true;
        r.clicked.push(...item?.ids ?? [id]);
      }
      {
        r.undo.push(r.edit);
        r.undoKw.push([...r.selectedKw]);
        if (r.undo.length > 100) r.undo.shift();
        if (r.undoKw.length > 100) r.undoKw.shift();
      }
      if (op === "adopt") r.selectedKw = [];
      r.edit = next;
    }
    r.rev++;
  }
};

// packages/service/feedback.ts
var normalize2 = (t) => t.trim().replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ");
function settle(s, text, at) {
  const r = s.round, c = s.config, d = c.display;
  if (!r || !r.active || !c.learning.enabled || s.temp || !limits(d).on || at - r.at > 18e5 || at < r.at)
    return;
  const ids = confirmed(text);
  if (!ids.length) return;
  const exact = r.applied !== "" && normalize2(r.applied) === normalize2(text);
  const selected = uniq([...r.edit.selected, ...r.appliedIds]);
  const pos = {}, neg = {}, pairs = {};
  const parsed = parse(text).yes;
  for (const id of ids) pos[id] = exact && r.appliedIds.includes(id) ? 1 : selected.includes(id) ? 0.8 : 0.7;
  for (const id of uniq([...r.edit.excluded, ...r.edit.replaced])) {
    if (parsed.includes(id) || r.edit.selected.includes(id) || !r.shown.has(id) || !r.snapshots.get(0)?.has(id))
      continue;
    if (["action", "target"].includes(dim(id)) && parsed.some((x) => dim(x) === dim(id)) && !ids.some((x) => dim(x) === dim(id)))
      continue;
    neg[id] = r.edit.excluded.includes(id) ? 0.8 : 0.6;
  }
  for (const a of ids)
    for (const b of Object.keys(neg)) {
      const d2 = dim(a);
      if (d2 !== dim(b) || (pairs[d2]?.length ?? 0) >= 4) continue;
      const frozen = r.snapshots.get(r.evidence.get(b) ?? 0), p = frozen?.get(a), n = frozen?.get(b);
      if (!p || !n || p.rev !== n.rev) continue;
      (pairs[d2] ??= []).push({
        pos: a,
        neg: b,
        confidence: Math.min(pos[a], neg[b]),
        delta: p.x.map((v, i) => v - n.x[i])
      });
    }
  const initial = r.snapshots.get(0);
  return {
    scene: r.scene,
    at,
    pos,
    neg,
    pairs,
    source: exact ? "direct" : selected.some((x) => ids.includes(x)) ? "edited" : "typed",
    version,
    time: localTime(at),
    n: d.fullCount,
    k: d.keywordTotal,
    miss: ids.filter((x) => !initial?.has(x)),
    low: ids.filter((x) => initial?.has(x) && !r.initialShown.has(x)),
    edited: !!r.applied && !exact && r.appliedIds.every((x) => ids.includes(x)),
    distance: r.applied ? editDistance(r.applied, text) : null,
    kept: ids.filter((x) => r.clicked.includes(x)),
    added: uniq(
      r.clicked.filter((x) => r.shown.has(x) && !r.scene.goal.some((y) => dim(y) === dim(x))).map(dim)
    ),
    interactive: r.clickedOnce,
    shown: [...r.shown],
    pre: r.firstKeys,
    post: r.clickKeys,
    clicks: uniq(r.clicked),
    top: r.initialFull.slice(0, 3),
    mode: d.mode,
    order: d.order,
    limits: Object.fromEntries(dims.map((x) => [x, limits(d).cap(x)]))
  };
}

// packages/eval/index.ts
var avg = (v) => v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(4) : null;
function replay(rows) {
  const groups = /* @__PURE__ */ new Map(), recents = /* @__PURE__ */ new Map();
  const stats = {};
  const tally = { valid: 0, clicked: 0, kept: 0, typed: 0, typedHits: 0, discovered: 0 };
  for (const f of rows.slice().sort((a, b) => a.at - b.at)) {
    const scope = JSON.stringify([f.profile, f.project]), m = groups.get(scope) ?? new Model(), session = scope + f.session;
    groups.set(scope, m);
    const c = {
      ...defaults,
      display: f.display ?? { ...defaults.display, fullCount: f.n, keywordTotal: f.k }
    };
    const recent = recents.get(session) ?? [];
    const freeze = (id) => {
      const edit = empty();
      if (id === "D" && f.click.length) edit.selected = f.click.slice(-1);
      const p = pool(
        f.scene,
        c,
        edit,
        id === "A" ? cold : m.rank(f.scene, f.at, c, recent, void 0, id !== "B", id === "D")
      );
      return {
        full: p.full.map((x) => x.ids),
        keys: allocate(p.candidates, c.display).map((x) => x.id),
        all: p.all
      };
    };
    const scenarios = ["A", "B", "C", ...f.click.length ? ["D"] : []];
    const predictions = scenarios.map(freeze);
    const ids = f.target, truth = ids.filter((x) => ["action", "target"].includes(dim(x)));
    const valid = truth.length === 2 && truth.some((x) => dim(x) === "action") && truth.some((x) => dim(x) === "target");
    if (valid) tally.valid++;
    scenarios.forEach((id, i) => {
      const v = predictions[i];
      const g = stats[id] ??= { top1: [], top3: [], rr: [], action: [], recall: {}, by: {} };
      const rank = v.full.findIndex((row) => truth.every((x) => row.includes(x))) + 1;
      const action = truth.find((x) => dim(x) === "action");
      if (action) g.action.push(Number(v.full[0]?.includes(action)));
      if (valid) {
        const hit = Number(rank > 0 && rank <= 3);
        g.top1.push(Number(rank === 1));
        g.top3.push(hit);
        g.rr.push(rank ? 1 / rank : 0);
        for (const key of [f.scene.stage, "N" + f.n + "/K" + f.k, m.total < 10 ? "cold" : "mature"])
          (g.by[key] ??= []).push(hit);
      }
      for (const x of ids) (g.recall[dim(x)] ??= []).push(Number(v.keys.includes(x)));
      if (id === "C" && !f.click.length) {
        tally.typed++;
        if (rank > 0 && rank <= 3) tally.typedHits++;
      }
    });
    if (f.recorded) {
      m.train(f.recorded);
      recents.set(session, [...recent, { at: f.at, ids }].slice(-6));
      continue;
    }
    const before = predictions[2];
    const s = new Session("s", "p"), r = s.round = new Round(f.scene, "turn", f.at);
    s.local = { "display.fullCount": f.n, "display.keywordTotal": f.k };
    r.snapshots.set(0, new Map(before.all.map((x) => [x.id, { x: x.x, ids: x.ids, rev: 0 }])));
    r.initialFull = before.full;
    r.firstKeys = before.keys;
    r.shown = /* @__PURE__ */ new Set([...before.keys, ...before.full.slice(0, f.n ?? Infinity).flat(), ...f.click]);
    r.initialShown = new Set(r.shown);
    if (f.click.length) {
      tally.clicked++;
      if (ids.includes(f.click.at(-1))) tally.kept++;
      r.edit.replaced = f.click.slice(0, -1);
      r.edit.selected = f.click.slice(-1);
      r.clicked = f.click;
      r.clickedOnce = true;
      if (r.edit.selected.some((x) => !f.scene.goal.some((y) => dim(x) === dim(y)))) tally.discovered++;
    }
    const sample = settle(s, ids.map((x) => words[x].label).join("\uFF0C"), f.at);
    if (sample) {
      m.train(sample);
      recents.set(session, [...recent, { at: f.at, ids: Object.keys(sample.pos) }].slice(-6));
    }
  }
  const metrics = Object.fromEntries(
    Object.entries(stats).map(([id, v]) => [
      id,
      {
        count: v.top1.length,
        top1: avg(v.top1),
        top3: avg(v.top3),
        mrr: avg(v.rr),
        action1: avg(v.action),
        recall: Object.fromEntries(Object.entries(v.recall).map(([k, r]) => [k, avg(r)])),
        byBucket: Object.fromEntries(
          Object.entries(v.by).map(([k, r]) => [k, { count: r.length, top3: avg(r) }])
        )
      }
    ])
  );
  const synthetic = !rows.some((x) => x.recorded);
  return {
    synthetic,
    seed: synthetic ? 415 : void 0,
    count: rows.length,
    evaluable: rows.length ? tally.valid / rows.length : null,
    ...tally,
    metrics,
    editBurden: avg(rows.flatMap((x) => x.recorded?.distance == null ? [] : [x.recorded.distance]))
  };
}

// packages/eval/metrics.ts
function summary(rows) {
  const valid = rows.filter(
    (r) => Object.keys(r.pos).some((x) => dim(x) === "action" && r.pos[x]) && Object.keys(r.pos).some((x) => dim(x) === "target")
  );
  const hits = valid.map(
    (r) => r.top.findIndex(
      (v) => Object.keys(r.pos).filter((x) => ["action", "target"].includes(dim(x))).every((x) => v.includes(x))
    )
  );
  const fmt = (n, d) => d ? (100 * n / d).toFixed(1) + "%" : "\u5F85\u9A8C\u8BC1";
  const copy = rows.slice(-500);
  const result = replay(
    copy.map((r) => ({
      profile: "current",
      project: "current",
      session: "isolated-" + r.at,
      at: r.at,
      scene: r.scene,
      click: r.clicks ?? [],
      target: Object.keys(r.pos),
      n: r.n,
      k: r.k,
      recorded: r,
      display: {
        ...defaults.display,
        mode: r.mode,
        fullCount: r.n,
        keywordTotal: r.k,
        order: r.order,
        overrides: r.limits
      }
    }))
  );
  const detail = Object.entries(result.metrics).map(
    ([id, v]) => id + "  " + v.count + " \u8F6E   " + (v.count ? fmt(v.top1 ?? 0, 1) + " / " + fmt(v.top3 ?? 0, 1) : "\u5F85\u9A8C\u8BC1")
  ).join("\n");
  return "\u6309\u63D0\u4EA4\u524D\u7684\u51BB\u7ED3\u6392\u5E8F\u8BC4\u4F30\n\u53EF\u8BC4\u4F30\uFF1A" + valid.length + " / " + rows.length + " \u6B21\u5DF2\u89E3\u6790\u7ED3\u7B97\nTop-1\uFF1A" + fmt(hits.filter((i) => i === 0).length, hits.length) + "\u3000Top-3\uFF1A" + fmt(hits.filter((i) => i >= 0).length, hits.length) + "\n\u5DF2\u70B9\u9009\u5E76\u4FDD\u7559\uFF1A" + rows.filter((r) => r.kept.length).length + " \u6B21\uFF1B\u624B\u8F93\uFF1A" + rows.filter((r) => r.source === "typed").length + " \u6B21\u3002" + (copy.length ? "\n\u6700\u8FD1 " + copy.length + " \u6761\u6309\u65F6\u95F4\u56DE\u653E \xB7 Top-1 / Top-3\n" + detail + "\nA \u89C4\u5219\u3000B \u60C5\u666F\u3000C \u5728\u7EBF\u3000D \u4EC5\u70B9\u51FB\u540E\n\u5E73\u5747\u7F16\u8F91\u8D1F\u62C5\uFF1A" + (result.editBurden ?? "\u5F85\u9A8C\u8BC1") : "");
}

// packages/service/runtime.ts
var warning = "\u5B66\u4E60\u5E93\u4E0D\u53EF\u7528\uFF0C\u5DF2\u964D\u7EA7\u4E3A\u672C\u8F6E\u89C4\u5219\u3002\u8BF7\u5173\u95ED Antigravity\uFF0C\u5907\u4EFD\u6570\u636E\u5E93\u5E76\u68C0\u67E5\u6743\u9650\u3001\u9501\u6216\u7248\u672C\uFF0C\u518D\u91CD\u542F\u3002";
var Runtime = class {
  constructor(file, remote = false, clock = Date.now, send2 = () => {
  }) {
    this.file = file;
    this.remote = remote;
    this.clock = clock;
    this.send = send2;
  }
  lives = /* @__PURE__ */ new Map();
  db;
  problem = false;
  get(l) {
    if (!this.db && !this.problem && !this.remote) this.db = new Store(this.file);
    if (!this.db) throw Error(warning);
    return this.db;
  }
  init(session, project) {
    let l = this.lives.get(session);
    if (l && (!project || project === l.s.project)) return l;
    const s = new Session(session, project);
    l = { s, water: /* @__PURE__ */ new Set(), expiry: this.clock() };
    this.lives.set(session, l);
    s.temp = this.remote || !project;
    if (this.remote) s.error = "\u8FDC\u7A0B\u5BBF\u4E3B\uFF1A\u4EC5\u7528\u4E34\u65F6\u89C4\u5219\uFF0C\u4E0D\u5728\u670D\u52A1\u5668\u6301\u4E45\u5B66\u4E60\u3002";
    else if (!project) s.error = "\u5C1A\u65E0\u53EF\u9760\u5DE5\u4F5C\u533A\uFF0C\u4F7F\u7528\u4E34\u65F6\u89C4\u5219\u3002";
    else this.load(l);
    return l;
  }
  fail(l) {
    l.s.error = warning;
    l.s.temp = true;
    l.s.rank = () => cold;
    l.who = void 0;
    l.registered = void 0;
    l.s.history = 0;
    l.s.habits = [];
    l.s.importing = "";
    l.s.version++;
    if (l.s.round) l.s.round.rev++;
  }
  load(l) {
    const { s } = l;
    if (s.temp) return;
    if (s.round) s.round.cache = void 0;
    try {
      const db = this.get(l);
      l.who = db.identity(s.profile, s.project);
      s.personal = db.settings(l.who.profile);
      s.projectPatch = db.settings(l.who.scope);
      const m = db.model(l.who.scope);
      s.history = m.total;
      s.budget = db.budget(this.clock());
      s.habits = db.habits(l.who.scope, s.config.learning.memory);
      s.kwState = db.keywordState(l.who.scope);
      s.rejectedIntents = db.recentRejectedIntents(l.who.scope);
      s.diagnostics = db.diagnostics(l.who.scope, this.clock());
      const shared = s.config.learning.crossProject ? db.shared(l.who.profile, this.clock()) : void 0;
      let cached, scene;
      s.rank = (x) => {
        if (!cached || x !== scene) {
          scene = x;
          cached = m.rank(x, this.clock(), s.config, s.recent, shared);
        }
        return cached;
      };
      s.error = "";
    } catch {
      if (!this.db) this.problem = true;
      this.fail(l);
    }
  }
  cancel(s) {
    if (s.round?.job) {
      const l = this.lives.get(s.session);
      if (l?.who && this.db && s.round.jobAt)
        this.db.recordMetric(l.who.scope, this.clock(), "generate_cancel", "", this.clock() - s.round.jobAt);
      this.send({ kind: "cancel", session: s.session, token: s.round.job });
      s.round.job = "";
      s.round.jobAt = 0;
      s.round.status = "";
      this.touch(s);
    }
  }
  abandon(l) {
    this.cancel(l.s);
    if (l.registered && l.who && !l.s.temp && l.s.config.learning.enabled)
      this.db?.abandon(l.who.scope, l.registered);
    l.registered = void 0;
    l.s.round = void 0;
    l.s.version++;
  }
  host(e) {
    if (e.type === "drop") {
      const l2 = this.lives.get(e.session);
      if (l2) {
        try {
          this.abandon(l2);
        } catch {
        }
        if (l2.s.importing) this.send({ kind: "cancel", session: e.session, token: l2.s.importing });
        this.lives.delete(e.session);
      }
      return;
    }
    const l = this.init(e.session, e.project), s = l.s;
    try {
      l.expiry = this.clock();
      if (e.type === "invalidate") {
        this.abandon(l);
        s.lastUser = "";
        return;
      }
      const key = e.type + ":" + e.id;
      if (l.water.has(key)) return;
      l.water.add(key);
      if (l.water.size > 256) l.water.delete(l.water.values().next().value);
      if (e.type === "user") {
        if (!s.memory.turns.length && !s.temp) for (const t of e.seed ?? []) s.memory.advance(t);
        const text = e.text ?? "";
        if (l.who && !s.temp && s.config.learning.enabled && s.round?.frame && e.at >= s.round.at && e.at - s.round.at <= 18e5) {
          const h = observe(s.round.frame, text, s.round.applied, s.config.learning.memory);
          if (h) this.db.remember(l.who.scope, e.id, e.at, h);
          const exposed = [...s.round.exposedAtoms].map((id) => s.round.atomMap.get(id)).filter((x) => !!x && !x.isMacro);
          const selected = s.round.selectedKw.map((id) => s.round.atomMap.get(id)).filter((x) => !!x && !x.isMacro);
          if (exposed.length || selected.length || text.trim()) {
            this.db.settleKeywords(l.who.scope, {
              exposed,
              selected,
              text,
              turnIndex: s.kwState.turnIndex + 1,
              now: e.at
            });
            s.kwState = this.db.keywordState(l.who.scope);
          }
        }
        const sample = settle(s, text, e.at);
        if (sample && l.who && this.db && l.registered && this.db.commit(l.who.scope, e.id, l.registered, sample)) {
          s.recent = [...s.recent, { at: e.at, ids: Object.keys(sample.pos) }].slice(-6);
          l.registered = void 0;
          this.load(l);
        }
        this.abandon(l);
        s.lastUser = text.slice(0, 12e3);
        return;
      }
      this.abandon(l);
      this.load(l);
      s.answer(e);
      if (!s.round || s.round.frame?.protect) return;
      s.view();
      if (l.who && !s.temp && s.config.learning.enabled && this.db?.predict(l.who.scope, s))
        l.registered = s.round.id;
    } catch {
      this.fail(l);
      if (e.type === "answer" && !s.round) s.answer(e);
    }
  }
  touch(s) {
    s.version++;
    if (s.round) s.round.rev++;
  }
  reply(x) {
    const l = this.lives.get(x.session);
    if (!l?.who || !this.db) return;
    const s = l.s;
    if (x.token && s.round?.job === x.token && s.round.frame) {
      const r = s.round;
      const latency = r.jobAt ? Math.max(0, this.clock() - r.jobAt) : 0;
      r.job = "";
      r.jobAt = 0;
      try {
        if (x.tokens) this.db.run("UPDATE usage2 SET tokens=? WHERE job=?", x.tokens, x.token);
        if (x.error) {
          if (/^(当前会话未选定可用模型|当前会话模型提供商不可用|宿主没有可用的模型服务)/.test(x.error))
            this.db.release(x.token);
          this.db.recordMetric(l.who.scope, this.clock(), "generate_error", x.error.slice(0, 32), latency);
          r.status = x.error;
        } else {
          let data;
          try {
            data = decode(r.frame, x.out ?? "", r.requestedCount || 5);
          } catch (err) {
            const reason = err.message || "decode_error";
            this.db.recordMetric(l.who.scope, this.clock(), "decode_drop", reason, latency, x.tokens ?? 0);
            r.status = "\u672A\u6536\u5230\u5408\u9002\u5EFA\u8BAE\uFF0C\u4FDD\u7559\u672C\u5730\u7ED3\u679C";
            s.budget = this.db.budget(this.clock());
            s.diagnostics = this.db.diagnostics(l.who.scope, this.clock());
            this.touch(s);
            return;
          }
          const modelLabel = x.modelLabel || "\u5F53\u524D\u6A21\u578B";
          this.db.recordMetric(
            l.who.scope,
            this.clock(),
            "generate_ok",
            modelLabel,
            latency,
            x.tokens ?? 0
          );
          if (x.late && !data.skip) {
            r.late = data.items;
            r.lateKeywords = data.keywords ?? {};
            r.modelLabel = modelLabel;
            r.status = "";
            s.budget = this.db.budget(this.clock());
            s.diagnostics = this.db.diagnostics(l.who.scope, this.clock());
            this.touch(s);
            return;
          }
          r.generated = data.items;
          r.modelKeywords = data.keywords ?? {};
          r.modelLabel = modelLabel;
          r.suppressed = data.skip;
          r.quiet = data.skip;
          r.edit.rejected = r.edit.rejected.filter((x2) => !/^g\d+$/.test(x2));
          r.status = data.skip ? "\u672C\u8F6E\u65E0\u9700\u8DDF\u8FDB" : modelLabel;
        }
        s.budget = this.db.budget(this.clock());
        s.diagnostics = this.db.diagnostics(l.who.scope, this.clock());
      } catch {
        r.status = "\u672A\u6536\u5230\u5408\u9002\u5EFA\u8BAE\uFF0C\u4FDD\u7559\u672C\u5730\u7ED3\u679C";
      }
      this.touch(s);
      return;
    }
    if (!x.token || x.token !== s.importing || s.temp || !s.config.learning.enabled) return;
    try {
      if (x.rows) {
        s.readCount++;
        const c = new Context(), scope = l.who.scope, cutoff = this.clock() - s.config.learning.retentionDays * 864e5;
        let frame;
        this.db.transaction(() => {
          for (const row of x.rows) {
            const next = c.advance(row.turn, void 0, void 0, row.at);
            if (row.at >= cutoff) {
              const h = observe(frame ?? next, row.turn.user, "", frame ? s.config.learning.memory : "basic");
              if (h && !frame) {
                h.intent = "";
                h.stage = "opening";
                h.outcome = "unknown";
                h.tags = [];
              }
              if (h) this.db.remember(scope, row.id, row.at, h);
            }
            frame = next;
          }
        });
      }
      if (x.done || x.error) {
        s.importing = "";
        this.load(l);
        s.importNote = x.error || "\u5BFC\u5165\u5B8C\u6210 \xB7 \u8BFB\u53D6 " + s.readCount + " \u4E2A\u4F1A\u8BDD \xB7 \u6700\u8FD1\u53EF\u7528 " + s.habits.length + " \u6761";
        this.touch(s);
      }
    } catch {
      s.importing = "";
      s.importNote = "\u5BFC\u5165\u4E2D\u6B62\uFF0C\u8BF7\u68C0\u67E5\u5B66\u4E60\u5E93\u6216\u7CFB\u7EDF\u5BC6\u94A5";
      this.touch(s);
    }
  }
  restart(l) {
    const s = l.s;
    if (s.importing) this.send({ kind: "cancel", session: s.session, token: s.importing });
    this.cancel(s);
    s.reset();
    s.personal = {};
    s.projectPatch = {};
    s.history = 0;
    s.rank = () => cold;
    l.who = void 0;
    l.registered = void 0;
    if (!s.temp) this.load(l);
  }
  api(a, project, restored) {
    const l = this.init(a.session, project), s = l.s;
    if (a.op === "state")
      return a.scope === s.token && a.prediction === (s.round?.id ?? "") && a.revision === (s.round?.rev ?? s.version) ? {} : s.view();
    if (a.op === "cancel" && a.scope === s.token && a.prediction === s.round?.id) {
      this.cancel(s);
      return s.view();
    }
    s.check(a);
    if (a.op === "restoreTurn") {
      if (s.round || s.temp || !restored?.length || !limits(s.config.display).on)
        throw Error("\u6CA1\u6709\u53EF\u6062\u590D\u7684\u5DF2\u5B8C\u6210\u56DE\u7B54");
      s.memory = new Context();
      for (const x of restored.slice(0, -1)) s.memory.advance(x.turn, void 0, void 0, x.at);
      const last = restored.at(-1);
      s.lastUser = last.turn.user;
      s.answer({
        type: "answer",
        id: last.id,
        session: s.session,
        project,
        at: last.at,
        text: last.turn.answer,
        tools: last.turn.tools
      });
      if (s.round) {
        const r = s.round;
        r.restored = true;
        r.status = r.frame?.protect ? "\u672C\u8F6E\u4E0D\u9884\u6D4B" : "\u672C\u8F6E\u5DF2\u6062\u590D";
      }
      return s.view();
    }
    if (a.op === "reveal" && s.round?.late.length) {
      s.round.suppressed = false;
      s.round.generated = s.round.late;
      s.round.modelKeywords = s.round.lateKeywords;
      s.round.late = [];
      s.round.lateKeywords = {};
      s.round.status = s.round.modelLabel || "\u5F53\u524D\u6A21\u578B";
      this.touch(s);
      return s.view();
    }
    if (a.op === "generate") {
      const r = s.round;
      const manual = a.id === "manual";
      if (!r?.active || !r.frame || r.frame.offline || !l.who || s.temp || !this.db || r.job || !limits(s.config.display).n || !manual && !s.canAuto())
        throw Error("\u5F53\u524D\u8F6E\u6B21\u4E0D\u5141\u8BB8\u65C1\u8DEF\u751F\u6210");
      const text = manual && typeof a.value === "string" ? a.value.slice(0, 500) : "";
      const configuredN = limits(s.config.display).n;
      const targetCount = Number.isFinite(configuredN) ? Math.min(configuredN, 10) : 5;
      r.requestedCount = targetCount;
      const avoidTexts = manual && !text && r.generated.length ? r.generated.map((x) => x.text) : [];
      const info = prompt(
        r.frame,
        preferences(s.habits, r.frame, s.rejectedIntents),
        text,
        targetCount,
        avoidTexts
      );
      r.job = this.db.reserve(
        this.clock(),
        s.config.prediction.daily,
        manual ? crypto.randomUUID() : s.session + ":" + r.turn,
        !manual
      );
      r.jobAt = this.clock();
      r.attempted = true;
      r.status = "\u751F\u6210\u4E2D\u2026";
      s.budget = this.db.budget(this.clock());
      for (const item of this.lives.values())
        if (item.s !== s && !item.s.temp) {
          item.s.budget = s.budget;
          this.touch(item.s);
        }
      this.send({ kind: "generate", token: r.job, session: s.session, summary: info, manual });
      this.touch(s);
      return s.view();
    }
    if (a.op !== "impression") {
      this.cancel(s);
      if (s.round) s.round.late = [];
    }
    if (a.op === "validate") {
      if (!s.round?.active || !limits(s.config.display).on) throw Error("\u5F53\u524D\u9884\u6D4B\u5DF2\u5931\u6548");
      return {};
    }
    if (a.op === "temporary" || a.op === "profile") {
      if (a.op === "temporary" && s.temp && (this.remote || !s.project)) throw Error("\u8BF7\u5728\u672C\u673A\u5DE5\u4F5C\u533A\u5F00\u542F\u5B66\u4E60");
      if (a.op === "profile" && !/^[\p{L}\p{N}_ -]{1,24}$/u.test(a.id ?? ""))
        throw Error("\u6863\u6848\u540D\u9650 1 \u81F3 24 \u4E2A\u5B57\u6BCD\u3001\u6C49\u5B57\u6216\u6570\u5B57");
      if (a.op === "temporary") {
        s.temp = !s.temp;
        if (s.temp) s.error = "";
      } else s.profile = a.id;
      this.restart(l);
      return s.view();
    }
    if (a.op === "archive") {
      if (!l.who || s.temp || !s.config.learning.enabled || !this.db || s.importing || ![10, 30, 50].includes(Number(a.id)) || a.value !== true)
        throw Error("\u8BF7\u5148\u5F00\u542F\u672C\u5730\u5B66\u4E60\u5E76\u786E\u8BA4\u8303\u56F4");
      s.readCount = 0;
      s.importing = crypto.randomUUID();
      s.importNote = "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u9879\u76EE\u7684\u4E3B\u4F1A\u8BDD\u2026";
      this.send({ kind: "archive", limit: Number(a.id), session: s.session, token: s.importing });
      this.touch(s);
      return s.view();
    }
    if (a.op === "setting") {
      if (a.id === "learning.memory" && ["style", "deep"].includes(String(a.value))) {
        if (!this.db || s.temp) throw Error("\u8BF7\u5148\u9000\u51FA\u4E34\u65F6\u6A21\u5F0F");
        this.db.vault.open();
      }
      if (s.importing && a.id?.startsWith("learning.")) {
        this.send({ kind: "cancel", token: s.importing, session: s.session });
        s.importing = "";
        s.importNote = "\u5DF2\u505C\u6B62\u5BFC\u5165";
      }
      const before = s.config.learning.enabled;
      const patch = s.setting(a);
      if (!s.temp && l.who)
        try {
          if (a.level === "profile" || a.level === "project") {
            const owner = a.level === "profile" ? l.who.profile : l.who.scope;
            this.db.save(owner, patch);
            if (a.id === "learning.retentionDays") this.db.clean(this.clock());
            for (const item of this.lives.values())
              if (item !== l && item.who && (a.level === "profile" ? item.who.profile : item.who.scope) === owner) {
                this.load(item);
                item.s.version++;
                this.cancel(item.s);
                if (item.s.round) {
                  item.s.round.rev++;
                  item.s.round.active = limits(item.s.config.display).on;
                }
                if (!item.s.config.learning.enabled || !limits(item.s.config.display).on)
                  item.registered = void 0;
              }
          }
          if (!s.config.learning.enabled || !before || !limits(s.config.display).on && a.id === "display.mode")
            l.registered = void 0;
          this.load(l);
        } catch {
          this.fail(l);
        }
      return s.view();
    }
    if (["clear", "export", "evaluate"].includes(a.op)) {
      if (s.temp || !l.who || !this.db) throw Error("\u4E34\u65F6\u6A21\u5F0F\u4E0D\u8BFB\u53D6\u5B66\u4E60\u5E93");
      const who = l.who;
      if (a.op === "clear") {
        this.db.clear(who, a.id);
        for (const item of this.lives.values())
          if (item.who?.profile === who.profile) {
            if (a.id === "profile" || item.who.scope === who.scope) this.restart(item);
            else if (item.s.config.learning.crossProject) {
              this.load(item);
              item.s.version++;
              if (item.s.round) item.s.round.rev++;
            }
          }
        return s.view();
      }
      const m = this.db.model(who.scope);
      if (a.op === "export")
        return {
          ...s.view(),
          download: {
            schemaVersion: 1,
            count: m.total,
            stats: [...m.counts].filter(([k]) => k.startsWith("project|")),
            weights: [...m.vectors]
          }
        };
      return { ...s.view(), analysis: summary(this.db.samples(who.scope)) };
    }
    if (["kwPin", "kwBlock", "kwUnblock"].includes(a.op)) {
      if (s.temp || !l.who || !this.db || !a.id) throw Error("\u4E34\u65F6\u6A21\u5F0F\u4E0D\u652F\u6301\u4FDD\u5B58\u5173\u952E\u8BCD\u504F\u597D");
      const atom = s.round?.atomMap.get(a.id);
      const existing = s.kwState.stats.find((x) => x.id === a.id);
      if (a.op === "kwUnblock") this.db.unblockKeyword(l.who.scope, a.id);
      else if (atom && !atom.isMacro) {
        if (a.op === "kwPin") this.db.pinKeyword(l.who.scope, atom, this.clock());
        else this.db.blockKeyword(l.who.scope, atom, this.clock());
      } else if (existing) {
        if (a.op === "kwPin") this.db.pinKeyword(l.who.scope, existing, this.clock());
        else this.db.blockKeyword(l.who.scope, existing, this.clock());
      } else throw Error("\u5173\u952E\u8BCD\u5DF2\u53D8\u5316");
      s.kwState = this.db.keywordState(l.who.scope);
      if (a.op === "kwBlock" && s.round) s.round.selectedKw = s.round.selectedKw.filter((x) => x !== a.id);
      this.touch(s);
      return s.view();
    }
    if (!s.round?.active) throw Error("\u5F53\u524D\u9884\u6D4B\u5DF2\u5173\u95ED");
    const v = s.view(), order = v.config.display.order;
    const visible = [
      ...v.keys.slice().sort((a2, b) => order.indexOf(dim(a2.id)) - order.indexOf(dim(b.id))).map((v2, i) => ({ ...v2, position: i + 1 })),
      ...v.full.map((v2, i) => ({ ...v2, position: i + 1 }))
    ];
    const items = visible.filter(
      (x) => a.op === "impression" ? Array.isArray(a.value) && a.value.includes(x.id) && !s.round.seen.has(a.revision + ":" + x.id) : a.id === x.id
    );
    if (a.op === "select" && !items.length) {
      const x = s.round.snapshots.get(a.revision)?.get(a.id);
      if (x)
        items.push({
          id: a.id,
          ids: x.ids,
          x: x.x,
          position: 0,
          score: 0,
          before: 0,
          why: "\u8BCD\u5178\u9009\u62E9",
          from: ["\u8BCD\u5178"]
        });
    }
    s.interact(a);
    if (!s.temp && s.config.learning.enabled && l.who && l.registered && (a.op !== "impression" || items.length))
      try {
        this.db.observe(l.who.scope, s, a, items, this.clock());
      } catch {
        this.fail(l);
      }
    if (!s.temp && l.who && this.db) {
      if (a.op === "apply" && typeof a.value === "string") {
        const direct = !!s.round?.edit.draft?.id?.startsWith("g") && s.round.edit.draft.text === a.value;
        this.db.recordMetric(
          l.who.scope,
          this.clock(),
          direct ? "apply_direct" : "apply_edited",
          s.round?.edit.draft?.id?.startsWith("g") ? "gen" : "local"
        );
        s.diagnostics = this.db.diagnostics(l.who.scope, this.clock());
      } else if (a.op === "reject" && a.id?.startsWith("g")) {
        const intent = items[0]?.ids[0] ?? "";
        this.db.recordMetric(l.who.scope, this.clock(), "reject_generated", intent);
        s.rejectedIntents = this.db.recentRejectedIntents(l.who.scope);
        s.diagnostics = this.db.diagnostics(l.who.scope, this.clock());
      }
    }
    return a.op === "impression" || a.op === "apply" ? {} : s.view();
  }
  ensureTurn(session, project, userText, assistantText, tools = [], entities = [], at = this.clock(), turnId) {
    const l = this.init(session, project);
    const id = turnId || "turn:" + session + ":" + at;
    if (userText && userText.trim() && l.s.lastUser !== userText.slice(0, 12e3)) {
      this.host({
        type: "user",
        session,
        project,
        id: "u:" + id,
        at,
        text: userText
      });
    }
    if (assistantText && assistantText.trim()) {
      this.host({
        type: "answer",
        session,
        project,
        id: "a:" + id,
        at,
        text: assistantText,
        tools,
        entities
      });
    }
    return l.s.view();
  }
  injectModelPrediction(session, project, payload) {
    const l = this.init(session, project);
    const s = l.s;
    if (!s.round?.frame) {
      if (s.lastUser) {
        this.host({
          type: "answer",
          session,
          project,
          id: "ctx:" + crypto.randomUUID(),
          at: this.clock(),
          text: s.memory.turns.at(-1)?.answer || s.lastUser
        });
      } else {
        throw Error("\u5F53\u524D\u4F1A\u8BDD\u5C1A\u65E0\u5DF2\u5B8C\u6210\u8F6E\u6B21\uFF0C\u65E0\u6CD5\u5199\u5165\u9884\u6D4B\u7ED3\u679C");
      }
    }
    const r = s.round;
    const kwObj = {};
    if (Array.isArray(payload.keywords)) {
      for (const k of payload.keywords) {
        if (!k || !k.text || !["target", "action", "constraint", "lens"].includes(k.dim)) continue;
        const list = kwObj[k.dim] ??= [];
        if (!list.includes(k.text.trim())) list.push(k.text.trim());
      }
    } else if (payload.keywords && typeof payload.keywords === "object") {
      for (const d of ["target", "action", "constraint", "lens"]) {
        const arr = payload.keywords[d];
        if (Array.isArray(arr) && arr.length) kwObj[d] = arr;
      }
    }
    const items = (payload.items ?? []).filter((x) => x && typeof x.text === "string" && x.text.trim()).map((x) => ({
      title: x.title || x.why || "",
      intent: x.intent || "",
      text: x.text.trim(),
      keys: Array.isArray(x.keys) ? x.keys : Array.isArray(x.keywords) ? x.keywords : []
    }));
    const requested = Math.max(items.length || 0, Math.min(limits(s.config.display).n || 5, 10));
    const raw = JSON.stringify({ items, keywords: kwObj });
    const decoded = decode(r.frame, raw, requested);
    if (decoded.items.length) {
      r.generated = decoded.items;
      r.suppressed = decoded.skip;
      r.quiet = decoded.skip;
      r.edit.rejected = r.edit.rejected.filter((x) => !/^g\d+$/.test(x));
    }
    if (Object.keys(decoded.keywords).length) {
      r.modelKeywords = decoded.keywords;
    }
    const modelLabel = (payload.modelLabel || "\u5F53\u524D\u4F1A\u8BDD\u6A21\u578B").slice(0, 48);
    r.modelLabel = modelLabel;
    r.status = decoded.skip ? "\u672C\u8F6E\u65E0\u9700\u8DDF\u8FDB" : modelLabel;
    if (l.who && !s.temp && this.db) {
      this.db.recordMetric(l.who.scope, this.clock(), "generate_ok", modelLabel, 0, 0);
      s.diagnostics = this.db.diagnostics(l.who.scope, this.clock());
    }
    this.touch(s);
    return s.view();
  }
  sweep() {
    const t = this.clock();
    try {
      this.db?.clean(t);
    } catch {
      for (const l of this.lives.values()) if (!l.s.temp) this.fail(l);
    }
    for (const [k, l] of this.lives) {
      if (t - l.expiry > 864e5) this.lives.delete(k);
      else if (!l.s.temp) this.load(l);
    }
  }
  close() {
    this.lives.clear();
    this.db?.close();
  }
};

// packages/adapter-antigravity/transcript.ts
import { existsSync, openSync, readSync, closeSync, statSync } from "node:fs";
var MAX_TAIL_BYTES = 2 * 1024 * 1024;
function readTailLines(path) {
  const st = statSync(path);
  const size = st.size;
  const offset = Math.max(0, size - MAX_TAIL_BYTES);
  const length = size - offset;
  if (length <= 0) return [];
  const fd = openSync(path, "r");
  try {
    const buf = Buffer.alloc(length);
    readSync(fd, buf, 0, length, offset);
    const text = buf.toString("utf8");
    const lines = text.split(/\r?\n/);
    if (offset > 0) lines.shift();
    return lines.filter(Boolean);
  } finally {
    closeSync(fd);
  }
}
function readLatestTurn(transcriptPath) {
  if (!transcriptPath || !existsSync(transcriptPath)) return void 0;
  let lines;
  try {
    lines = readTailLines(transcriptPath);
  } catch {
    return void 0;
  }
  let user = "";
  let answer = "";
  let turnId = "";
  let at = Date.now();
  let seenAnswer = false;
  for (let i = lines.length - 1; i >= 0; i--) {
    let row;
    try {
      row = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    const content = typeof row.content === "string" ? row.content.trim() : "";
    if (!seenAnswer && row.source === "MODEL" && row.type === "PLANNER_RESPONSE" && content) {
      answer = content;
      turnId = String(row.step_index ?? i);
      if (row.created_at) {
        const parsed = Date.parse(String(row.created_at));
        if (Number.isFinite(parsed)) at = parsed;
      }
      seenAnswer = true;
      continue;
    }
    if (seenAnswer && row.source === "USER_EXPLICIT" && row.type === "USER_INPUT" && content) {
      user = content;
      break;
    }
    if (!seenAnswer && row.source === "USER_EXPLICIT" && row.type === "USER_INPUT" && content && !user) {
      user = content;
    }
  }
  if (!answer) return void 0;
  return { user, answer, turnId: turnId || "last", at };
}

// packages/adapter-antigravity/mcp-server.ts
var APP_URI = "ui://flow/app.html";
var HERE = dirname2(fileURLToPath(import.meta.url));
var APP_HTML_PATH = join(HERE, "app.html");
var DATA_DIR = process.env.FLOW_DATA || process.env.PLUGIN_DATA || join(process.env.LOCALAPPDATA || join(homedir(), ".local", "share"), "Antigravity-Flow");
var DB_PATH = join(DATA_DIR, "flow.sqlite");
var runtime = new Runtime(DB_PATH, false, Date.now, (job) => {
  if (job.kind === "generate") {
    runtime.reply({
      session: job.session,
      token: job.token,
      error: "\u5F53\u524D\u5BBF\u4E3B\u8BF7\u8BA9\u5BF9\u8BDD\u6A21\u578B\u8C03\u7528 flow_predict \u5237\u65B0\u8BED\u4E49\u5EFA\u8BAE\uFF08\u672C\u5730 4D \u8BCD\u5E93\u5DF2\u5C31\u7EEA\uFF09"
    });
  }
});
var lastInboxSeq = 0;
var pendingTools = /* @__PURE__ */ new Map();
function ensureDb() {
  if (!runtime.db && !runtime.problem) {
    try {
      runtime.db = new Store(DB_PATH);
    } catch {
      runtime.problem = true;
    }
  }
  return runtime.db;
}
function drainHookInbox() {
  const db = ensureDb();
  if (!db) return;
  try {
    const rows = db.drainInbox(lastInboxSeq, 200);
    for (const row of rows) {
      lastInboxSeq = Math.max(lastInboxSeq, row.seq);
      if (row.type === "user" && row.payload?.text) {
        runtime.host({
          type: "user",
          session: row.session,
          project: row.project,
          id: String(row.payload.id || "u:" + row.seq),
          at: row.createdAt,
          text: String(row.payload.text)
        });
      } else if (row.type === "tool") {
        const cur = pendingTools.get(row.session) ?? { tools: [], entities: [] };
        if (Array.isArray(row.payload?.tools)) cur.tools.push(...row.payload.tools);
        if (Array.isArray(row.payload?.entities)) cur.entities.push(...row.payload.entities);
        cur.tools = cur.tools.slice(-12);
        cur.entities = cur.entities.slice(-24);
        pendingTools.set(row.session, cur);
      } else if (row.type === "answer" && row.payload?.answer) {
        const extra = pendingTools.get(row.session) ?? { tools: [], entities: [] };
        pendingTools.delete(row.session);
        runtime.ensureTurn(
          row.session,
          row.project,
          String(row.payload.user || ""),
          String(row.payload.answer),
          extra.tools,
          extra.entities,
          row.createdAt,
          String(row.payload.id || "a:" + row.seq)
        );
      }
    }
    if (rows.length) db.pruneInbox(lastInboxSeq);
  } catch (err) {
    process.stderr.write("[flow-antigravity] drain error: " + String(err) + "\n");
  }
}
function resolveSession(requested, cwd) {
  const db = ensureDb();
  const req = requested && requested !== "default" ? requested : "";
  if (req) {
    const info = db?.getHostSession(req);
    if (info) return { session: req, project: cwd || info.project, transcriptPath: info.transcriptPath };
    return { session: req, project: cwd || process.cwd(), transcriptPath: "" };
  }
  const latest = db?.latestHostSession();
  if (latest) return { session: latest.session, project: cwd || latest.project, transcriptPath: latest.transcriptPath };
  return { session: "default", project: cwd || process.cwd(), transcriptPath: "" };
}
function summarizeSnap(snap, session) {
  const dims2 = { target: [], action: [], constraint: [], lens: [] };
  for (const a of snap.atoms ?? []) {
    if (dims2[a.dimension]) dims2[a.dimension].push(a.text);
  }
  return {
    session,
    totalSuggestions: snap.full?.length ?? 0,
    keywordCount: snap.atoms?.length ?? 0,
    suggestions: (snap.full ?? []).map((x) => ({ id: x.id, text: x.text, why: x.why })),
    keywords: dims2,
    modelLabel: snap.modelLabel || "\u672C\u5730\u5EFA\u8BAE"
  };
}
function toolOk(structured, text) {
  return {
    content: [{ type: "text", text: text ?? JSON.stringify(structured) }],
    structuredContent: structured
  };
}
function toolErr(message) {
  return {
    content: [{ type: "text", text: message }],
    structuredContent: { error: message },
    isError: true
  };
}
var TOOLS = [
  {
    name: "open_flow",
    title: "Flow",
    description: "Open or refresh the Flow 2.2.0 follow-up suggestion & 4D Lego keyword panel in the Antigravity side pane. Optionally pass conversation_id, cwd, user_text, assistant_text, suggestions, keywords, and model_label to push suggestions generated by the active model.",
    inputSchema: {
      type: "object",
      properties: {
        conversation_id: { type: "string" },
        cwd: { type: "string" },
        user_text: { type: "string" },
        assistant_text: { type: "string" },
        model_label: { type: "string" },
        suggestions: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              intent: { type: "string" },
              text: { type: "string" },
              keys: { type: "array", items: { type: "string" } }
            },
            required: ["text"]
          }
        },
        keywords: {
          type: "object",
          properties: {
            target: { type: "array", items: { type: "string" } },
            action: { type: "array", items: { type: "string" } },
            constraint: { type: "array", items: { type: "string" } },
            lens: { type: "array", items: { type: "string" } }
          }
        }
      }
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "aux_pane", title: "Flow", hideFloatingComposer: true },
          { type: "global", title: "Flow" }
        ]
      }
    }
  },
  {
    name: "flow_predict",
    title: "Flow Predict",
    description: "Read the current Flow suggestions and 16 4D Lego keywords, or inject model-generated follow-up suggestions and keywords using the current Antigravity model.",
    inputSchema: {
      type: "object",
      properties: {
        conversation_id: { type: "string" },
        cwd: { type: "string" },
        user_text: { type: "string" },
        assistant_text: { type: "string" },
        model_label: { type: "string" },
        suggestions: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              intent: { type: "string" },
              text: { type: "string" },
              keys: { type: "array", items: { type: "string" } }
            },
            required: ["text"]
          }
        },
        keywords: {
          type: "object",
          properties: {
            target: { type: "array", items: { type: "string" } },
            action: { type: "array", items: { type: "string" } },
            constraint: { type: "array", items: { type: "string" } },
            lens: { type: "array", items: { type: "string" } }
          }
        }
      }
    }
  },
  {
    name: "flow_state",
    title: "Flow State",
    description: "Internal app-only RPC to fetch the latest Flow UI snapshot.",
    inputSchema: {
      type: "object",
      properties: {
        session: { type: "string" },
        scope: { type: "string" },
        prediction: { type: "string" },
        revision: { type: "number" }
      }
    },
    _meta: { ui: { visibility: ["app"] } }
  },
  {
    name: "flow_action",
    title: "Flow Action",
    description: "Internal app-only RPC to execute a Flow UI action.",
    inputSchema: {
      type: "object",
      properties: {
        action: { type: "object" }
      },
      required: ["action"]
    },
    _meta: { ui: { visibility: ["app"] } }
  }
];
function applyTurnAndOptionalPush(args) {
  drainHookInbox();
  const resolved = resolveSession(args.conversation_id, args.cwd);
  ensureDb()?.upsertHostSession(resolved.session, resolved.project, resolved.transcriptPath, Date.now());
  if (args.assistant_text) {
    const extra = pendingTools.get(resolved.session) ?? { tools: [], entities: [] };
    pendingTools.delete(resolved.session);
    runtime.ensureTurn(
      resolved.session,
      resolved.project,
      String(args.user_text || ""),
      String(args.assistant_text),
      extra.tools,
      extra.entities,
      Date.now()
    );
  } else if (resolved.transcriptPath) {
    const l2 = runtime.init(resolved.session, resolved.project);
    if (!l2.s.round) {
      const turn = readLatestTurn(resolved.transcriptPath);
      if (turn?.answer) {
        runtime.ensureTurn(
          resolved.session,
          resolved.project,
          turn.user,
          turn.answer,
          [],
          [],
          turn.at,
          "t:" + turn.turnId
        );
      }
    }
  }
  const hasPush = Array.isArray(args.suggestions) && args.suggestions.length > 0 || args.keywords && typeof args.keywords === "object" && Object.keys(args.keywords).length > 0;
  if (hasPush) {
    const payload = {
      items: args.suggestions,
      keywords: args.keywords,
      modelLabel: typeof args.model_label === "string" ? args.model_label : "Antigravity \u6A21\u578B"
    };
    const snap = runtime.injectModelPrediction(resolved.session, resolved.project, payload);
    return { snap, resolved };
  }
  const l = runtime.init(resolved.session, resolved.project);
  return { snap: l.s.view(), resolved };
}
function handleToolCall(name, args = {}) {
  try {
    if (name === "open_flow" || name === "flow_predict") {
      const { snap, resolved } = applyTurnAndOptionalPush(args);
      const summary2 = summarizeSnap(snap, resolved.session);
      const msg = summary2.totalSuggestions > 0 ? `Flow \u5C31\u7EEA\uFF1A${summary2.totalSuggestions} \u6761\u5EFA\u8BAE\uFF0C${summary2.keywordCount} \u4E2A 4D \u4E50\u9AD8\u5173\u952E\u8BCD\uFF08${summary2.modelLabel}\uFF09\u3002` : "Flow \u5DF2\u6253\u5F00\uFF0C\u7B49\u5F85\u4E0B\u4E00\u8F6E\u56DE\u7B54\u5B8C\u6210\u3002";
      return toolOk({ ...snap, activeSessionId: resolved.session, summary: summary2 }, msg);
    }
    if (name === "flow_state") {
      drainHookInbox();
      const resolved = resolveSession(args.session);
      const l = runtime.init(resolved.session, resolved.project);
      if (!l.s.round && resolved.transcriptPath) {
        const turn = readLatestTurn(resolved.transcriptPath);
        if (turn?.answer) {
          runtime.ensureTurn(
            resolved.session,
            resolved.project,
            turn.user,
            turn.answer,
            [],
            [],
            turn.at,
            "state:" + turn.turnId
          );
        }
      }
      const res = runtime.api(
        {
          session: resolved.session,
          event: "state",
          scope: String(args.scope || ""),
          prediction: String(args.prediction || ""),
          revision: Number(args.revision ?? -1),
          op: "state"
        },
        resolved.project
      );
      return toolOk({ ...res, activeSessionId: resolved.session });
    }
    if (name === "flow_action") {
      drainHookInbox();
      const action = args.action ?? {};
      const resolved = resolveSession(action.session);
      let restored;
      if (action.op === "restoreTurn" && resolved.transcriptPath) {
        const turn = readLatestTurn(resolved.transcriptPath);
        if (turn?.answer) {
          restored = [
            {
              id: "restore:" + turn.turnId,
              at: turn.at,
              turn: { user: turn.user, answer: turn.answer, tools: [] }
            }
          ];
        }
      }
      const res = runtime.api(
        {
          session: resolved.session,
          event: String(action.event || crypto.randomUUID()),
          scope: String(action.scope || ""),
          prediction: String(action.prediction || ""),
          revision: Number(action.revision ?? 0),
          op: String(action.op || "state"),
          id: action.id,
          value: action.value,
          level: action.level,
          unlock: action.unlock
        },
        resolved.project,
        restored
      );
      return toolOk({ ...res, activeSessionId: resolved.session });
    }
    return toolErr("Unknown tool: " + name);
  } catch (err) {
    return toolErr(err.message || String(err));
  }
}
function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}
function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  const { id, method, params } = msg;
  if (id === void 0) return;
  try {
    if (method === "initialize") {
      const protocolVersion = typeof params?.protocolVersion === "string" && params.protocolVersion.trim() ? params.protocolVersion.trim() : "2024-11-05";
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion,
          capabilities: { tools: {}, resources: {} },
          serverInfo: { name: "flow-antigravity", version: "2.2.0" }
        }
      });
      return;
    }
    if (method === "ping") {
      send({ jsonrpc: "2.0", id, result: {} });
      return;
    }
    if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }
    if (method === "tools/call") {
      const res = handleToolCall(String(params?.name || ""), params?.arguments ?? {});
      send({ jsonrpc: "2.0", id, result: res });
      return;
    }
    if (method === "resources/list") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          resources: [
            {
              uri: APP_URI,
              name: "Flow UI",
              mimeType: "text/html;profile=mcp-app",
              _meta: { ui: { prefersBorder: false } }
            }
          ]
        }
      });
      return;
    }
    if (method === "resources/read") {
      if (params?.uri !== APP_URI) {
        send({ jsonrpc: "2.0", id, error: { code: -32002, message: "Resource not found: " + params?.uri } });
        return;
      }
      const html = existsSync2(APP_HTML_PATH) ? readFileSync(APP_HTML_PATH, "utf8") : "<!doctype html><html><body>Missing dist/app.html</body></html>";
      send({
        jsonrpc: "2.0",
        id,
        result: {
          contents: [
            {
              uri: APP_URI,
              mimeType: "text/html;profile=mcp-app",
              text: html,
              _meta: { ui: { prefersBorder: false } }
            }
          ]
        }
      });
      return;
    }
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found: " + method } });
  } catch (err) {
    send({ jsonrpc: "2.0", id, error: { code: -32603, message: String(err) } });
  }
}
var rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    handleMessage(JSON.parse(trimmed));
  } catch (err) {
    process.stderr.write("[flow-antigravity] invalid json: " + String(err) + "\n");
  }
});
rl.on("close", () => {
  try {
    runtime.close();
  } catch {
  }
});
