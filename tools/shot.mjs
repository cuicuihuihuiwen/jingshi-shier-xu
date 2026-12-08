// Drive headless Edge/Chrome over CDP: open a URL at an exact viewport, log
// console/errors, and save a PNG screenshot.
// usage: node shot.mjs <url> <out.png> [width] [height] [waitMs] [port]
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const [url, out, w = "2752", h = "688", waitMs = "3500", port = "9333"] = process.argv.slice(2);
const W = +w, H = +h, WAIT = +waitMs, PORT = +port;

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const profile = `${process.env.TEMP}\\dsh-cdp-${PORT}`;
const child = spawn(EDGE, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
  "--no-default-browser-check", "--disable-extensions-except=" ,
  `--user-data-dir=${profile}`, `--remote-debugging-port=${PORT}`,
  "--window-size=" + W + "," + H, "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tabs = null;
for (let i = 0; i < 60; i++) {
  try {
    tabs = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    if (tabs.length) break;
  } catch {}
  await sleep(250);
}
if (!tabs?.length) { console.error("no devtools"); child.kill(); process.exit(1); }

const tab = tabs.find((t) => t.type === "page");
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const logs = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  } else if (msg.method === "Runtime.exceptionThrown") {
    logs.push("EXCEPTION " + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
  } else if (msg.method === "Runtime.consoleAPICalled") {
    logs.push(msg.params.type + ": " + msg.params.args.map((a) => a.value ?? a.description).join(" "));
  } else if (msg.method === "Log.entryAdded") {
    logs.push("LOG " + msg.params.entry.level + ": " + msg.params.entry.text + " " + (msg.params.entry.url || ""));
  }
};
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });

await new Promise((r) => (ws.onopen = r));
await send("Runtime.enable");
await send("Log.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url });
await sleep(WAIT);
const { data } = await send("Page.captureScreenshot", { format: "png" });
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.from(data, "base64"));
console.log("saved", out);
console.log(logs.join("\n") || "(no console output)");
ws.close();
child.kill();
process.exit(0);
