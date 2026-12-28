import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);

// packages/adapter-antigravity/hook.ts
import { homedir } from "node:os";
import { join } from "node:path";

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

// packages/storage/db.ts
import { DatabaseSync } from "node:sqlite";
import { randomUUID, createHmac } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, normalize } from "node:path";

// packages/storage/001.sql
var __default = "PRAGMA foreign_keys = ON;\nCREATE TABLE scopes (\n  scope TEXT PRIMARY KEY, profile TEXT NOT NULL, project TEXT NOT NULL,\n  UNIQUE(profile, project)\n);\nCREATE TABLE settings (\n  owner TEXT PRIMARY KEY, config_json TEXT NOT NULL, rev INTEGER NOT NULL\n);\nCREATE TABLE predictions (\n  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,\n  id TEXT NOT NULL, session TEXT NOT NULL, source_turn TEXT NOT NULL,\n  ts INTEGER NOT NULL, scenario_json TEXT NOT NULL, version TEXT NOT NULL,\n  state TEXT NOT NULL, PRIMARY KEY(scope,id), UNIQUE(scope,session,source_turn)\n);\nCREATE TABLE candidates (\n  scope TEXT NOT NULL, prediction TEXT NOT NULL, revision INTEGER NOT NULL,\n  cid TEXT NOT NULL, slots_json TEXT NOT NULL, features_json TEXT NOT NULL,\n  rank INTEGER NOT NULL, score REAL NOT NULL, shown_at INTEGER,\n  PRIMARY KEY(scope,prediction,revision,cid),\n  FOREIGN KEY(scope,prediction) REFERENCES predictions(scope,id) ON DELETE CASCADE\n);\nCREATE TABLE feedback (\n  scope TEXT NOT NULL, event TEXT NOT NULL, prediction TEXT NOT NULL,\n  revision INTEGER NOT NULL, ts INTEGER NOT NULL, kind TEXT NOT NULL,\n  payload_json TEXT NOT NULL, PRIMARY KEY(scope,event),\n  FOREIGN KEY(scope,prediction) REFERENCES predictions(scope,id) ON DELETE CASCADE\n);\nCREATE TABLE settlements (\n  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,\n  message TEXT NOT NULL, prediction TEXT, ts INTEGER NOT NULL,\n  labels_json TEXT NOT NULL, PRIMARY KEY(scope,message), UNIQUE(scope,prediction),\n  FOREIGN KEY(scope,prediction) REFERENCES predictions(scope,id) ON DELETE CASCADE\n);\nCREATE TABLE stats (\n  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,\n  bucket TEXT NOT NULL, slot TEXT NOT NULL, value_id TEXT NOT NULL,\n  pos REAL NOT NULL, neg REAL NOT NULL, updated INTEGER NOT NULL,\n  PRIMARY KEY(scope,bucket,slot,value_id)\n);\nCREATE TABLE weights (\n  scope TEXT NOT NULL REFERENCES scopes ON DELETE CASCADE,\n  dimension TEXT NOT NULL, version TEXT NOT NULL, vector_json TEXT NOT NULL,\n  updated INTEGER NOT NULL, PRIMARY KEY(scope,dimension,version)\n);\nCREATE INDEX prediction_history ON predictions(scope,session,ts);\nCREATE INDEX training_history ON settlements(scope,ts);\nPRAGMA user_version = 1;";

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

// packages/core/engine.ts
var words = Object.fromEntries(
  dictionary_default.words.map((w) => [w.id, w])
);
var W = [0.22, 0.12, 0.1, 0.22, 0.1, 0.09, 0.03, 0.12];
var uniq = (a) => [...new Set(a)];
var dim = (id) => words[id]?.dim ?? (id.startsWith("ctx.") ? id.split(".")[1] : "custom");
var label = (id) => words[id]?.label ?? id;
function dot(a, b) {
  return a.reduce((s, n, i) => s + n * b[i], 0);
}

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

// packages/adapter-antigravity/transcript.ts
import { existsSync, openSync, readSync, closeSync, statSync } from "node:fs";
import { basename, relative, isAbsolute } from "node:path";
var MAX_TAIL_BYTES = 2 * 1024 * 1024;
var IGNORE_SEG = /(?:^|[\\/])(node_modules|\.git|dist|build|\.next|\.cache|coverage)(?:[\\/]|$)/i;
function extractFileEntity(rawPath, cwd = "") {
  if (!rawPath || typeof rawPath !== "string") return void 0;
  const clean = rawPath.trim().replace(/^["']|["']$/g, "");
  if (!clean || IGNORE_SEG.test(clean)) return void 0;
  let rel = clean;
  if (cwd && isAbsolute(clean) && isAbsolute(cwd)) {
    const r = relative(cwd, clean);
    if (r && !r.startsWith("..") && !isAbsolute(r)) rel = r;
  }
  rel = rel.replace(/\\/g, "/");
  const parts = rel.split("/").filter(Boolean);
  const label2 = parts.length >= 2 ? parts.slice(-2).join("/") : basename(rel);
  if (!label2 || label2.length > 48) return void 0;
  return { kind: "file", text: label2, insertText: "@" + rel };
}
function extractEntitiesFromTool(toolCall, errorText = "", cwd = "") {
  const tools = [];
  const entities = [];
  const name = toolCall?.name;
  if (typeof name === "string" && name.trim()) tools.push(name.trim());
  const args = toolCall?.args ?? {};
  for (const k of ["Path", "path", "file", "TargetFile", "FilePath", "DirectoryPath", "SearchPath"]) {
    if (typeof args[k] === "string") {
      const e = extractFileEntity(args[k], cwd);
      if (e) entities.push(e);
    }
  }
  if (typeof errorText === "string" && errorText.trim()) {
    for (const m of errorText.matchAll(/\b(?:TS\d{4}|ERR_[A-Z0-9_]+|[A-Z][a-zA-Z]+Error)\b/g)) {
      entities.push({ kind: "error", text: m[0], insertText: m[0] });
    }
  }
  return { tools, entities };
}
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

// packages/adapter-antigravity/hook.ts
function dataDir() {
  return process.env.FLOW_DATA || process.env.PLUGIN_DATA || join(process.env.LOCALAPPDATA || join(homedir(), ".local", "share"), "Antigravity-Flow");
}
async function readStdin() {
  return await new Promise((resolve) => {
    let raw = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 4 * 1024 * 1024) resolve(raw);
    });
    process.stdin.on("end", () => resolve(raw));
    process.stdin.on("error", () => resolve(raw));
    setTimeout(() => resolve(raw), 1500).unref();
  });
}
async function main() {
  const raw = (await readStdin()).trim();
  if (!raw) return;
  let ev;
  try {
    ev = JSON.parse(raw);
  } catch {
    return;
  }
  const conversationId = typeof ev.conversationId === "string" ? ev.conversationId.trim() : "";
  if (!conversationId) return;
  const project = Array.isArray(ev.workspacePaths) && typeof ev.workspacePaths[0] === "string" && ev.workspacePaths[0] || typeof ev.cwd === "string" && ev.cwd || "";
  const transcriptPath = typeof ev.transcriptPath === "string" ? ev.transcriptPath : "";
  const eventName = String(ev.hookEventName || ev.event || "");
  const now = Date.now();
  const dbPath = join(dataDir(), "flow.sqlite");
  let db;
  try {
    db = new Store(dbPath);
    db.upsertHostSession(conversationId, project, transcriptPath, now);
    if (eventName === "PreInvocation" && typeof ev.lastUserInput === "string" && ev.lastUserInput.trim()) {
      const inv = Number(ev.invocationNum ?? 0);
      if (inv === 0 || ev.forceUserCapture) {
        db.enqueueInbox(
          conversationId,
          project,
          "user",
          { id: "u:" + conversationId + ":" + now, text: ev.lastUserInput.trim() },
          now
        );
      }
    } else if (eventName === "PostToolUse") {
      const errText = typeof ev.error === "string" ? ev.error : ev.error?.message || "";
      const { tools, entities } = extractEntitiesFromTool(ev.toolCall, errText, project);
      if (tools.length || entities.length) {
        db.enqueueInbox(conversationId, project, "tool", { tools, entities }, now);
      }
    } else if (eventName === "Stop" && transcriptPath && (!ev.terminationReason || ev.terminationReason === "NO_TOOL_CALL" || ev.fullyIdle)) {
      const turn = readLatestTurn(transcriptPath);
      if (turn?.answer) {
        db.enqueueInbox(
          conversationId,
          project,
          "answer",
          {
            id: "stop:" + conversationId + ":" + turn.turnId,
            user: turn.user,
            answer: turn.answer
          },
          turn.at || now
        );
      }
    }
  } catch (err) {
    process.stderr.write("[flow-antigravity-hook] " + String(err) + "\n");
  } finally {
    try {
      db?.close();
    } catch {
    }
  }
}
void main();
