class R extends Error {
  constructor(e, n) {
    super(e + " · " + n), this.code = e, this.location = n;
  }
  code;
  location;
}
function i(a, e, n) {
  if (!a) throw new R(e, n);
}
const re = new TextDecoder("utf-8", { fatal: !0 });
async function Ae(a) {
  const e = await crypto.subtle.digest(
    "SHA-256",
    a
  );
  return Array.from(
    new Uint8Array(e),
    (n) => n.toString(16).padStart(2, "0")
  ).join("");
}
async function He(a, e, n) {
  return i(await Ae(a) === e, "DigestMismatch", n), a;
}
function Re(a, e, n) {
  return i(/^[0-9a-f]{64}$/.test(e), "InvalidId", a), "objects/" + a + "/" + e + "." + n;
}
async function Ze(a, e, n, t, s) {
  const o = (a instanceof Blob ? a.stream() : new ReadableStream({
    start(c) {
      c.enqueue(a), c.close();
    }
  })).pipeThrough(new DecompressionStream(e), { signal: s }).getReader(), u = new Uint8Array(n);
  let f = 0;
  try {
    for (; ; ) {
      const { done: c, value: w } = await o.read();
      if (c) break;
      if (f + w.length > n)
        throw await o.cancel(), new R("LengthMismatch", t);
      u.set(w, f), f += w.length;
    }
  } catch (c) {
    throw s.throwIfAborted(), c instanceof TypeError ? new R("InvalidCompression", t) : c;
  }
  return i(f === n, "LengthMismatch", t), u;
}
const he = Float32Array.from(
  { length: 256 },
  (a, e) => e <= 10 ? e / 3294.6 : ((e / 255 + 0.055) / 1.055) ** 2.4
);
function $e(a) {
  if (a instanceof Float32Array) return a;
  const e = new Float32Array(a.length);
  for (let n = 0; n < a.length; n += 4) {
    const t = a[n + 3] / 255;
    e[n] = he[a[n]] * t, e[n + 1] = he[a[n + 1]] * t, e[n + 2] = he[a[n + 2]] * t, e[n + 3] = t;
  }
  return e;
}
const be = 16 * 1024 ** 2;
function ve(a) {
  i(a.byteLength <= be, "ImageLimit", "XML");
  const e = re.decode(a);
  i(
    !/<!ENTITY|<!DOCTYPE[^>]*\[|<\?xml-stylesheet/i.test(e),
    "UnsafeXML",
    "declaration"
  );
  const n = new DOMParser().parseFromString(
    e.replace(/<!DOCTYPE[^>]*>/i, ""),
    "application/xml"
  );
  return i(
    !n.querySelector("parsererror") && !n.doctype,
    "InvalidXML",
    "document"
  ), n.documentElement;
}
async function Je(a, e, n) {
  if (!e)
    return i(a.size <= be, "ImageLimit", "SVG"), new Uint8Array(await a.arrayBuffer());
  const t = a.stream().pipeThrough(new DecompressionStream("gzip"), { signal: n }).getReader(), s = [];
  let r = 0;
  for (; ; ) {
    const o = await t.read();
    if (o.done) break;
    if (r += o.value.byteLength, r > be)
      throw await t.cancel(), new R("ImageLimit", "SVGZ");
    s.push(o.value);
  }
  return new Uint8Array(await new Blob(s).arrayBuffer());
}
class $ {
  constructor(e, n, t, s) {
    this.format = e, this.image = n, this.pages = [{ id: "0", name: "SVG", width: t, height: s }];
  }
  format;
  image;
  quality = "full";
  life = new AbortController();
  snapshotId = crypto.randomUUID();
  pages;
  static async open(e, n, t) {
    const s = ve(await Je(e, n === "svgz", t));
    i(
      s.localName === "svg" && s.namespaceURI === "http://www.w3.org/2000/svg",
      "InvalidSVG",
      "root"
    );
    for (const l of [s, ...s.querySelectorAll("*")]) {
      if (l.namespaceURI !== s.namespaceURI) continue;
      i(
        !/^(script|foreignObject|animate.*|set|discard)$/i.test(l.localName),
        "UnsafeSVG",
        l.localName
      );
      const p = (g) => {
        i(!/@import/i.test(g), "UnsafeSVG", "CSS");
        for (const m of g.matchAll(/url\(([^)]*)\)/gi))
          i(/^['"]?#/.test(m[1].trim()), "UnsafeSVG", "CSS URL");
      };
      l.localName === "style" && p(l.textContent);
      for (const g of l.attributes) {
        const m = g.value.trim();
        i(!/^on/i.test(g.localName), "UnsafeSVG", g.name), g.localName === "href" && l.localName !== "a" && i(
          /^#|^data:image\/(png|jpeg|webp|gif|avif);base64,/i.test(m),
          "UnsafeSVG",
          "href"
        ), (m.includes("(") || g.localName === "style") && p(m);
      }
    }
    const r = s.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
    r && i(
      r.length === 4 && r.every(Number.isFinite) && r[2] > 0 && r[3] > 0,
      "InvalidSVG",
      "viewBox"
    );
    const o = s, u = (l, p) => {
      const g = s.getAttribute(l);
      return !g || g.endsWith("%") ? p : o[l].baseVal.value;
    }, f = Math.ceil(u("width", r ? r[2] : 300)), c = Math.ceil(u("height", r ? r[3] : 150));
    i(
      f > 0 && c > 0 && f <= 65536 && c <= 65536,
      "ImageLimit",
      "SVG size"
    ), s.setAttribute("width", String(f)), s.setAttribute("height", String(c));
    const w = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(s)), h = new Image();
    return t.throwIfAborted(), await new Promise((l, p) => {
      const g = () => {
        h.removeAttribute("src"), p(t.reason);
      };
      t.addEventListener("abort", g, { once: !0 }), h.onload = () => {
        t.removeEventListener("abort", g), l();
      }, h.onerror = () => {
        t.removeEventListener("abort", g), p(new R("InvalidSVG", "image"));
      }, h.src = w;
    }), t.throwIfAborted(), new $(n, h, f, c);
  }
  async layers(e) {
    return this.life.signal.throwIfAborted(), i(e === "0", "UnknownPage", e), [];
  }
  pixels(e, n) {
    const { width: t, height: s, transform: r } = e.viewport;
    i(
      [t, s].every(
        (h) => Number.isSafeInteger(h) && h > 0 && h <= 32768
      ) && t * s <= 16777216 && r.length === 6 && r.every(Number.isFinite) && r[0] * r[3] !== r[1] * r[2],
      "InvalidViewport",
      "SVG"
    );
    const u = new OffscreenCanvas(t, s).getContext("2d", { willReadFrequently: !0 });
    i(u, "UnsupportedBackend", "SVG 2D"), u.setTransform(r[0], r[1], r[2], r[3], r[4], r[5]), u.drawImage(this.image, 0, 0);
    const f = u.getImageData(0, 0, t, s).data;
    if (!n && !e.background) return f;
    const c = $e(f), w = e.background;
    if (w) {
      const h = w.slice(0, 3).map((l) => l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4);
      for (let l = 0; l < c.length; l += 4) {
        const p = w[3] * (1 - c[l + 3]);
        for (let g = 0; g < 3; g++) c[l + g] += p * h[g];
        c[l + 3] += p;
      }
    }
    return c;
  }
  async close() {
    this.life.abort(), this.image.removeAttribute("src");
  }
}
class ue {
  constructor(e, n) {
    this.blob = e, this.signal = n;
  }
  blob;
  signal;
  pos = 0;
  start = 0;
  window = new ArrayBuffer(0);
  seek(e) {
    i(
      Number.isSafeInteger(e) && e >= 0 && e <= this.blob.size,
      "InvalidOffset",
      String(e)
    ), this.pos = e;
  }
  skip(e) {
    this.seek(this.pos + e);
  }
  async take(e) {
    this.signal.throwIfAborted();
    const n = this.pos;
    return this.skip(e), (n < this.start || this.pos > this.start + this.window.byteLength) && (this.window = await this.blob.slice(n, n + Math.max(16384, e)).arrayBuffer(), this.signal.throwIfAborted(), this.start = n), new DataView(this.window, n - this.start, e);
  }
  async bytes(e) {
    const n = await this.take(e);
    return new Uint8Array(n.buffer, n.byteOffset, e);
  }
  async u32() {
    return (await this.take(4)).getUint32(0);
  }
  async pointer(e) {
    return e ? Number((await this.take(8)).getBigUint64(0)) : this.u32();
  }
}
function Ce(a) {
  return {
    async read(e, n) {
      n.throwIfAborted();
      const [t, s] = e.split("/").map(Number);
      i(
        Number.isSafeInteger(t) && t >= 0 && Number.isSafeInteger(s) && s > 0 && t + s <= a.size,
        "InvalidOffset",
        e
      );
      const r = await a.slice(t, t + s).arrayBuffer();
      return n.throwIfAborted(), new Uint8Array(r);
    }
  };
}
function W(a) {
  i(a, "InvalidDatabase", "CLIP");
}
class Ie {
  constructor(e) {
    this.data = e;
  }
  data;
  pos = 0;
  take(e) {
    const n = this.pos;
    return this.pos += e, W(this.pos <= this.data.length), this.data.subarray(n, this.pos);
  }
  integer(e, n = !1) {
    const t = this.take(e);
    let s = n && t[0] >= 128 ? -1 : 0;
    for (const r of t) s = s * 256 + r;
    return s;
  }
  variable() {
    let e = 0;
    for (let n = 0; n < 8; n++) {
      const t = this.integer(1);
      if (e = e * 128 + (t & 127), t < 128) return e;
    }
    return e * 256 + this.integer(1);
  }
}
function Me(a) {
  const e = new Ie(a), n = e.variable(), t = [];
  for (W(n <= a.length); e.pos < n; )
    W(t.length < 2048), t.push(e.variable());
  return W(e.pos === n), t.map((s) => {
    if (s === 0) return null;
    if (s <= 6) return e.integer([0, 1, 2, 3, 4, 6, 8][s], !0);
    if (s === 7) {
      const o = e.take(8);
      return new DataView(o.buffer, o.byteOffset, 8).getFloat64(0);
    }
    if (s <= 9) return s - 8;
    W(s >= 12);
    const r = e.take(Math.floor((s - 12) / 2));
    return s % 2 ? re.decode(r) : r;
  });
}
function Ye(a) {
  W(
    a.length >= 100 && String.fromCharCode(...a.subarray(0, 16)) === "SQLite format 3\0"
  );
  const e = new DataView(a.buffer, a.byteOffset), n = e.getUint16(16) === 1 ? 65536 : e.getUint16(16), t = n - a[20];
  W(
    t >= 480 && !(n & n - 1) && a.length % n === 0 && e.getUint32(56) === 1
  );
  function* s(o) {
    const u = /* @__PURE__ */ new Set(), f = [o];
    function c(w) {
      return W(w > 0 && w * n <= a.length && !u.has(w)), u.add(w), new Ie(a.subarray((w - 1) * n, (w - 1) * n + t));
    }
    for (; f.length; ) {
      const w = f.pop(), h = c(w);
      h.pos = w === 1 ? 100 : 0;
      const l = h.integer(1);
      W(l === 5 || l === 13), h.take(2);
      const p = h.integer(2);
      h.take(3), l === 5 && f.push(h.integer(4));
      for (let g = 0; g < p; g++) {
        const m = new Ie(h.data);
        if (m.pos = h.integer(2), l === 5) {
          f.push(m.integer(4));
          continue;
        }
        const I = m.variable();
        if (m.variable(), W(I > 0 && I <= a.length), I <= t - 35) {
          yield Me(m.take(I));
          continue;
        }
        const v = Math.floor((t - 12) * 32 / 255) - 23, x = v + (I - v) % (t - 4);
        let d = x <= t - 35 ? x : v;
        const b = new Uint8Array(I);
        b.set(m.take(d));
        let k = m.integer(4);
        for (; d < I; ) {
          const y = c(k);
          k = y.integer(4);
          const S = Math.min(t - 4, I - d);
          b.set(y.take(S), d), d += S;
        }
        W(!k), yield Me(b);
      }
    }
  }
  const r = [...s(1)];
  return function* (u) {
    const f = r.find((h) => h[0] === "table" && h[1] === u);
    if (!f) return;
    const c = f[4];
    W(typeof c == "string" && typeof f[3] == "number");
    const w = c.slice(c.indexOf("(") + 1, c.lastIndexOf(")")).split(",").map(
      (h) => h.trim().split(/\s/)[0].replace(/["\[\]]/g, "")
    );
    for (const h of s(f[3])) {
      const l = /* @__PURE__ */ Object.create(null);
      for (let p = 0; p < h.length; p++) l[w[p]] = h[p];
      yield l;
    }
  };
}
function fe(a, e, n) {
  return { width: a, height: e, pixels: n, delays: [], plays: 1 };
}
function q(a) {
  return String.fromCharCode(...a);
}
async function Ee(a, e, n, t, s) {
  i(
    q(a.subarray(0, 8)) === `PNG\r

`,
    "InvalidPreview",
    e
  );
  const { pages: r } = await n(a), o = r[0];
  i(
    r.length === 1 && o.delays.length <= 1,
    "InvalidPreview",
    e
  );
  const u = o.width === t && o.height === s;
  return {
    format: e,
    pages: r,
    quality: u ? "full" : "preview",
    warnings: u ? [] : [
      {
        code: "PreviewOnly",
        location: e,
        message: "仅显示文件内预览 " + o.width + " × " + o.height + "，可能不含全部页面"
      }
    ]
  };
}
async function Qe(a, e, n) {
  const t = new ue(a, e), s = await t.take(32);
  i(
    s.getUint32(8) === 1853059664,
    "UnsupportedFormat",
    "Affinity document"
  );
  const r = s.getUint16(4, !0);
  i(
    r >= 7 && r <= 12 && s.getUint32(12) === 592014950,
    "UnsupportedVersion",
    "Affinity"
  );
  const o = Number(s.getBigUint64(24, !0));
  i(
    o >= 32 && o + 29 <= a.size,
    "MissingPreview",
    "Affinity"
  ), t.seek(o);
  const u = await t.take(29);
  i(
    u.getUint32(0) === 4294967295 && u.getUint32(4) === 1416129890 && u.getUint32(8, !0) === 1 && u.getUint8(28) === 1,
    "MissingPreview",
    "Affinity Thmb"
  );
  const f = Number(u.getBigUint64(16, !0)), c = u.getUint32(24, !0);
  i(
    f >= 29 && c <= 32 * 1024 ** 2 && f + c <= u.getUint32(12, !0) + 16,
    "InvalidPreview",
    "Affinity Thmb"
  ), t.seek(o + f);
  const w = a instanceof File ? a.name.split(".").pop().toLowerCase() : "af", h = ["afphoto", "afdesign", "afpub", "af"].includes(w) ? w : "af";
  return Ee(await t.bytes(c), h, n);
}
async function qe(a, e, n, t) {
  const s = new ue(a, e);
  s.skip(8), i(
    await s.pointer(!0) === a.size,
    "InvalidImage",
    "CLIP size"
  ), s.seek(await s.pointer(!0)), i(
    q(await s.bytes(8)) === "CHNKHead",
    "InvalidImage",
    "CLIP header"
  ), s.skip(16), s.seek(await s.pointer(!0)), i(
    q(await s.bytes(8)) === "CHNKSQLi",
    "InvalidDatabase",
    "CLIP"
  );
  const r = await s.pointer(!0);
  i(
    r <= Math.min(n, 128 * 1024 ** 2),
    "ImageLimit",
    "CLIP database"
  );
  const o = Ye(await s.bytes(r)), u = [...o("Canvas")];
  i(u.length === 1, "UnsupportedCanvas", "CLIP");
  const f = u[0], c = Number(f.CanvasWidth), w = Number(f.CanvasHeight);
  i(
    Number.isSafeInteger(c) && Number.isSafeInteger(w) && c > 0 && w > 0,
    "InvalidImage",
    "CLIP dimensions"
  );
  function h(I, v) {
    for (const x of o(I))
      if (x.CanvasId === f.MainId && x.MainId === v) return x;
  }
  const l = h("Layer", f.CanvasRootFolder), p = l && h("Mipmap", l.LayerRenderMipmap), g = p && h("MipmapInfo", p.BaseMipmapInfo), m = g && g.ThisScale === 100 && h("Offscreen", g.Offscreen);
  if (m && m.LayerId === f.CanvasRootFolder && m.Attribute instanceof Uint8Array && m.BlockData instanceof Uint8Array && f.CanvasChannelBytes === 1) {
    const I = m.Attribute, v = new DataView(I.buffer, I.byteOffset, I.byteLength), x = Math.ceil(c / 256), d = Math.ceil(w / 256);
    if (I.length >= 70 && v.getUint32(38) === c && v.getUint32(42) === w && v.getUint32(46) === x && v.getUint32(50) === d && v.getUint32(66) === 5) {
      i(
        m.BlockData.length === 40,
        "InvalidImage",
        "CLIP chunk ID"
      );
      const b = q(m.BlockData);
      for (const k of o("ExternalChunk"))
        if (k.ExternalID === b) {
          s.seek(Number(k.Offset)), i(
            q(await s.bytes(8)) === "CHNKExta",
            "InvalidImage",
            "CLIP external"
          );
          const y = await s.pointer(!0), S = s.pos + y;
          i(
            S <= a.size && await s.pointer(!0) === 40 && q(await s.bytes(40)) === b && await s.pointer(!0) === y - 56,
            "InvalidImage",
            "CLIP block ID"
          ), i(d * x <= 2e6, "ImageLimit", "CLIP grid");
          const j = new Float64Array(x * d * 2);
          for (let M = 0; M < x * d; M++) {
            const O = await s.u32(), E = s.pos + O - 4;
            i(
              O >= 104 && E <= S && await s.u32() === 19,
              "InvalidImage",
              "CLIP block"
            );
            const U = await s.bytes(38);
            i(
              new TextDecoder("utf-16be").decode(U) === "BlockDataBeginChunk" && await s.u32() === M,
              "InvalidImage",
              "CLIP order"
            );
            const L = await s.take(16);
            if (L.getUint32(12)) {
              const C = await s.u32(), A = (await s.take(4)).getUint32(0, !0);
              i(
                L.getUint32(0) === 327680 && L.getUint32(4) === 256 && L.getUint32(8) === 256 && C === 4 + A && O === 112 + A,
                "InvalidImage",
                "CLIP RGBA"
              ), j[M * 2] = s.pos, j[M * 2 + 1] = A;
            }
            s.seek(E);
          }
          return {
            format: "clip",
            source: Ce(a),
            pages: [
              {
                ...fe(c, w, new Float32Array()),
                clip: { cols: x, blocks: j }
              }
            ]
          };
        }
    }
  }
  for (const I of o("CanvasPreview"))
    if (I.CanvasId === f.MainId && I.ImageData instanceof Uint8Array)
      return Ee(I.ImageData, "clip", t, c, w);
  throw new R("MissingPreview", "CLIP");
}
const et = "norm diss dark mul_ idiv lbrn dkCl lite scrn div_ lddg lgCl over sLit hLit vLit lLit pLit hMix diff smud fsub fdiv hue_ sat_ colr lum_".split(" ").map((a) => a.replace("_", " ")), Pe = "LMsk Lr16 Lr32 Layr Mt16 Mt32 Mtrn Alph FMsk lnk2 FEid FXid PxSD".split(" "), je = "levl curv brit blnc blwh hue2 hue_ selc vibA expA mixr grdm phfl clrL nvrt post thrs".split(
  " "
), ge = {
  1: 1,
  2: 1,
  3: 3,
  4: 4,
  9: 3
};
async function tt(a, e, n) {
  const t = new ue(a, e), s = async (U) => String.fromCharCode(...await t.bytes(U)), r = async () => (await t.take(2)).getUint16(0), o = async () => (await t.take(1)).getUint8(0), u = async () => {
    const U = await t.take(16), L = U.getInt32(4), C = U.getInt32(0), A = U.getInt32(12) - L, P = U.getInt32(8) - C;
    return i(
      A >= 0 && P >= 0 && A <= 6e5 && P <= 6e5,
      "InvalidImage",
      "PSD rectangle"
    ), { x: L, y: C, w: A, h: P };
  };
  t.skip(4);
  const f = await r(), c = f === 2;
  i(f === 1 || c, "UnsupportedVersion", "8BPS"), t.skip(6);
  const w = await r(), h = await t.u32(), l = await t.u32(), p = await r(), g = await r();
  i(
    l && h && l <= (c ? 3e5 : 3e4) && h <= (c ? 3e5 : 3e4) && w >= ge[g] && w <= 56 && [8, 16, 32].includes(p) && (g !== 2 || p === 8),
    "UnsupportedImage",
    "PSD header"
  );
  const m = {
    bits: p,
    mode: g,
    layers: [],
    issues: [],
    limit: Math.min(n, 256 * 1024 ** 2)
  }, I = [], v = (U) => ({
    message: U,
    location: "8BPS",
    code: "ApproximateComposite"
  });
  g === 4 && I.push(v("未嵌入 CMYK 配置，使用近似油墨转换"));
  const x = await t.u32();
  g === 2 ? (i(x === 768, "InvalidImage", "PSD palette"), m.palette = (await t.bytes(x)).slice()) : t.skip(x);
  let d = await t.u32(), b = t.pos + d, k = !0, y = !1;
  for (; t.pos + 12 <= b; ) {
    const U = await s(4);
    i(
      ["8BIM", "MeSa"].includes(U),
      "InvalidImage",
      "PSD resource " + U
    );
    const L = await r(), C = await o();
    t.skip(C + 1 - C % 2);
    const A = await t.u32(), P = t.pos + A + A % 2;
    if (i(P <= b, "InvalidImage", "PSD resources"), L === 1039 && A && (i(A <= 16 * 1024 ** 2, "ImageLimit", "PSD profile"), m.profile = (await t.bytes(A)).slice(), g === 4 && (I.length = 0), g === 3 && P + 4 <= b && A >= 128 && m.profile[A - 2] === 56 && m.profile[A - 1] === 66 && await s(2) === "IM")) {
      t.seek(P - 2), b -= 2, m.profile = void 0, I.push(v("ICC 被截断，按 sRGB 显示"));
      continue;
    }
    L === 1047 && (m.transparent = await r()), L === 1057 && A >= 5 && (t.skip(4), k = !!await o()), t.seek(P);
  }
  if (!c && t.pos === b - 2) {
    const U = await t.take(6);
    U.getUint32(2) > a.size - b - 4 && U.getUint32(0) <= a.size - b - 2 && (b -= 2, I.push(v("资源区长度含多余的两字节对齐，已核对下一段边界")));
  }
  t.seek(b);
  let S = 0;
  async function j(U, L, C, A, P) {
    const D = await r(), G = t.pos;
    i(D <= 3, "UnsupportedCompression", "PSD");
    const K = L * p / 8;
    let N = G, V;
    D === 1 && (S += U.length * C, i(S <= 8e6, "ImageLimit", "PSD scanlines"), V = await t.take(U.length * C * (c ? 4 : 2)), N = t.pos);
    const X = [];
    for (const [ie, de] of U.entries()) {
      const z = {
        id: de,
        start: N,
        end: A,
        compression: D,
        index: ie,
        planes: U.length
      };
      if (V) {
        z.rows = new Float64Array(C + 1);
        for (let B = 0; B < C; B++) {
          z.rows[B] = N;
          const ee = ie * C + B;
          N += c ? V.getUint32(4 * ee) : V.getUint16(2 * ee);
        }
        z.rows[C] = N, z.end = N;
      } else D || (N += K * C, z.end = N);
      i(
        N <= A,
        "InvalidImage",
        P ? "PSD composite" : "PSD channel"
      ), X.push(z);
    }
    return X;
  }
  async function M(U) {
    const L = (await t.take(2)).getInt16(0);
    y = L < 0;
    const C = [];
    for (let P = 0; P < Math.abs(L); P++) {
      const D = await u(), G = await r(), K = [];
      i(G <= 56, "ImageLimit", "PSD channels");
      for (let F = 0; F < G; F++)
        K.push([(await t.take(2)).getInt16(0), await t.pointer(c)]);
      i(await s(4) === "8BIM", "InvalidImage", "PSD layer");
      let N = await s(4);
      const V = await o() / 255, X = !!await o(), ie = await o();
      t.skip(1);
      const de = await t.u32(), z = t.pos + de, B = {
        ...D,
        id: "layer-" + P,
        channels: [],
        children: [],
        name: "",
        kind: "raster",
        visible: !(ie & 2),
        opacity: V,
        clip: X,
        mode: 0,
        pass: !1
      }, ee = await t.u32(), Ke = t.pos + ee;
      if (ee >= 18) {
        const F = await u(), J = await o() / 255, Z = await o();
        B.mask = {
          ...F,
          outside: J,
          disabled: !!(Z & 2),
          invert: !!(Z & 4),
          linked: !0
        }, Z & 1 && (B.mask.x += D.x, B.mask.y += D.y), Z & 16 && m.issues.push(v("蒙版羽化或浓度未重算"));
      }
      t.seek(Ke), t.skip(await t.u32());
      const Ue = await o();
      B.name = new TextDecoder("windows-1252").decode(await t.bytes(Ue)), t.skip(3 - Ue % 4);
      let Le = 0;
      for (; t.pos + 12 <= z; ) {
        t.skip(4);
        const F = await s(4), J = await t.pointer(c && Pe.includes(F)), Z = t.pos + J + J % 2;
        if (i(Z <= z + 1, "InvalidImage", "PSD " + F), F === "luni") {
          const pe = await t.u32();
          i(
            pe <= 65536 && pe * 2 + 4 <= J,
            "InvalidImage",
            "PSD name"
          ), B.name = new TextDecoder("utf-16be").decode(await t.bytes(pe * 2)).replace(/\0+$/, "");
        } else F === "lsct" || F === "lsdk" ? (Le = await t.u32(), J >= 12 && (t.skip(4), N = await s(4)), B.kind = "group") : F === "TySh" || F === "tySh" ? B.kind = "text" : F === "SoLd" || F === "SoLE" ? B.kind = "smartObject" : F === "iOpa" ? B.opacity *= await o() / 255 : (je.includes(F) || [
          "lrFX",
          "lfx2",
          "vmsk",
          "vsms",
          "SoCo",
          "GdFl",
          "PtFl",
          "FMsk"
        ].includes(F)) && (je.includes(F) && (B.kind = "adjustment"), m.issues.push(v(B.name + " 的 " + F + " 无法完整重算")));
        t.seek(Z);
      }
      i(
        z <= U && t.pos <= z + 1,
        "InvalidImage",
        "PSD layer data"
      ), t.seek(z), B.pass = N === "pass", B.mode = B.pass ? 0 : et.indexOf(N), B.mode < 0 && (m.issues.push(v("未支持 " + N + "，使用普通混合")), B.mode = 0), C.push({ l: B, lengths: K, section: Le });
    }
    const A = [m.layers];
    for (const { l: P, lengths: D, section: G } of C) {
      for (const [K, N] of D) {
        const V = t.pos + N;
        i(V <= U, "InvalidImage", "PSD channel length");
        const X = K === -2 ? P.mask : P;
        N > 2 && X && X.w && X.h && K >= -2 && K < ge[g] && P.channels.push(...await j([K], X.w, X.h, V, !1)), t.seek(V);
      }
      if (G === 3) {
        A.push([]), i(A.length <= 64, "ImageLimit", "PSD groups");
        continue;
      }
      (G === 1 || G === 2) && (i(A.length > 1, "InvalidTree", "PSD"), P.children = A.pop()), A.at(-1).push(P);
    }
    i(A.length === 1, "InvalidTree", "PSD");
  }
  const O = await t.pointer(c), E = t.pos + O;
  if (i(E <= a.size, "InvalidOffset", "PSD layers"), O) {
    const U = await t.pointer(c), L = t.pos + U;
    for (i(L <= E, "InvalidOffset", "PSD layer info"), U && await M(L), t.seek(L), t.pos + 4 <= E && t.skip(await t.u32()); t.pos + 12 <= E; ) {
      t.skip(4);
      const C = await s(4), A = await t.pointer(c && Pe.includes(C)), P = t.pos + A;
      !m.layers.length && ["Lr16", "Lr32", "Layr"].includes(C) && A && await M(P), ["Mt16", "Mt32", "Mtrn"].includes(C) && (y = !0), t.seek(P + (4 - A % 4) % 4);
    }
  }
  if (t.seek(E), k && t.pos + 2 < a.size) {
    const U = Array.from(
      { length: w },
      (L, C) => y && C === ge[g] ? -1 : C
    );
    m.merged = {
      w: l,
      h,
      x: 0,
      y: 0,
      channels: await j(U, l, h, a.size, !0)
    };
  }
  return i(m.merged || m.layers.length, "MissingImage", "PSD"), m.merged || I.push(...m.issues), {
    format: c ? "psb" : "psd",
    pages: [{ ...fe(l, h, new Float32Array()), psd: m }],
    warnings: I,
    source: Ce(a)
  };
}
class Ge {
  constructor(e) {
    this.signal = e;
  }
  signal;
  pages = /* @__PURE__ */ new Map();
  changes = /* @__PURE__ */ new Map();
  register(e, n) {
    this.pages.set(e, new Map(n)), this.changes.set(e, /* @__PURE__ */ new Map());
  }
  page(e) {
    this.signal.throwIfAborted();
    const n = this.changes.get(e);
    return i(n, "UnknownPage", e), n;
  }
  snapshot(e) {
    return Object.fromEntries(this.page(e));
  }
  state(e, n) {
    const t = this.page(e).get(n) ?? this.pages.get(e).get(n);
    i(t, "UnknownLayer", n);
    const { visible: s, opacity: r } = t;
    return this.page(e).get(n) ?? { visible: s, opacity: r, x: 0, y: 0 };
  }
  update(e, n, t) {
    const s = { ...this.state(e, n), ...t }, r = this.pages.get(e).get(n), o = this.page(e);
    s.visible === r.visible && s.opacity === r.opacity && !s.x && !s.y ? o.delete(n) : o.set(n, Object.freeze(s));
  }
  setLayerVisible(e, n, t) {
    i(typeof t == "boolean", "InvalidVisibility", n), this.update(e, n, { visible: t });
  }
  setLayerOpacity(e, n, t) {
    i(
      t >= 0 && t <= 1 && Number.isFinite(t),
      "InvalidOpacity",
      n
    ), this.update(e, n, { opacity: t });
  }
  setLayerOffset(e, n, t, s) {
    i(
      Number.isSafeInteger(t) && Number.isSafeInteger(s),
      "InvalidOffset",
      n
    ), this.update(e, n, { x: t, y: s });
  }
  resetLayerState(e) {
    this.page(e).clear();
  }
  apply(e) {
    const n = this.page(e.id);
    if (!n.size) return e;
    const t = { ...e.layers };
    for (const [s, { x: r, y: o, opacity: u, visible: f }] of n) {
      const c = t[s];
      t[s] = {
        ...c,
        opacity: u,
        visible: f,
        transform: r || o ? [...c.transform, { kind: "affine", matrix: [1, 0, 0, 1, r, o] }] : c.transform
      };
    }
    return { ...e, layers: t };
  }
  clear() {
    this.pages.clear(), this.changes.clear();
  }
}
const Oe = {
  0: 0,
  1: 1,
  3: 3,
  4: 8,
  6: 19,
  7: 10,
  8: 21,
  9: 2,
  10: 7,
  15: 22,
  16: 9,
  17: 4,
  18: 14,
  19: 13,
  23: 12,
  28: 0,
  30: 3,
  31: 8,
  32: 19,
  33: 10,
  34: 21,
  35: 2,
  36: 7,
  41: 22,
  42: 9,
  43: 4,
  44: 14,
  45: 13,
  48: 15,
  49: 17,
  50: 16,
  51: 18,
  52: 20,
  53: 5,
  61: 0
};
async function nt(a, e) {
  const n = new ue(a, e), t = String.fromCharCode(...await n.bytes(14));
  i(/^gimp xcf (file|v\d{3})\0$/.test(t), "InvalidImage", "XCF");
  const s = t[9] === "v" ? Number(t.slice(10, 13)) : 0;
  i(s <= 23, "UnsupportedVersion", t);
  const r = () => n.pointer(s >= 11), o = await n.u32(), u = await n.u32(), f = await n.u32();
  i(
    o && u && o <= 1e7 && u <= 1e7 && f <= 2,
    "InvalidImage",
    "XCF canvas"
  );
  let c = s >= 4 ? await n.u32() : 150;
  s === 4 && (c = [150, 250, 300, 500, 600][c]), (s === 5 || s === 6) && c >= 400 && (c += 100), i(
    [100, 200, 300, 500, 600, 700].includes(c - c % 100) && [0, 50, 75].includes(c % 100),
    "UnsupportedPrecision",
    String(c)
  );
  const w = [];
  function h(x, d) {
    w.push({ code: "ApproximateComposite", location: x, message: d });
  }
  s >= 4 && s < 12 && c >= 200 && h(t, "开发版高精度通道按大端读取");
  const l = { precision: c, compression: 0, size: a.size, layers: [] };
  async function p() {
    const x = /* @__PURE__ */ new Map();
    for (let d = 0; ; d++) {
      const b = await n.u32(), k = await n.u32();
      if (!b) return x;
      if (i(d < 4096, "ImageLimit", "XCF properties"), b === 1) {
        const y = await n.u32();
        i(y <= 256, "InvalidImage", "XCF palette"), l.palette = (await n.bytes(y * 3)).slice();
      } else if (b === 21) {
        const y = n.pos + k;
        for (; n.pos < y; ) {
          const S = await n.u32();
          i(S <= 4096, "InvalidImage", "XCF parasite");
          const j = String.fromCharCode(...await n.bytes(S));
          n.skip(4);
          const M = await n.u32();
          j === "icc-profile\0" ? (i(M <= 16 * 1024 ** 2, "ImageLimit", "ICC"), f === 1 ? (h(j, "灰度 ICC 暂按 sRGB 灰阶显示"), n.skip(M)) : l.profile = (await n.bytes(M)).slice()) : n.skip(M);
        }
        i(n.pos === y, "InvalidImage", "XCF parasite");
      } else [5, 6, 7, 8, 11, 13, 15, 17, 29, 30, 33, 35, 36, 37].includes(b) ? (i(k <= 1024, "InvalidImage", "XCF property"), x.set(b, await n.take(k))) : n.skip(k);
    }
  }
  const g = await p();
  l.compression = g.get(17)?.getUint8(0) ?? 0, i(l.compression <= 2, "UnsupportedCompression", "XCF");
  const m = [];
  for (let x = await r(); x; x = await r())
    i(m.length < 16384, "ImageLimit", "XCF layers"), m.push(x);
  let I = 0;
  async function v(x, d, b, k) {
    n.seek(x), i(
      d && b && await n.u32() === d && await n.u32() === b,
      "InvalidImage",
      "XCF hierarchy"
    );
    const y = await n.u32();
    i(
      y === at(k) * st(c),
      "InvalidImage",
      "XCF bpp"
    ), n.seek(await r()), i(
      await n.u32() === d && await n.u32() === b,
      "InvalidImage",
      "XCF level"
    );
    const S = Math.ceil(d / 64) * Math.ceil(b / 64);
    I += S, i(I <= 4e6, "ImageLimit", "XCF tiles");
    const j = new Float64Array(S + 1);
    for (let M = 0; M < S; M++) {
      const O = await r();
      if (M === 0 && O === 0 && s <= 3)
        return { w: d, h: b, type: k, offsets: new Float64Array() };
      i(
        O > 0 && O < a.size && (M === 0 || O > j[M - 1]),
        "InvalidOffset",
        "XCF tile"
      ), j[M] = O;
    }
    return i(await r() === 0, "InvalidImage", "XCF terminator"), j[S] = a.size, { w: d, h: b, type: k, offsets: j };
  }
  for (const x of m) {
    n.seek(x);
    const d = await n.u32(), b = await n.u32(), k = await n.u32();
    i(k <= 5, "InvalidImage", "XCF type"), n.skip(await n.u32());
    const y = await p(), S = await r(), j = await r(), M = y.get(7)?.getUint32(0) ?? 0, O = Math.abs(y.get(36)?.getInt32(0) ?? (M < 23 ? 2 : 1)), E = Math.abs(y.get(37)?.getInt32(0) ?? O), U = Math.abs(
      y.get(35)?.getInt32(0) ?? (Oe[M] ? 2 : 1)
    ), L = y.get(15), C = y.get(30), A = {
      x: L?.getInt32(0) ?? 0,
      y: L?.getInt32(4) ?? 0,
      visible: y.get(8)?.getUint32(0) !== 0,
      opacity: y.get(33)?.getFloat32(0) ?? (y.get(6)?.getUint32(0) ?? 255) / 255,
      mode: M,
      gamma: O === 2 || O === 4,
      clip: U === 2,
      children: []
    };
    i(
      A.opacity >= 0 && A.opacity <= 1,
      "InvalidImage",
      "XCF opacity"
    );
    let P = l.layers;
    if (C) {
      i(
        C.byteLength % 4 === 0 && C.byteLength <= 128,
        "InvalidTree",
        "XCF"
      );
      for (let D = 0; D + 4 < C.byteLength; D += 4) {
        const G = P[C.getUint32(D)];
        i(G && !G.pixels, "InvalidTree", "XCF"), P = G.children;
      }
    }
    if (P.push(A), s >= 20 && await r() && h(String(x), "未应用 GEGL 图层效果，显示其源像素"), (!(M in Oe) || O === 3 || E !== O || U > 2 || y.has(5) || y.get(13)?.getUint32(0)) && h(String(x), "混合模式、合成空间或蒙版显示为近似值"), y.has(29) || (A.pixels = await v(S, d, b, k)), j && y.get(11)?.getUint32(0) !== 0) {
      n.seek(j);
      const D = await n.u32(), G = await n.u32();
      n.skip(await n.u32()), await p(), A.mask = await v(await r(), D, G, 2);
    }
  }
  return {
    format: "xcf",
    pages: [{ ...fe(o, u, new Float32Array()), xcf: l }],
    source: Ce(a),
    warnings: w
  };
}
function st(a) {
  return [0, 1, 2, 4, 0, 2, 4, 8][Math.floor(a / 100)];
}
function at(a) {
  return (a < 2 ? 3 : 1) + a % 2;
}
const Be = new Map([
  ["normal", "source-over"],
  ["svg:src-over", "source-over"],
  ["burn", "color-burn"],
  ["dodge", "color-dodge"],
  ...[
    "multiply",
    "screen",
    "darken",
    "lighten",
    "overlay",
    "difference",
    "color-burn",
    "color-dodge",
    "hard-light",
    "soft-light",
    "exclusion"
  ].map((a) => [a, a])
]);
function me(a, e) {
  const n = Array.from(a.children).find(
    (t) => t.localName.toLowerCase() === e
  );
  return i(n, "MissingElement", e), n;
}
function _(a, e) {
  const n = a.getAttribute(e);
  return i(n !== null && n.trim().length, "MissingAttribute", e), n;
}
function Y(a, e, n) {
  if (n !== void 0 && !a.hasAttribute(e)) return n;
  const t = Number(_(a, e));
  return i(Number.isFinite(t), "InvalidAttribute", e), t;
}
async function rt(a, e, n) {
  const t = await a.has("stack.xml", e), s = t ? "ora" : "kra", r = (d) => a.read(d, e), o = ve(await r(t ? "stack.xml" : "maindoc.xml")), u = t ? o : me(o, "image");
  i(
    u.localName.toLowerCase() === "image",
    "InvalidDocument",
    s
  );
  const f = Y(u, t ? "w" : "width"), c = Y(u, t ? "h" : "height");
  if (i(
    [f, c].every((d) => Number.isInteger(d) && d > 0 && d <= 65536) && f * c <= 134217728,
    "ImageLimit",
    s
  ), await a.has("mergedimage.png", e)) {
    const d = await r("mergedimage.png");
    i(
      d.length >= 33 && d[0] === 137 && d[1] === 80 && d[2] === 78 && d[3] === 71,
      "InvalidComposite",
      s
    );
    const b = new DataView(d.buffer, d.byteOffset, d.byteLength);
    if (b.getUint32(16) === f && b.getUint32(20) === c)
      return {
        format: s,
        width: f,
        height: c,
        bytes: d.buffer,
        stack: void 0,
        transfer: []
      };
  }
  i(f * c * 4 <= n, "ImageLimit", s);
  const w = [];
  let h = !1, l = 0, p = 0;
  async function g(d) {
    const b = await r(d);
    return l += b.length, i(l <= 512 * 1024 ** 2, "ImageLimit", "layers"), w.push(b.buffer), b;
  }
  async function m(d, b) {
    i(b <= 32, "ImageLimit", "stack");
    const k = [];
    for (const y of Array.from(d.children).reverse()) {
      if (i(++p <= 4096, "ImageLimit", "layers"), t ? y.getAttribute("visibility") === "hidden" : y.getAttribute("visible") === "0")
        continue;
      const S = t ? y.localName : y.getAttribute("nodetype") ?? _(y, "layertype"), j = Y(y, "x", 0), M = Y(y, "y", 0), O = t ? Y(y, "opacity", 1) : Y(y, "opacity") / 255, E = t ? y.getAttribute("composite-op") ?? "svg:src-over" : _(y, "compositeop"), U = Be.get(E) ?? Be.get(E.replace(/^svg:/, ""));
      i(
        U && O >= 0 && O <= 1 && Number.isSafeInteger(j) && Number.isSafeInteger(M),
        "UnsupportedComposite",
        E
      ), i(
        (y.getAttribute("hasmask") !== "1" || S === "paintlayer") && y.getAttribute("passthrough") !== "1" && y.getAttribute("intimeline") !== "1" && y.getAttribute("channelflags")?.includes("0") !== !0,
        "UnsupportedLayer",
        S
      ), !t && (y.getAttribute("hasmask") === "1" || S === "adjustmentlayer") && (h = !0);
      let L;
      if (S === (t ? "stack" : "grouplayer"))
        L = {
          kind: "group",
          children: await m(t ? y : me(y, "layers"), b + 1)
        };
      else if (t && S === "layer")
        L = { kind: "png", data: await g(_(y, "src")) };
      else if (!t && S === "adjustmentlayer") {
        const C = _(u, "name") + "/layers/" + _(y, "filename");
        i(
          U === "source-over" && y.getAttribute("filtername") === "invert" && y.getAttribute("filterversion") === "0",
          "UnsupportedLayer",
          S
        );
        const A = ve(await g(C + ".filterconfig"));
        i(
          A.localName === "filterconfig" && A.getAttribute("name") === "invert",
          "UnsupportedLayer",
          S
        ), L = { kind: "invert", selection: await g(C + ".selection") };
      } else {
        i(
          !t && S === "paintlayer" && !y.children.length,
          "UnsupportedLayer",
          S
        );
        const C = _(u, "name") + "/layers/" + _(y, "filename"), A = C + ".defaultpixel";
        L = {
          kind: "paint",
          mask: y.getAttribute("hasmask") === "1" ? await g(C + ".mask") : void 0,
          space: y.getAttribute("colorspacename") ?? _(u, "colorspacename"),
          data: await g(C),
          fill: await a.has(A, e) ? await g(A) : void 0
        };
      }
      k.push({ x: j, y: M, opacity: O, mode: U, source: L });
    }
    return k;
  }
  const I = Array.from(u.children).find(
    (d) => d.localName === "ProjectionBackgroundColor"
  ), v = I ? Uint8Array.from(atob(_(I, "ColorData")), (d) => d.charCodeAt(0)) : void 0;
  v && i(v.length === 4, "UnsupportedColor", s);
  const x = {
    width: f,
    height: c,
    background: v,
    layers: await m(me(u, t ? "stack" : "layers"), 0),
    legacyEffects: h
  };
  return { format: s, width: f, height: c, stack: x, transfer: w, bytes: void 0 };
}
function it(a) {
  const e = String.fromCharCode(...a.subarray(0, 32));
  if (e.startsWith("")) return "svgz";
  if (/^(?:\xef\xbb\xbf)?\s*</.test(e)) return "svg";
  if (e.startsWith(`PNG\r

`)) return "png";
  if (e.startsWith("ÿØÿ")) return "jpeg";
  if (/^GIF8[79]a/.test(e)) return "gif";
  if (e.startsWith("RIFF") && e.slice(8, 12) === "WEBP") return "webp";
  if (e.startsWith("BM")) return "bmp";
  if (e.startsWith("\0\0\0")) return "ico";
  if (e.slice(4, 8) === "ftyp" && e.includes("avif")) return "avif";
  if (e.slice(4, 8) === "ftyp" && /heic|heix|hevc|hevx|mif1/.test(e))
    return "heif";
  if (e.startsWith(`ÿ
`) || e.startsWith(`\0\0\0\fJXL \r

`))
    return "jxl";
  if (/^(II[*+]\0|MM\0[*+])/.test(e)) return "tiff";
  if (e.startsWith("qoif")) return "qoi";
  if (e.startsWith("v/1")) return "exr";
  if (/^#\?(RADIANCE|RGBE)/.test(e)) return "hdr";
  if (/^P[1-7]\s/.test(e)) return "pnm";
  if (a.length >= 18 && a[1] <= 1 && [1, 2, 3, 9, 10, 11].includes(a[2]) && [8, 15, 16, 24, 32].includes(a[16]) && (a[12] || a[13]) && (a[14] || a[15]))
    return "tga";
  throw new R("UnsupportedFormat", "signature");
}
async function ot(a, e) {
  const n = await createImageBitmap(a, {
    imageOrientation: "from-image"
  });
  try {
    const { width: t, height: s } = n;
    i(t * s * 4 <= e, "ImageLimit", "bitmap");
    const r = new OffscreenCanvas(t, s).getContext("2d", {
      willReadFrequently: !0
    });
    return i(r, "UnsupportedBackend", "OffscreenCanvas"), r.drawImage(n, 0, 0), fe(t, s, r.getImageData(0, 0, t, s).data);
  } finally {
    n.close();
  }
}
async function ct(a, e, n, t) {
  e.throwIfAborted();
  const s = String.fromCharCode(
    ...new Uint8Array(await a.slice(0, 12).arrayBuffer())
  ), r = (c) => Fe("png", c.slice().buffer, e, n);
  if (s.startsWith("CSFCHUNK")) return qe(a, e, n, r);
  if (s.startsWith("\0ÿKA")) return Qe(a, e, r);
  if (s.startsWith("8BPS")) return tt(a, e, n);
  if (s.startsWith("gimp xcf ")) return nt(a, e);
  i(a.size <= 512 * 1024 ** 2, "ImageLimit", "file");
  const o = t ? await rt(t, e, n) : void 0, u = o?.format ?? it(new Uint8Array(await a.slice(0, 64).arrayBuffer()));
  if (e.throwIfAborted(), u === "svg" || u === "svgz")
    return $.open(a, u, e);
  if (u === "jpeg") {
    const c = await ot(
      a.slice(0, a.size, "image/" + u),
      n
    );
    return { format: u, pages: [c] };
  }
  const f = o ? o.bytes : await a.arrayBuffer();
  return e.throwIfAborted(), Fe(u, f, e, n, o);
}
async function Fe(a, e, n, t, s) {
  n.throwIfAborted();
  const r = new Worker(new URL(
    /* @vite-ignore */
    "" + new URL("worker-5UU1cgup.js", import.meta.url).href,
    import.meta.url
  ), {
    type: "module"
  });
  let o;
  try {
    return await new Promise((u, f) => {
      o = () => f(n.reason), n.addEventListener("abort", o, { once: !0 }), r.onerror = (c) => f(new R("WorkerFailed", c.message)), r.onmessage = ({ data: c }) => c.error ? f(new R(c.error, c.location)) : u(c), r.postMessage(
        {
          format: a,
          bytes: e,
          stack: s?.stack,
          width: s?.width,
          height: s?.height,
          budget: Math.min(512 * 1024 ** 2, t)
        },
        e ? [e] : s.transfer
      );
    });
  } finally {
    n.removeEventListener("abort", o), r.terminate();
  }
}
class te {
  constructor(e, n) {
    this.release = n, this.source = e.source;
    const t = e.pages[0].psd;
    if (t?.layers.length) {
      let s = function(o) {
        r.push([o.id, o]), o.children.forEach(s);
      };
      this.tree = t.layers, this.issues = t.merged ? t.issues : [], this.controls = new Ge(this.life.signal);
      const r = [];
      this.tree.forEach(s), this.controls.register("0", r);
    }
    this.format = e.format, this.warnings = e.warnings ?? (e.legacyEffects ? [
      {
        code: "ApproximateComposite",
        location: "maindoc.xml",
        message: "旧版 Krita 蒙版或调整效果为近似显示"
      }
    ] : []), this.quality = e.quality ?? (this.warnings.length ? "partial" : "full"), this.pages = e.pages.map(
      ({ width: s, height: r, plays: o, delays: u }, f) => ({
        width: s,
        height: r,
        id: String(f),
        name: (this.quality === "preview" ? "预览 · " : "") + e.format.toUpperCase() + " · " + s + " × " + r,
        animation: u.length > 1 ? { delays: u, plays: o } : void 0
      })
    );
  }
  release;
  life = new AbortController();
  pages;
  snapshotId = crypto.randomUUID();
  format;
  warnings;
  quality;
  controls;
  tree = [];
  issues = [];
  source;
  async layers(e) {
    this.life.signal.throwIfAborted(), i(
      this.pages.some((t) => t.id === e),
      "UnknownPage",
      e
    );
    const n = (t) => ({
      id: t.id,
      kind: t.kind,
      name: t.name,
      ...this.controls.state(e, t.id),
      children: t.children.map(n)
    });
    return this.tree.map(n);
  }
  async close() {
    this.life.signal.aborted || (this.life.abort(), this.controls?.clear(), this.tree = [], await this.release());
  }
}
const Ne = 1024 ** 2, lt = Uint32Array.from({ length: 256 }, (a, e) => {
  for (let n = 0; n < 8; n++) e = e >>> 1 ^ (e & 1 ? 3988292384 : 0);
  return e;
});
function ut(a) {
  let e = 4294967295;
  for (const n of a) e = e >>> 8 ^ lt[(e ^ n) & 255];
  return ~e >>> 0;
}
function we(a) {
  const e = new DataView(a);
  return {
    u: (n) => e.getUint32(n, !0),
    s: (n) => e.getUint16(n, !0),
    text: (n, t) => re.decode(new Uint8Array(a, n, t))
  };
}
function T(a, e = "ZIP") {
  i(a, "ZipInvalid", e);
}
class se {
  constructor(e, n) {
    this.file = e, this.central = n;
  }
  file;
  central;
  entries = /* @__PURE__ */ new Map();
  static async open(e, n = new AbortController().signal) {
    n.throwIfAborted();
    const t = Math.max(0, e.size - 65557), s = await e.slice(t).arrayBuffer(), { u: r, s: o } = we(s);
    let u = s.byteLength - 22;
    for (; u >= 0 && (r(u) !== 101010256 || u + 22 + o(u + 20) !== s.byteLength); )
      u--;
    T(u >= 0), i(
      !o(u + 4) && !o(u + 6) && o(u + 8) === o(u + 10),
      "ZipUnsupported",
      "split"
    );
    const f = o(u + 10), c = r(u + 12), w = r(u + 16);
    i(
      f !== 65535 && c !== 4294967295 && w !== 4294967295,
      "ZipUnsupported",
      "ZIP64"
    ), i(c <= 64 * Ne, "ZipLimit", "directory"), T(w + c === t + u);
    const h = new se(e, w), l = we(await e.slice(w, w + c).arrayBuffer());
    let p = 0;
    for (let g = 0; g < f; g++) {
      n.throwIfAborted(), T(p + 46 <= c && l.u(p) === 33639248);
      const m = l.s(p + 28), I = p + 46 + m + l.s(p + 30) + l.s(p + 32);
      T(I <= c && m > 0);
      const v = l.text(p + 46, m);
      i(
        !v.includes("\\") && !v.includes(":") && !v.includes("\0") && (v.endsWith("/") ? v.slice(0, -1) : v).split("/").every((S) => S && S !== "." && S !== ".."),
        "UnsafePath",
        v
      ), i(!h.entries.has(v), "ZipDuplicate", v);
      const x = l.s(p + 8), d = l.s(p + 10), b = l.u(p + 20), k = l.u(p + 24), y = l.u(p + 42);
      v.endsWith("/") && T(k === 0, v), i(
        !(x & -2063) && [0, 8].includes(d) && l.s(p + 34) === 0,
        "ZipUnsupported",
        v
      ), i(
        k <= (v.endsWith(".json") ? 32 : v.startsWith("previews/") ? 64 : v.endsWith(".zlib") ? 2 : 256) * Ne,
        "ZipLimit",
        v
      ), T(
        y + 30 + b <= w && (d !== 0 || k === b),
        v
      ), h.entries.set(v, {
        flags: x,
        method: d,
        compressed: b,
        size: k,
        offset: y,
        crc: l.u(p + 16)
      }), p = I;
    }
    return T(p === c), h;
  }
  async has(e, n) {
    return n.throwIfAborted(), this.entries.has(e);
  }
  async read(e, n) {
    n.throwIfAborted();
    const t = this.entries.get(e);
    i(t, "MissingObject", e);
    const s = we(await this.file.slice(t.offset, t.offset + 30).arrayBuffer());
    T(
      s.u(0) === 67324752 && s.s(6) === t.flags && s.s(8) === t.method,
      e
    );
    const r = t.offset + 30, o = r + s.s(26) + s.s(28);
    T(
      o + t.compressed <= this.central && re.decode(await this.file.slice(r, r + s.s(26)).arrayBuffer()) === e,
      e
    ), t.flags & 8 || T(
      s.u(14) === t.crc && s.u(18) === t.compressed && s.u(22) === t.size,
      e
    );
    const u = this.file.slice(o, o + t.compressed), f = t.method === 0 ? new Uint8Array(await u.arrayBuffer()) : await Ze(u, "deflate-raw", t.size, e, n);
    return n.throwIfAborted(), i(ut(f) === t.crc, "CrcMismatch", e), f;
  }
}
const ne = () => ({
  imageBytes: 0,
  glyphUploads: 0,
  layoutHits: 0,
  colorTransforms: 0,
  submissions: 0,
  decodedTiles: 0,
  cacheHits: 0,
  residentBytes: 0,
  cpuBytes: 0,
  gpuBytes: 0,
  sampleBytes: 0,
  blockHits: 0,
  frameHits: 0,
  renderedBlocks: 0,
  predictedBlocks: 0,
  predictionFailures: 0,
  directBlocks: 0,
  peakResident: 0,
  wasmBytes: 0,
  fontBytes: 0,
  transferBytes: 0,
  copiedBytes: 0,
  copyCount: 0,
  copyMs: 0,
  transientBytes: 0,
  inFlightBytes: 0,
  outputBytes: 0,
  colorMs: 0,
  textMs: 0,
  blockEdge: 0
}), ft = "eri.image-graph.v1", ae = (a) => a !== null && typeof a == "object" && !Array.isArray(a);
function ze(a, e, n) {
  i(
    ae(a) && Object.keys(a).length === e.length && e.every((t) => Object.hasOwn(a, t)),
    "InvalidParameters",
    n
  );
}
const Q = [-100, 100], oe = [0, 1], We = {
  invert: {},
  desaturate: { method: [0, 5, !0] },
  posterize: { steps: [2, 255, !0] },
  threshold: { threshold: [0, 255, !0] },
  "brightness-contrast": { brightness: Q, contrast: Q },
  exposure: { ev: [-10, 10] },
  "hue-saturation": { hue: [-180, 180], saturation: Q },
  "color-balance": { red: Q, green: Q, blue: Q },
  levels: { black: oe, white: oe, gamma: [0.1, 10], low: oe, high: oe },
  curves: {}
}, Ve = Object.keys(We);
function Xe(a, e, n) {
  return ze(e, Object.keys(a), n), Object.entries(a).map(([t, [s, r, o]]) => (i(
    Number.isFinite(e[t]) && e[t] >= s && e[t] <= r && (!o || Number.isInteger(e[t])),
    "InvalidParameters",
    n + "." + t
  ), e[t]));
}
function dt(a, e, n, t) {
  const s = Ve.indexOf(a);
  i(s >= 0 && e === 1, "UnsupportedEffect", t);
  let r = [];
  if (a === "curves") {
    ze(n, ["channels"], t);
    const o = n.channels, u = ["rgb", "r", "g", "b"];
    i(
      ae(o) && Object.keys(o).length > 0 && Object.keys(o).every((f) => u.includes(f)),
      "InvalidParameters",
      t
    );
    for (const f of u) {
      if (!Object.hasOwn(o, f)) {
        r.push(0);
        continue;
      }
      const c = o[f];
      i(
        Array.isArray(c) && c.length >= 2 && c.length <= 256,
        "InvalidParameters",
        t
      ), r.push(c.length);
      let w = -1;
      for (const h of c)
        i(
          Array.isArray(h) && h.length === 2 && h.every((l) => Number.isFinite(l) && l >= 0 && l <= 1) && Math.fround(h[0]) > w,
          "InvalidParameters",
          t
        ), w = Math.fround(h[0]), r.push(...h);
    }
  } else
    r = Xe(We[a], n, t), a === "levels" && i(
      Math.fround(n.black) < Math.fround(n.white),
      "InvalidParameters",
      t
    );
  return [2 + r.length, s, ...r];
}
const pt = `@group(0) @binding(0) var<storage,read> pixels:array<vec4f>;
@group(0) @binding(1) var<storage,read> second:array<vec4f>;
@group(0) @binding(2) var<storage,read> ops:array<f32>;
@group(0) @binding(3) var<storage,read_write> result:array<vec4f>;
// COLOR_KERNEL
fn at(x:i32,y:i32)->vec4f{
 let w=i32(ops[0]);let h=i32(ops[1]);
 return pixels[clamp(y,0,h-1)*w+clamp(x,0,w-1)];
}
fn mul(v:vec4f)->vec4f{return vec4f(v.rgb*v.a,v.a);}
fn straight(v:vec4f)->vec4f{
 if(v.a==0.){return vec4f(0);}
 return vec4f(v.rgb/v.a,v.a);
}
fn row(x:i32,y:i32,t:f32)->vec4f{return mix(mul(at(x,y)),mul(at(x+1,y)),t);}
fn kernel(n:u32)->vec4f{
 let code=u32(ops[2]);let w=u32(ops[0]);let x=i32(n%w);let y=i32(n/w);
 if(code==1u){return vec4f(ops[3],ops[4],ops[5],ops[6]);}
 let a=pixels[n];
 switch code{
 case 2,3:{
 if(ops[3]==4.){return vec4f(dot(a.rgb,vec3f(.2126,.7152,.0722)));}
 return vec4f(a[u32(ops[3])]);}
 case 4:{return 1.-a;}
 case 5:{return vec4f(a.rgb,a.a*saturate(second[n].x));}
 case 6,7,8,9:{
 let b=second[n];let t=b.a*ops[3];let s=a.a*(1.-select(t,ops[3],code==6u));
 var c=b.rgb;
 if(code==8u){c*=a.rgb;}
 if(code==9u){c+=a.rgb*(1.-b.rgb);}
 return straight(vec4f(a.rgb*s+mix(b.rgb,c,a.a)*t,t+s));}
 case 10:{return vec4f(select(1.055*pow(max(a.rgb,vec3f(0)),vec3f(1./2.4))-.055,12.92*a.rgb,a.rgb<=vec3f(.0031308)),a.a);}
 case 11:{return vec4f(select(pow(max((a.rgb+.055)/1.055,vec3f(0)),vec3f(2.4)),a.rgb/12.92,a.rgb<=vec3f(.04045)),a.a);}
 case 12,26:{
 var sum=vec4f(0);let r=i32(ops[3]);
 for(var j=-r;j<=r;j++){
 if(code==12u){sum+=mul(at(x+j,y))*ops[4+j+r];}else{sum+=at(x,y+j)*ops[4+j+r];}
 }
 if(code==12u){return sum;}
 return straight(sum);}
 case 13:{
 var sum=vec4f(0);let steps=ops[3];
 for(var k=0;k<=i32(steps);k++){
 let delta=vec2f(ops[4],ops[5])*(f32(k)/steps-.5);
 let q=vec2i(x,y)+vec2i(floor(delta));let t=fract(delta);
 sum+=mix(row(q.x,q.y,t.x),row(q.x,q.y+1,t.x),t.y)/(1.+steps);
 }
 return straight(sum);}
 case 14:{
 let v=mul(at(x-1,y))+mul(at(x+1,y))+mul(at(x,y-1))+mul(at(x,y+1));
 if(v.a==0.||a.a==0.){return a;}
 return vec4f(saturate(a.rgb+(a.rgb-v.rgb/v.a)*ops[3]/100.),a.a);}
 case 15:{
 if(a.a==0.){return a;}
 var sum=vec4f(0);let r=i32(ops[3]);
 for(var j=-r;j<=r;j++){for(var i=-r;i<=r;i++){
 let v=at(x+i,y+j);let d=v-a;
 sum+=mul(v)*exp(-.5*(dot(d,d)/(ops[4]*ops[4])+f32(i*i+j*j)/f32(r*r)));
 }}
 return vec4f(straight(sum).rgb,a.a);}
 default:{if(a.a==0.){return a;}return vec4f(effect(a.rgb,3u),a.a);}
 }
}
@compute @workgroup_size(128)
fn main(@builtin(global_invocation_id) id:vec3u){
 let n=id.x+id.y*65535u*128u;
 if(n<arrayLength(&result)){result[n]=kernel(n);}
}
`, ye = `@group(0) @binding(0) var<storage,read> pixels:array<vec4f>;
@group(0) @binding(1) var<storage,read> ops:array<f32>;
@group(0) @binding(2) var<storage,read_write> result:array<vec4f>;
fn next(i:u32)->u32{return i+1u+2u*u32(ops[i]);}
fn sampleCurve(i:u32,x:f32)->f32{
 let end=next(i);
 if(end==i+1u){return x;}
 if(x<=ops[i+1u]){return ops[i+2u];}
 for(var j=i+3u;j<end;j+=2u){
  if(x<=ops[j]){return mix(ops[j-1u],ops[j+1u],(x-ops[j-2u])/(ops[j]-ops[j-2u]));}
 }
 return ops[end-1u];
}
fn effect(c:vec3f,i:u32)->vec3f{
 let hi=max(c.r,max(c.g,c.b));let lo=min(c.r,min(c.g,c.b));
 let k=i+2u;
 switch u32(ops[i+1u]){
 case 0:{return 1.-c;}
 case 1:{
 let gray=array<f32,6>((hi+lo)*.5,dot(c,vec3f(.2126,.7152,.0722)),dot(c,vec3f(.299,.587,.114)),dot(c,vec3f(1./3.)),lo,hi);
 return vec3f(gray[u32(ops[k])]);}
 case 2:{return floor(c*ops[k]+.5)/ops[k];}
 case 3:{return vec3f(select(0.,1.,floor(dot(c,vec3f(76.5,150.45,28.05))+.5)>ops[k]));}
 case 4:{return (c-.5)*exp2(ops[k+1u]/50.)+.5+ops[k]/100.;}
 case 5:{return c*exp2(ops[k]);}
 case 6:{
 let d=hi-lo;if(d==0.){return c;}
 let h=select(select(4.+(c.r-c.g)/d,2.+(c.b-c.r)/d,c.g==hi),(c.g-c.b)/d,c.r==hi);
 let phase=vec3f(6.,10.,8.)+h+ops[k]/60.;
 return hi-min(hi,d*(1.+ops[k+1u]/100.))*saturate(2.-abs(phase%vec3f(6.)-3.));}
 case 7:{return c+vec3f(ops[k],ops[k+1u],ops[k+2u])/100.;}
 case 8:{return ops[k+3u]+(ops[k+4u]-ops[k+3u])*pow(saturate((c-ops[k])/(ops[k+1u]-ops[k])),vec3f(1./ops[k+2u]));}
 default:{
 let r=next(k);let g=next(r);let b=next(g);
 return vec3f(sampleCurve(r,sampleCurve(k,c.r)),sampleCurve(g,sampleCurve(k,c.g)),sampleCurve(b,sampleCurve(k,c.b))); }
 }
}
@compute @workgroup_size(128)
fn main(@builtin(global_invocation_id) id:vec3u){
 let n=id.x+id.y*65535u*128u;
 if(n>=arrayLength(&pixels)){return;}
 let p=pixels[n];
 if(p.a==0.){result[n]=vec4f(0);return;}
 var c=saturate(p.rgb/p.a);
 for(var i=0u;i<arrayLength(&ops);i+=u32(ops[i])){c=saturate(effect(c,i));}
 result[n]=vec4f(c*p.a,p.a);
}
`, ht = [
  "input.layer",
  "input.color",
  "channel",
  "channel.srgb",
  "invert-mask",
  "mask",
  "mix",
  "over",
  "multiply",
  "screen",
  "to-srgb",
  "to-linear",
  "gaussian-blur",
  "motion-blur",
  "sharpen",
  "denoise",
  ...Ve
];
function le(a, e, n) {
  i(
    ae(a) && Object.keys(a).every((t) => e.includes(t)),
    "GraphNode",
    n
  );
}
function gt(a, e, n) {
  const { id: t, type: s } = a;
  le(a, ["id", "type", "enabled", "version", "parameters", "layerId"], t), i(
    ht.includes(s) && (a.version === void 0 || a.version === 1),
    "UnsupportedNode",
    t
  );
  const r = a.enabled === void 0 ? !0 : a.enabled;
  i(
    typeof r == "boolean" && (r || ![
      "input.layer",
      "input.color",
      "channel",
      "channel.srgb",
      "to-srgb",
      "to-linear"
    ].includes(s)),
    "GraphNode",
    t
  ), i(
    a.layerId === void 0 || s === "input.layer" && typeof a.layerId == "string" && !/^0{8}-0{4}-0{4}-0{4}-0{12}$/.test(a.layerId),
    "GraphLayer",
    t
  );
  const o = {
    id: t,
    type: s,
    enabled: r,
    inputs: { image: "linear" },
    output: "linear",
    args: [],
    links: [],
    pad: [0, 0]
  }, u = a.parameters ?? {}, f = (c) => Xe(c, u, t);
  switch (s) {
    case "input.layer":
      o.layer = a.layerId ?? n, i(
        typeof o.layer == "string" && e[o.layer]?.kind === "raster",
        "GraphLayer",
        t
      ), o.inputs = {}, f({});
      break;
    case "input.color":
      o.inputs = {}, o.args = f({
        red: [0, 64],
        green: [0, 64],
        blue: [0, 64],
        alpha: [0, 1]
      });
      break;
    case "channel":
    case "channel.srgb":
      o.inputs.image = s === "channel" ? "linear" : "srgb", o.output = "mask", o.args = f({ index: [0, 4, !0] });
      break;
    case "invert-mask":
      o.inputs = { mask: "mask" }, o.output = "mask", f({});
      break;
    case "mask":
      o.inputs.mask = "mask", f({});
      break;
    case "mix":
    case "over":
    case "multiply":
    case "screen":
      o.inputs = { base: "linear", top: "linear" }, o.args = f({ opacity: [0, 1] });
      break;
    case "to-srgb":
      o.output = "srgb", f({});
      break;
    case "to-linear":
      o.inputs.image = "srgb", f({});
      break;
    case "gaussian-blur": {
      const [c] = f({ radius: [1, 64, !0] }), w = Array.from(
        { length: 2 * c + 1 },
        (l, p) => Math.exp(-0.5 * ((p - c) / Math.max(0.5, c / 3)) ** 2)
      ), h = w.reduce((l, p) => l + p);
      o.args = [c, ...w.map((l) => l / h)], o.pad = [c, c];
      break;
    }
    case "motion-blur": {
      const [c, w] = f({ distance: [1, 256], angle: [-180, 180] }), h = Math.fround(Math.cos(w * Math.PI / 180) * c), l = Math.fround(Math.sin(w * Math.PI / 180) * c);
      o.args = [Math.ceil(c), h, l], o.pad = [Math.ceil(Math.abs(h) / 2), Math.ceil(Math.abs(l) / 2)];
      break;
    }
    case "sharpen":
      o.args = f({ amount: [0, 300] }), o.pad = [1, 1];
      break;
    case "denoise":
      o.args = f({ radius: [1, 6, !0], threshold: [0.01, 1] }), o.pad = [o.args[0], o.args[0]];
      break;
    default:
      o.args = dt(s, 1, u, t);
  }
  return r || (o.pad = [0, 0]), o;
}
function mt(a, e, n) {
  i(
    ae(a) && a.version === 1 && Array.isArray(a.nodes) && a.nodes.length >= 1 && a.nodes.length <= 128 && Array.isArray(a.connections) && a.connections.length <= 256,
    "GraphLimit",
    n
  ), le(
    a,
    [
      "version",
      "nodes",
      "connections",
      "output",
      "editor",
      "controls",
      "groups"
    ],
    n
  ), i(e[n]?.kind === "raster", "GraphLayer", n);
  const t = /* @__PURE__ */ new Map();
  for (const l of a.nodes)
    i(
      ae(l) && typeof l.id == "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(l.id) && !t.has(l.id),
      "GraphNode",
      l?.id ?? n
    ), t.set(l.id, gt(l, e, n));
  const s = (l, p) => {
    i(
      typeof l == "string" && l.split(".").length === 2,
      "GraphPort",
      String(l)
    );
    const [g, m] = l.split("."), I = t.get(g);
    return i(
      I && (p ? m === (I.output === "mask" ? "mask" : "image") : Object.hasOwn(I.inputs, m)),
      "GraphPort",
      l
    ), { step: I, kind: p ? I.output : I.inputs[m] };
  }, r = /* @__PURE__ */ new Map();
  for (const l of a.connections) {
    i(Array.isArray(l) && l.length === 2, "GraphPort", n);
    const p = s(l[0], !0), g = s(l[1], !1);
    i(
      p.kind === g.kind && !r.has(l[1]),
      "GraphPort",
      l[1]
    ), r.set(l[1], p.step.id);
  }
  const o = s(a.output, !0);
  i(o.kind === "linear", "GraphOutput", a.output);
  const u = [], f = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Map();
  function w(l) {
    if (c.has(l.id)) return c.get(l.id);
    i(!f.has(l.id), "GraphCycle", l.id), f.add(l.id);
    let p = 0, g = 0;
    for (const I of Object.keys(l.inputs)) {
      const v = l.id + "." + I, x = r.get(v);
      i(x, "GraphPort", v), l.links.push(x);
      const [d, b] = w(t.get(x));
      p = Math.max(p, d), g = Math.max(g, b);
    }
    f.delete(l.id), u.push(l);
    const m = [p + l.pad[0], g + l.pad[1]];
    return c.set(l.id, m), m;
  }
  const h = w(o.step);
  i(
    u.length === t.size,
    "UnreachableNode",
    [...t.keys()].find((l) => !c.has(l)) ?? n
  );
  for (const l of ["controls", "groups"]) {
    const p = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Set();
    i(a[l] == null || Array.isArray(a[l]), "GraphNode", l);
    for (const m of a[l] ?? [])
      if (i(
        typeof m?.name == "string" && m.name.trim() && !p.has(m.name),
        "GraphNode",
        l
      ), p.add(m.name), l === "groups") {
        le(m, ["name", "nodes"], m.name), i(
          Array.isArray(m.nodes) && m.nodes.length,
          "GraphNode",
          m.name
        );
        for (const I of m.nodes)
          i(t.has(I) && !g.has(I), "GraphNode", m.name), g.add(I);
      } else {
        le(m, ["name", "node", "parameter"], m.name);
        const I = a.nodes.find((x) => x.id === m.node), v = m.node + "." + m.parameter;
        i(
          I?.parameters && Object.hasOwn(I.parameters, m.parameter) && !g.has(v),
          "GraphNode",
          m.name
        ), g.add(v);
      }
  }
  return {
    steps: u,
    halo: h,
    layers: [...new Set(u.flatMap((l) => l.layer ? [l.layer] : []))]
  };
}
pt.replace(
  "// COLOR_KERNEL",
  ye.slice(ye.indexOf("fn next"), ye.indexOf("@compute"))
);
function De(a) {
  return JSON.stringify(a).replace(
    /[\u007f-\u009f\u2028\u2029\ud800-\udfff\ue000-\uf8ff\ufeff]/g,
    (e) => "\\u" + e.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")
  );
}
function ke(a) {
  if (Array.isArray(a)) return "[" + a.map(ke).join(",") + "]";
  if (a === null) return "null";
  if (typeof a == "object")
    return "{" + Object.keys(a).sort().map((e) => De(e) + ":" + ke(a[e])).join(",") + "}";
  if (typeof a == "string") return De(a);
  if (typeof a == "number") {
    if (Object.is(a, -0)) return "-0";
    if (Math.abs(a) >= 1e17 || Math.abs(a) < 1e-4 && a !== 0)
      return a.toExponential().replace(/e([+-])(\d+)$/, (e, n, t) => "E" + n + t.padStart(2, "0"));
  }
  return JSON.stringify(a);
}
const xe = (a) => Ae(new TextEncoder().encode(ke(a))), Se = (a) => a.blocks.flatMap((e) => [
  e.defaultStyle,
  ...e.styleRuns.map((n) => ({ ...e.defaultStyle, ...n.properties }))
]);
async function wt(a, e, n) {
  const t = a.colorSpace ?? e.colorSpace, s = t.kind === "icc" ? n[t.resourceId].parts[t.part].blobId : null, r = [
    ...new Set(
      Se(a).map((u) => u.fontResourceId).filter(Boolean)
    )
  ].sort(), o = [];
  for (const u of r) {
    const f = n[u];
    f.omittedFontParts ? (i(
      /^[a-f0-9]{64}$/.test(f.fontPreviewSource),
      "InvalidFont",
      u
    ), o.push(f.fontPreviewSource)) : o.push(
      await xe(
        Object.keys(f.parts).sort().map((c) => f.parts[c].blobId)
      )
    );
  }
  return xe({ text: a, colorSpace: t, iccBlob: s, fonts: o });
}
const yt = (a) => JSON.stringify([
  a.fontResourceId,
  a.fontFamily,
  a.fontPostScriptName,
  a.fontFaceIndex ?? 0
]);
async function bt(a, e, n, t, s, r, o = /* @__PURE__ */ new Map()) {
  const u = await wt(e.payload, n, t), f = "previews/text/" + u + ".bin";
  if (await a.source.has(f, s)) return { kind: "preview", path: f };
  const c = {};
  for (const w of Se(e.payload)) {
    const h = yt(w);
    if (o.has(h)) {
      c[h] = o.get(h);
      continue;
    }
    const l = t[w.fontResourceId], p = l?.parts[l.original?.part ?? "font"];
    if (p)
      c[h] = {
        path: Re("blobs", p.blobId, "bin"),
        id: p.blobId,
        length: p.byteLength
      };
    else {
      const g = await r?.(
        {
          family: w.fontFamily,
          postScriptName: w.fontPostScriptName,
          faceIndex: w.fontFaceIndex ?? 0
        },
        s
      );
      i(g?.length, "MissingFont", e.id), c[h] = { bytes: g, id: await Ae(g) };
    }
    o.set(h, c[h]);
  }
  return {
    kind: "live",
    fonts: c,
    layoutKey: await xe([
      u,
      Object.entries(c).map(([w, h]) => [w, h.id])
    ])
  };
}
function vt(a) {
  const e = "./wasm/" + a;
  return new URL(e, import.meta.url);
}
let It;
function Te() {
  return It ??= (async () => {
    const a = await import(
      /* @vite-ignore */
      vt("nanorp-core.js").href
    );
    return (await a.default()).memory, a;
  })();
}
async function _e(a, e, n) {
  const t = await Te();
  try {
    t.validate(a, n);
  } catch (s) {
    throw typeof s == "string" ? new R(s, e) : s;
  }
  return JSON.parse(re.decode(n));
}
async function ce(a, e, n, t) {
  const s = Re(e, n, "json");
  return _e(
    e,
    s,
    await He(await a.read(s, t), n, s)
  );
}
class H {
  constructor(e, n, t) {
    this.source = e, this.snapshotId = n, this.snapshot = t;
  }
  source;
  snapshotId;
  snapshot;
  quality = "full";
  format = "asd";
  pages = [];
  raw = /* @__PURE__ */ new Map();
  life = new AbortController();
  controls = new Ge(this.life.signal);
  static async open(e, {
    branch: n,
    signal: t = new AbortController().signal
  } = {}) {
    const s = e instanceof Blob ? await se.open(e, t) : e, r = (p) => s.read(p + ".json", t).then((g) => _e(p, p + ".json", g)), o = await r("repository"), u = await r("refs"), f = n ?? u.activeBranch, c = u.branches.find((p) => p.name === f);
    i(c, "UnknownBranch", f);
    const w = await ce(s, "commits", c.headCommitId, t), h = await ce(s, "snapshots", w.snapshotId, t);
    i(
      h.projectId === o.projectId,
      "ProjectMismatch",
      w.snapshotId
    );
    const l = new H(s, w.snapshotId, h);
    for (const p of h.pageOrder) {
      const g = await ce(s, "pages", h.pages[p], t);
      i(g.id === p, "InvalidId", p);
      for (const m of Object.values(g.layers))
        m.kind === "raster" && i(
          Object.hasOwn(h.resources, m.payload.sourceResourceId),
          "MissingResource",
          m.id
        );
      l.raw.set(p, g), l.controls.register(p, Object.entries(g.layers)), l.pages.push({
        id: p,
        name: g.metadata.name,
        width: g.canvas.width,
        height: g.canvas.height
      });
    }
    return t.throwIfAborted(), l;
  }
  metadata = /* @__PURE__ */ new Map();
  release = /* @__PURE__ */ new Set();
  onClose(e) {
    this.release.add(e);
  }
  async resource(e, n) {
    i(
      Object.hasOwn(this.snapshot.resources, e),
      "MissingResource",
      e
    ), n.throwIfAborted();
    const t = this.snapshot.resources[e], s = this.metadata.get(t);
    if (s)
      return i(s.id === e, "InvalidId", e), s;
    const r = await ce(
      this.source,
      "resources",
      this.snapshot.resources[e],
      n
    );
    return i(r.id === e, "InvalidId", e), this.metadata.set(t, r), r;
  }
  async layers(e) {
    this.life.signal.throwIfAborted();
    const n = this.raw.get(e);
    i(n, "UnknownPage", e);
    const t = (s) => {
      const { name: r, kind: o, payload: u } = n.layers[s];
      return {
        id: s,
        name: r,
        ...this.controls.state(e, s),
        kind: o,
        children: o === "group" || o === "container" && u.mode === "native" ? u.children.map(t) : []
      };
    };
    return n.rootLayers.map(t);
  }
  async close() {
    this.life.abort(), this.raw.clear(), this.controls.clear(), this.metadata.clear(), await Promise.all(Array.from(this.release, (e) => e())), this.release.clear();
  }
}
class kt {
  constructor(e) {
    this.options = e, this.worker.onerror = (n) => {
      const t = new R("WorkerFailed", n.message);
      this.failed.abort(t), this.life.abort(t), this.worker.terminate(), this.counters = ne();
    };
  }
  options;
  worker = new Worker(new URL(
    /* @vite-ignore */
    "" + new URL("worker-CtdWPAa5.js", import.meta.url).href,
    import.meta.url
  ), {
    type: "module"
  });
  next = 0;
  documentIds = /* @__PURE__ */ new WeakMap();
  nextDocument = 0;
  pending = 0;
  latest = /* @__PURE__ */ new WeakMap();
  sources = /* @__PURE__ */ new WeakMap();
  life = new AbortController();
  failed = new AbortController();
  shutdown;
  counters = ne();
  async release(e) {
    if (this.life.signal.aborted) return;
    const { port1: n, port2: t } = new MessageChannel();
    try {
      await new Promise((s) => {
        const r = () => {
          this.life.signal.removeEventListener("abort", r), s();
        };
        this.life.signal.addEventListener("abort", r, { once: !0 }), n.onmessage = ({ data: o }) => {
          o && (this.counters = ne()), r();
        }, this.worker.postMessage({ release: e, port: t }, [t]);
      });
    } finally {
      n.close();
    }
  }
  async control(e) {
    const { port1: n, port2: t } = new MessageChannel();
    try {
      return await new Promise((s, r) => {
        const o = () => r(this.failed.signal.reason);
        this.failed.signal.addEventListener("abort", o, { once: !0 }), n.onmessage = ({ data: u }) => {
          this.failed.signal.removeEventListener("abort", o), u.error ? r(new R("UnsupportedBackend", u.error)) : s();
        }, this.worker.postMessage(
          { [e]: !0, backend: this.options.backend, port: t },
          [t]
        );
      });
    } finally {
      n.close();
    }
  }
  async open(e, { branch: n, signal: t } = {}) {
    const s = t ? AbortSignal.any([this.life.signal, t]) : this.life.signal;
    if (s.throwIfAborted(), e instanceof Blob) {
      const r = new Uint8Array(await e.slice(0, 4).arrayBuffer()), o = r[0] === 80 && r[1] === 75 ? await se.open(e, s) : void 0;
      if (o && (await o.has("repository.json", s) || !(await o.has("maindoc.xml", s) || await o.has("stack.xml", s))))
        return H.open(o, { branch: n, signal: s });
      i(n === void 0, "UnknownBranch", String(n));
      const u = await ct(
        e,
        s,
        this.options.memoryBudget,
        o
      );
      if (s.throwIfAborted(), u instanceof $) return u;
      const f = ++this.nextDocument, c = new te(u, () => this.release(f));
      return this.documentIds.set(c, f), this.worker.postMessage(
        { install: f, pages: u.pages },
        u.pages.map((w) => w.pixels.buffer)
      ), c;
    }
    return H.open(e, { branch: n, signal: s });
  }
  stats() {
    return { ...this.counters, pendingFrames: this.pending };
  }
  async pixels(e, n) {
    this.pending++;
    try {
      const { width: t, height: s, transform: r } = e.viewport;
      return await this.readFrame(
        {
          ...e,
          viewport: { width: t, height: s, transform: [...r] },
          background: e.background?.slice()
        },
        n
      );
    } finally {
      this.pending--;
    }
  }
  async readFrame(e, n) {
    const t = ++this.next;
    i(
      n === "srgb8" || n === "linear32f",
      "InvalidFormat",
      String(n)
    ), i(
      e.mode === void 0 || e.mode === "strict" || e.mode === "diagnostic",
      "InvalidMode",
      String(e.mode)
    );
    const s = e.document;
    i(
      s instanceof H || s instanceof te || s instanceof $,
      "InvalidDocument",
      "document"
    );
    const r = AbortSignal.any([
      s.life.signal,
      this.life.signal,
      ...e.signal ? [e.signal] : []
    ]);
    r.throwIfAborted(), i(
      !e.background || e.background.length === 4 && e.background.every((d) => Number.isFinite(d) && d >= 0 && d <= 1),
      "InvalidColor",
      "background"
    );
    const o = e.frameIndex === void 0 ? 0 : e.frameIndex;
    if (s instanceof $) {
      i(o === 0, "InvalidFrame", String(o)), i(e.pageId === "0", "UnknownPage", e.pageId);
      const d = s.pixels(e, n === "linear32f"), b = n === "srgb8" && d instanceof Float32Array ? new Uint8ClampedArray((await Te()).display(d).buffer) : d;
      return r.throwIfAborted(), this.counters = { ...ne(), outputBytes: b.byteLength }, {
        data: b,
        frameId: t,
        complete: !0,
        warnings: [],
        width: e.viewport.width,
        height: e.viewport.height
      };
    }
    if (s instanceof te) {
      const d = this.documentIds.get(s);
      i(d, "InvalidDocument", "renderer");
      const b = s.pages.find((j) => j.id === e.pageId);
      i(b, "UnknownPage", e.pageId), i(
        Number.isInteger(o) && o >= 0 && o < (b.animation?.delays.length ?? 1),
        "InvalidFrame",
        String(o)
      );
      const k = s.controls?.snapshot(b.id), y = k && Object.keys(k).length > 0, S = {
        overrides: y ? k : void 0,
        id: b.id,
        frameIndex: o,
        canvas: {
          width: b.width,
          height: b.height,
          colorSpace: { kind: "srgb" }
        },
        layers: {},
        rootLayers: []
      };
      return this.submit(
        e,
        n,
        t,
        r,
        s,
        S,
        {},
        {},
        y ? [...s.warnings, ...s.issues] : s.warnings
      );
    }
    i(o === 0, "InvalidFrame", String(o));
    const u = s.raw.get(e.pageId);
    i(u, "UnknownPage", e.pageId);
    const f = s.controls.apply(u), c = e.mode === "diagnostic" ? structuredClone(f) : f, w = [];
    function h(d, b) {
      if (e.mode !== "diagnostic") throw new R(b, d.id);
      d.visible = !1, w.push({ code: b, location: d.id, message: "无法绘制图层 " + d.id });
    }
    const l = /* @__PURE__ */ Object.create(null), p = /* @__PURE__ */ Object.create(null), g = [], m = /* @__PURE__ */ new Map(), I = /* @__PURE__ */ new Map(), v = (d, b) => {
      for (const k of d) {
        const y = c.layers[k];
        if (!(!y.visible || y.opacity === 0 || y.fillOpacity === 0)) {
          if (!["raster", "group", "text", "vector", "adjustment"].includes(
            y.kind
          ) && !(y.kind === "container" && y.payload.mode === "native")) {
            h(y, "UnsupportedLayer");
            continue;
          }
          g.push(y), I.set(y, b), (y.kind === "group" || y.kind === "container" && y.payload.mode === "native") && v(
            y.payload.children,
            y.kind === "container" ? y.payload.canvas : b
          );
        }
      }
    };
    v(c.rootLayers, c.canvas);
    for (const d of g) {
      const b = d.masks.filter((k) => k.enabled && k.source.kind === "raster").map((k) => k.source.resourceId);
      if (d.kind === "text")
        for (const k of Se(d.payload))
          k.fontResourceId && b.push(k.fontResourceId);
      if (d.kind === "adjustment" && d.payload.effectId === ft) {
        const k = d.payload.target?.layerId, y = mt(d.payload.parameters, c.layers, k);
        for (const S of [k, ...y.layers])
          b.push(c.layers[S].payload.sourceResourceId);
      }
      d.kind === "raster" && b.push(d.payload.sourceResourceId);
      for (const k of b)
        l[k] || (l[k] = await s.resource(k, r));
    }
    const x = [
      c.canvas.colorSpace,
      ...Object.values(l).map((d) => d.raster?.colorSpace),
      ...g.map((d) => d.payload.colorSpace),
      ...g.filter((d) => d.kind === "container" && d.payload.mode === "native").map((d) => d.payload.canvas.colorSpace)
    ];
    for (const d of x)
      d?.kind === "icc" && (l[d.resourceId] = await s.resource(d.resourceId, r));
    for (const d of g)
      if (d.kind === "text")
        try {
          p[d.id] = await bt(
            s,
            d,
            I.get(d),
            l,
            r,
            this.options.fontResolver,
            m
          );
        } catch (b) {
          if (!(b instanceof R && b.code === "MissingFont"))
            throw b;
          h(d, b.code);
        }
    return r.throwIfAborted(), this.submit(
      e,
      n,
      t,
      r,
      s,
      c,
      l,
      p,
      w
    );
  }
  async submit(e, n, t, s, r, o, u, f, c) {
    const { port1: w, port2: h } = new MessageChannel();
    if (r instanceof H && !this.documentIds.has(r)) {
      const g = ++this.nextDocument;
      this.documentIds.set(r, g), this.sources.has(r.source) || this.sources.set(r.source, g), r.onClose(() => this.release(g));
    }
    const l = () => this.worker.postMessage({ cancel: t });
    let p;
    try {
      return {
        data: await new Promise(
          (m, I) => {
            p = () => {
              l(), I(s.reason);
            }, s.addEventListener("abort", p, { once: !0 }), w.onmessage = async ({ data: v }) => {
              if (v.done) {
                v.error ? I(new R(v.error, v.location)) : (this.counters = v.stats, m(v.data));
                return;
              }
              try {
                i(r.source, "InvalidDocument", "resource");
                const x = v.predicting && r instanceof H && !(r.source instanceof se) ? AbortSignal.any([s, AbortSignal.timeout(12)]) : s, d = await r.source.read(v.path, x), b = performance.now(), k = r instanceof te ? d : d.slice();
                w.postMessage(
                  { ticket: v.ticket, bytes: k, ms: performance.now() - b },
                  [k.buffer]
                );
              } catch (x) {
                w.postMessage({
                  ticket: v.ticket,
                  error: x instanceof R ? x.code : "ReadFailed"
                }), v.predicting || (l(), I(x));
              }
            }, this.worker.postMessage(
              {
                id: t,
                documentId: this.documentIds.get(r),
                prefetch: this.options.prefetch,
                sourceId: r instanceof H ? this.sources.get(r.source) : this.documentIds.get(r),
                page: o,
                resources: u,
                texts: f,
                port: h,
                budget: this.options.memoryBudget,
                background: e.background ?? [],
                viewport: e.viewport,
                format: n
              },
              [h]
            );
          }
        ),
        frameId: t,
        complete: c.length === 0,
        warnings: c,
        width: e.viewport.width,
        height: e.viewport.height
      };
    } finally {
      s.removeEventListener("abort", p), w.close();
    }
  }
  async bitmap(e) {
    i(
      e.document instanceof H || e.document instanceof te || e.document instanceof $,
      "InvalidDocument",
      "document"
    );
    const { data: n, width: t, height: s, ...r } = await this.pixels(e, "srgb8"), o = await createImageBitmap(
      new ImageData(n, t, s)
    ), u = AbortSignal.any([
      this.life.signal,
      e.document.life.signal,
      ...e.signal ? [e.signal] : []
    ]);
    return u.aborted && (o.close(), u.throwIfAborted()), { ...r, image: o };
  }
  async render(e) {
    const n = e.target;
    this.latest.get(n)?.abort();
    const t = new AbortController();
    this.latest.set(n, t);
    const s = e.signal ? AbortSignal.any([e.signal, t.signal]) : t.signal, { width: r, height: o, data: u, ...f } = await this.pixels(
      { ...e, signal: s },
      "srgb8"
    );
    if (s.throwIfAborted(), this.life.signal.throwIfAborted(), this.latest.get(n) !== t)
      throw new DOMException("过期帧", "AbortError");
    return n.width !== r && (n.width = r), n.height !== o && (n.height = o), n.getContext("2d").putImageData(
      new ImageData(u, r, o),
      0,
      0
    ), f;
  }
  dispose() {
    return this.shutdown ??= this.stop();
  }
  async stop() {
    if (!this.failed.signal.aborted) {
      this.life.abort();
      try {
        await this.control("dispose");
      } finally {
        this.worker.terminate(), this.counters = ne();
      }
    }
  }
}
const xt = {
  async create(a) {
    i(
      ["cpu", "webgpu"].includes(a.backend),
      "UnsupportedBackend",
      a.backend
    ), i(
      Number.isSafeInteger(a.memoryBudget) && a.memoryBudget > 0 && a.memoryBudget <= 4294967295,
      "InvalidBudget",
      "memoryBudget"
    ), i(
      a.prefetch === void 0 || typeof a.prefetch == "boolean",
      "InvalidOptions",
      "prefetch"
    );
    const e = new kt(a);
    try {
      await e.control("init");
    } catch (n) {
      throw await e.dispose(), n;
    }
    return e;
  }
}, At = xt;
export {
  At as NanoRP
};
