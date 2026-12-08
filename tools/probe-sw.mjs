// Connect to every service_worker target and print its manifest name -> find our extension id.
import { spawn } from "node:child_process";

const [extDir, port = "9450", headed = "1"] = process.argv.slice(2);
const BROWSER = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const args = [
  "--no-first-run", "--no-default-browser-check",
  `--user-data-dir=${process.env.TEMP}\\probe-sw-${port}`, `--remote-debugging-port=${port}`,
  `--disable-extensions-except=${extDir}`, `--load-extension=${extDir}`, "about:blank",
];
if (headed !== "1") args.unshift("--headless=new");
const child = spawn(BROWSER, args, { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(6000);

const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
for (const t of targets.filter((x) => x.type === "service_worker")) {
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  let seq = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(m.error) : p.resolve(m.result); }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++seq; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
  try {
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; setTimeout(j, 3000); });
    const r = await send("Runtime.evaluate", { expression: "chrome.runtime.getManifest().name + ' v' + chrome.runtime.getManifest().version", returnByValue: true });
    console.log(t.url, "=>", r.result.value);
  } catch (e) {
    console.log(t.url, "=> (unreachable)");
  }
  ws.close();
}
child.kill();
process.exit(0);
