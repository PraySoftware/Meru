// playground/main.ts
import {
  NanoRP
} from "./nanorp.js";
function get(id) {
  return document.querySelector("#" + id);
}
var input = get("file");
var pages = get("pages");
var backend = get("backend");
var canvas = document.querySelector("canvas");
var stage = get("stage");
var nav = document.querySelector("nav");
var status = document.querySelector("output");
var renderer;
var doc;
var file;
var generation = 0;
var sequence = 0;
var reading = false;
var scale = 1;
var x = 0;
var y = 0;
var w = 1;
var h = 1;
var frameIndex = 0;
var playing = false;
var elapsed = 0;
var started = 0;
var animation = 0;
function playback(on) {
  cancelAnimationFrame(animation);
  if (playing) elapsed = performance.now() - started;
  playing = on;
  get("play").textContent = on ? "\u6682\u505C" : "\u64AD\u653E";
  if (!on) return;
  started = performance.now() - elapsed;
  const { plays, delays } = current().animation;
  const ends = [];
  let period = 0;
  for (const ms of delays) ends.push(period += Math.max(ms, 10));
  const tick = (time) => {
    const t = Math.max(0, time - started);
    const done = plays > 0 && t >= period * plays;
    const next = done ? ends.length - 1 : ends.findIndex((end) => end > t % period);
    if (next !== frameIndex) {
      frameIndex = next;
      queueView();
    }
    if (done) {
      playback(false);
      elapsed = 0;
    } else animation = requestAnimationFrame(tick);
  };
  animation = requestAnimationFrame(tick);
}
get("play").onclick = () => playback(!playing);
var opening;
var draw;
var moving;
var icons = {
  text: "T",
  raster: "\u25A7",
  container: "\u25EB",
  group: "\u229E",
  vector: "\u25C7",
  adjustment: "\u25D0"
};
function list(layers) {
  const ul = document.createElement("ul");
  for (const layer of layers.slice().reverse()) {
    let numeric2 = function(label, value, apply) {
      const field = document.createElement("input");
      field.type = "number";
      field.step = "1";
      field.value = String(value);
      field.title = label;
      field.setAttribute("aria-label", layer.name + " " + label);
      field.onchange = () => {
        if (!field.checkValidity() || !Number.isSafeInteger(field.valueAsNumber)) {
          field.value = String(value);
          return;
        }
        value = field.valueAsNumber;
        apply(value);
        paint().catch(error);
      };
      fields.append(label, field);
      return field;
    };
    var numeric = numeric2;
    const li = document.createElement("li");
    li.dataset.icon = icons[layer.kind] ?? "\xB7";
    const toggle = document.createElement("input");
    toggle.type = "checkbox";
    toggle.checked = layer.visible;
    toggle.setAttribute("aria-label", "\u663E\u793A " + layer.name);
    const controls = doc.controls, page = pages.value;
    toggle.onchange = () => {
      controls.setLayerVisible(page, layer.id, toggle.checked);
      paint().catch(error);
    };
    li.append(toggle, document.createTextNode(layer.name));
    const fields = document.createElement("div");
    fields.className = "layer-fields";
    const opacity = numeric2(
      "%",
      Math.round(100 * layer.opacity),
      (v) => controls.setLayerOpacity(page, layer.id, v / 100)
    );
    opacity.min = "0";
    opacity.max = "100";
    let { x: x2, y: y2 } = layer;
    numeric2("X", x2, (v) => controls.setLayerOffset(page, layer.id, x2 = v, y2));
    numeric2("Y", y2, (v) => controls.setLayerOffset(page, layer.id, x2, y2 = v));
    li.append(fields);
    li.title = layer.kind;
    if (layer.children.length) li.append(list(layer.children));
    ul.append(li);
  }
  return ul;
}
function error(e) {
  if (e instanceof DOMException && e.name === "AbortError") return;
  status.value = e instanceof Error ? e.message : String(e);
}
var current = () => doc.pages.find((p) => p.id === pages.value);
var matrix = () => [scale, 0, 0, scale, x, y];
function center(fit) {
  const p = current(), dpr = devicePixelRatio;
  w = Math.max(1, Math.floor((stage.clientWidth - 36) * dpr));
  h = Math.max(1, Math.floor((stage.clientHeight - 100) * dpr));
  const limit = Math.min(1, 32768 / w, 32768 / h, Math.sqrt(16777216 / (w * h)));
  w = Math.max(1, Math.floor(w * limit));
  h = Math.max(1, Math.floor(h * limit));
  if (fit && (p.width > w || p.height > h) && Math.max(p.width, p.height) <= 32768 && p.width * p.height <= 2 ** 22) {
    w = p.width;
    h = p.height;
    scale = 1;
  } else scale = fit ? Math.min(w / p.width, h / p.height) : 1;
  x = Math.round((w - p.width * scale) / 2);
  y = Math.round((h - p.height * scale) / 2);
  return paint();
}
function screenRatio() {
  return Math.min(
    1 / devicePixelRatio,
    (stage.clientWidth - 36) / w,
    (stage.clientHeight - 100) / h
  );
}
async function paint() {
  const seq = ++sequence;
  draw?.abort();
  draw = new AbortController();
  const start = performance.now(), pageId = pages.value;
  const report = await renderer.render({
    document: doc,
    pageId,
    frameIndex,
    viewport: { width: w, height: h, transform: matrix() },
    target: canvas,
    signal: draw.signal
  });
  if (seq !== sequence) return;
  const factor = screenRatio();
  canvas.style.width = w * factor + "px";
  canvas.style.height = h * factor + "px";
  canvas.style.marginBottom = "60px";
  canvas.dataset.page = pageId;
  canvas.hidden = false;
  nav.hidden = false;
  get("empty").hidden = true;
  get("zoom").textContent = Math.round(scale * factor * devicePixelRatio * 100) + "%";
  const stats = renderer.stats(), ms = (performance.now() - start).toFixed(1);
  get("stats").textContent = [
    (backend.value === "cpu" ? "CPU" : "WebGPU") + "   \xB7   " + ms + " ms",
    "\u5E27 " + report.frameId + "   \xB7   \u5E38\u9A7B " + (stats.residentBytes / 2 ** 20).toFixed(1) + " MiB",
    "\u89E3\u7801 " + stats.decodedTiles + "   \xB7   \u5408\u6210 " + stats.renderedBlocks,
    "\u7F13\u5B58\u547D\u4E2D " + (stats.cacheHits + stats.blockHits + stats.frameHits)
  ].join("\n");
  status.value = report.warnings.map((w2) => w2.message).join(" \xB7 ");
}
get("resetLayers").onclick = async () => {
  const current2 = doc, page = pages.value;
  current2.controls.resetLayerState(page);
  const layers = await current2.layers(page);
  if (doc !== current2 || pages.value !== page) return;
  get("tree").replaceChildren(list(layers));
  paint().catch(error);
};
async function show() {
  playback(false);
  elapsed = frameIndex = 0;
  get("play").hidden = !current().animation;
  get("tree").hidden = get("layerTitle").hidden = !doc.controls;
  const seq = ++sequence;
  draw?.abort();
  canvas.hidden = true;
  nav.hidden = true;
  get("tree").replaceChildren();
  get("sampled").textContent = "\u5F00\u542F\u53D6\u8272\u540E\u70B9\u51FB\u753B\u9762";
  const p = current(), layers = await doc.layers(p.id);
  if (seq !== sequence) return;
  const ul = list(layers);
  get("tree").replaceChildren(ul);
  get("count").textContent = String(ul.querySelectorAll("li").length);
  get("dimensions").textContent = p.width + " \xD7 " + p.height + " px";
  const token = generation;
  await center(true);
  if (token === generation && pages.value === p.id && p.animation)
    playback(true);
}
async function open(next) {
  playback(false);
  const token = ++generation;
  ++sequence;
  opening?.abort();
  draw?.abort();
  const controller = opening = new AbortController();
  const old = doc;
  doc = void 0;
  file = next;
  pages.hidden = canvas.hidden = nav.hidden = true;
  get("empty").hidden = false;
  get("name").textContent = next ? next.name : "\u672C\u5730\u67E5\u770B\u5668";
  pages.replaceChildren();
  get("tree").replaceChildren();
  get("count").textContent = "";
  get("stats").textContent = "\u7B49\u5F85\u9996\u5E27";
  status.value = "";
  await old?.close();
  if (token !== generation) return;
  const name = backend.value;
  if (renderer) await renderer.dispose();
  if (token !== generation) return;
  const engine = await NanoRP.create({
    backend: name,
    memoryBudget: 256 * 1024 ** 2
  });
  if (token !== generation) {
    await engine.dispose();
    return;
  }
  renderer = engine;
  if (!next) return;
  const handle = await engine.open(next, { signal: controller.signal });
  if (token !== generation) {
    await handle.close();
    return;
  }
  doc = handle;
  pages.replaceChildren(...doc.pages.map((p) => new Option(p.name, p.id)));
  if (!doc.pages.length) {
    status.value = "\u6587\u6863\u6CA1\u6709\u9875\u9762";
    return;
  }
  pages.hidden = false;
  await show();
}
backend.onchange = () => open(file).catch(error);
pages.onchange = () => show().catch(error);
input.onchange = () => {
  if (input.files?.length) open(input.files[0]).catch(error);
  input.value = "";
};
window.ondragover = (e) => {
  e.preventDefault();
  stage.classList.add("drag");
};
window.ondragleave = () => stage.classList.remove("drag");
window.ondrop = (e) => {
  e.preventDefault();
  stage.classList.remove("drag");
  const files = e.dataTransfer.files;
  if (files.length) open(files[0]).catch(error);
};
get("actual").onclick = () => center(false).catch(error);
get("fit").onclick = () => center(true).catch(error);
function point(e) {
  const b = canvas.getBoundingClientRect();
  return [
    (e.clientX - b.left) * w / b.width,
    (e.clientY - b.top) * h / b.height
  ];
}
function zoom(by, [px, py] = [w / 2, h / 2]) {
  const factor = Math.min(65536, Math.max(1e-10, scale * by)) / scale;
  x = px + (x - px) * factor;
  y = py + (y - py) * factor;
  scale *= factor;
  queueView();
}
get("minus").onclick = () => zoom(1 / 1.25);
get("plus").onclick = () => zoom(1.25);
canvas.onwheel = (e) => {
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * 2e-3), point(e));
};
get("pixel").onclick = () => {
  reading = !reading;
  canvas.classList.toggle("pick", reading);
  get("pixel").setAttribute("aria-pressed", String(reading));
};
async function sample([u, v]) {
  const seq = sequence;
  const { data } = await renderer.pixels(
    {
      document: doc,
      pageId: pages.value,
      frameIndex,
      viewport: {
        width: 1,
        height: 1,
        transform: [scale, 0, 0, scale, x - Math.floor(u), y - Math.floor(v)]
      }
    },
    "srgb8"
  );
  if (seq === sequence)
    get("sampled").textContent = "(" + Math.floor((u - x) / scale) + ", " + Math.floor((v - y) / scale) + ")\nRGBA  " + Array.from(data).join("  ");
}
canvas.onpointerdown = (e) => {
  if (reading) {
    sample(point(e)).catch(error);
    return;
  }
  canvas.setPointerCapture(e.pointerId);
  moving = { x: e.clientX, y: e.clientY };
};
var viewQueued = false;
var viewBusy = false;
function queueView() {
  if (viewQueued) return;
  viewQueued = true;
  if (!viewBusy) requestAnimationFrame(flushView);
}
async function flushView() {
  viewQueued = false;
  if (canvas.hidden || !doc) return;
  viewBusy = true;
  try {
    await paint();
  } catch (e) {
    error(e);
  } finally {
    viewBusy = false;
    if (viewQueued) requestAnimationFrame(flushView);
  }
}
canvas.onpointermove = (e) => {
  if (!moving) return;
  x += Math.round((e.clientX - moving.x) / screenRatio());
  y += Math.round((e.clientY - moving.y) / screenRatio());
  moving = { x: e.clientX, y: e.clientY };
  queueView();
};
canvas.onlostpointercapture = () => moving = void 0;
window.onresize = () => {
  if (doc && !canvas.hidden) center(true).catch(error);
};
window.addEventListener("pagehide", () => {
  opening?.abort();
  draw?.abort();
  doc?.close().catch(error);
  renderer?.dispose().catch(error);
});
