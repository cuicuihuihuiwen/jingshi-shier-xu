// 用 GitHub REST + Git Data API 把本地目录整棵上传到一个新仓库（无需本地 git）。
// 用法: GITHUB_TOKEN=... GITHUB_OWNER=... node upload-github.mjs <dir> <repo-name> [--private]
const API = "https://api.github.com";
const token = process.env.GITHUB_TOKEN;
const owner = process.env.GITHUB_OWNER;
const dir = process.argv[2];
const repoName = process.argv[3];
const isPrivate = process.argv.includes("--private");

import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const SKIP = new Set(["node_modules", "out", "shots", "dist", ".git", "__pycache__", ".vite"]);

async function walk(base, cur = base, acc = []) {
  for (const e of await readdir(cur, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const full = join(cur, e.name);
    if (e.isDirectory()) await walk(base, full, acc);
    else if (e.isFile()) acc.push(full);
  }
  return acc;
}

const gh = async (method, path, body) => {
  const res = await fetch(API + path, {
    method,
    headers: {
      Authorization: `token ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "dsh-agent",
      "Content-Type": "application/json; charset=utf-8",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = typeof data === "string" ? data : JSON.stringify(data);
    const err = new Error(`${method} ${path} -> ${res.status} ${msg.slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }
  return data;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const main = async () => {
  console.log("owner:", owner, "repo:", repoName);

  let repo;
  try {
    repo = await gh("POST", "/user/repos", {
      name: repoName,
      description: "《京时·十二序》离线看板 · Chrome 扩展 · 2752×688",
      private: isPrivate,
      has_issues: true,
      has_wiki: false,
      auto_init: true,
    });
  } catch (e) {
    if (e.status !== 422) throw e;
    console.log("仓库已存在，直接复用");
    repo = await gh("GET", `/repos/${owner}/${repoName}`);
  }
  console.log("repo:", repo.full_name, repo.html_url, "private:", repo.private, "default:", repo.default_branch);

  // 等初始提交就绪（auto_init 之后 refs 才可用）
  let baseCommit = null;
  for (let i = 0; i < 20; i++) {
    try {
      const refs = await gh("GET", `/repos/${owner}/${repo.name}/git/refs/heads`);
      const mainRef = Array.isArray(refs) ? refs.find((r) => r.ref.endsWith("/main")) || refs[0] : null;
      if (mainRef) { baseCommit = mainRef.object.sha; break; }
    } catch { /* empty repo */ }
    await sleep(1000);
  }
  console.log("base commit:", baseCommit);

  const files = await walk(dir);
  files.sort();
  console.log("files:", files.length);

  const blobs = [];
  let done = 0;
  let cursor = 0;
  const CONC = 6;
  const worker = async () => {
    while (cursor < files.length) {
      const i = cursor++;
      const abs = files[i];
      const buf = await readFile(abs);
      const path = relative(dir, abs).split(sep).join("/");
      const r = await gh("POST", `/repos/${owner}/${repo.name}/git/blobs`, {
        content: buf.toString("base64"),
        encoding: "base64",
      });
      blobs.push({ path, mode: "100644", type: "blob", sha: r.sha });
      done++;
      if (done % 25 === 0 || done === files.length) console.log(`  uploaded ${done}/${files.length}`);
    }
  };
  await Promise.all(Array.from({ length: CONC }, worker));

  blobs.sort((a, b) => (a.path < b.path ? -1 : 1));
  const tree = await gh("POST", `/repos/${owner}/${repo.name}/git/trees`, { tree: blobs });
  console.log("tree:", tree.sha);

  const commit = await gh("POST", `/repos/${owner}/${repo.name}/git/commits`, {
    message:
      "feat: 京时·十二序 离线看板（Chrome 扩展 / 2752×688）\n\n" +
      "- 离线化：系统字体栈、RemixIcon 本地包、56 张生成配图、反馈表单落本地\n" +
      "- kiosk 舞台：1200×300 设计画布等比放大铺满 2752×688\n" +
      "- MV3 扩展：点击图标开 2752×688 无标签页窗口",
    tree: tree.sha,
    parents: baseCommit ? [baseCommit] : [],
  });
  console.log("commit:", commit.sha);

  await gh("PATCH", `/repos/${owner}/${repo.name}/git/refs/heads/main`, { sha: commit.sha, force: true });
  try {
    await gh("PATCH", `/repos/${owner}/${repo.name}`, { default_branch: "main" });
  } catch (e) {
    console.log("设置默认分支失败:", e.message);
  }

  console.log("DONE", repo.html_url);
};

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
