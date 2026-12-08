// Probe which chrome-extension://<id> belongs to the freshly loaded unpacked extension.
import { spawn } from "node:child_process";

const [extDir, ...ids] = process.argv.slice(2);
const PORT = 9430;
const BROWSER = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const child = spawn(BROWSER, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  `--user-data-dir=${process.env.TEMP}\\probe-${PORT}`, `--remote-debugging-port=${PORT}`,
  `--disable-extensions-except=${extDir}`, `--load-extension=${extDir}`, "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let t = null;
for (let i = 0; i < 80 && !t; i++) {
  try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.type === "page"); } catch {}
  await sleep(250);
}
const page = await (await fetch(`http://127.0.0.1:${PORT}/json/new?url=about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(page.webSocketDebuggerUrl);
let seq = 0;
const pending = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(m.error) : p.resolve(m.result); }
};
const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++seq; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
await new Promise((r) => (ws.onopen = r));
await send("Page.enable"); await send("Runtime.enable");

for (const id of ids) {
  await send("Page.navigate", { url: `chrome-extension://${id}/index.html` });
  await sleep(1800);
  const r = await send("Runtime.evaluate", { expression: "document.title + ' | ' + location.href.slice(0,60) + ' | ' + (document.body.innerText||'').slice(0,40)" });
  console.log(id, "=>", JSON.stringify(r.result.value));
}
ws.close(); child.kill(); process.exit(0);
