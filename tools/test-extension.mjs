// Load the unpacked extension in headless Edge/Chrome, open index.html as an
// extension page, screenshot it, and report every network request + console log.
// usage: node test-extension.mjs <extDir> <out.png> [w] [h] [waitMs] [port]
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const [extDir, out, w = "2752", h = "688", waitMs = "4500", port = "9400", forcedId = ""] = process.argv.slice(2);
const W = +w, H = +h, WAIT = +waitMs, PORT = +port;
const BROWSER = process.env.BROWSER || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const profile = `${process.env.TEMP}\\dsh-ext-${PORT}`;

const child = spawn(BROWSER, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
  "--no-default-browser-check",
  `--user-data-dir=${profile}`,
  `--remote-debugging-port=${PORT}`,
  `--disable-extensions-except=${extDir}`,
  `--load-extension=${extDir}`,
  `--window-size=${W},${H}`,
  "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = async () => (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();

let targets = [];
for (let i = 0; i < 80; i++) {
  try { targets = await list(); if (targets.length) break; } catch {}
  await sleep(250);
}

let id = forcedId;
if (!id) {
  const sw = targets.find((t) => t.type === "service_worker" && t.url.startsWith("chrome-extension://"));
  if (!sw) {
    console.error("no service worker; pass an extension id explicitly");
    child.kill();
    process.exit(2);
  }
  id = new URL(sw.url).host;
}
console.log("extension id:", id);

const page = await (await fetch(`http://127.0.0.1:${PORT}/json/new?url=about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(page.webSocketDebuggerUrl);
let seq = 0;
const pending = new Map();
const logs = [];
const requests = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
    return;
  }
  if (msg.method === "Runtime.exceptionThrown") {
    logs.push("EXCEPTION " + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
  } else if (msg.method === "Runtime.consoleAPICalled") {
    logs.push(msg.params.type + ": " + msg.params.args.map((a) => a.value ?? a.description).join(" "));
  } else if (msg.method === "Network.requestWillBeSent") {
    requests.push(msg.params.request.url);
  } else if (msg.method === "Network.loadingFailed") {
    logs.push("FAILED " + msg.params.errorText + " " + (msg.params.blockedReason || ""));
  }
};
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++seq;
    pending.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });

await new Promise((r) => (ws.onopen = r));
await send("Runtime.enable");
await send("Network.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `chrome-extension://${id}/index.html` });
await sleep(WAIT);

const { data } = await send("Page.captureScreenshot", { format: "png" });
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(data, "base64"));

const remote = requests.filter((u) => /^https?:/i.test(u) && !u.startsWith("http://127.0.0.1"));
console.log("saved", out);
console.log("requests:", requests.length, "remote:", remote.length, remote.slice(0, 10).join("\n"));
console.log(logs.slice(0, 20).join("\n") || "(no console errors)");
ws.close();
child.kill();
process.exit(0);
