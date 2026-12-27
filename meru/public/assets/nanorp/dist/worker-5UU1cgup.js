class M extends Error {
  constructor(a, e) {
    super(a + " · " + e), this.code = a, this.location = e;
  }
  code;
  location;
}
function d(n, a, e) {
  if (!n) throw new M(a, e);
}
new TextDecoder("utf-8", { fatal: !0 });
function O(n, a, e) {
  return { width: n, height: a, pixels: e, delays: [], plays: 1 };
}
function ee(n, a) {
  const e = new Uint8Array(a);
  let t = 0, i = 0;
  for (; t < n.length; ) {
    const l = n[t++];
    if (l < 32) {
      const r = l + 1;
      d(
        t + r <= n.length && i + r <= a,
        "InvalidLZF",
        "literal"
      ), e.set(n.subarray(t, t + r), i), i += r, t += r;
    } else {
      let r = l >> 5;
      r === 7 && (r += n[t++]), r += 2;
      let c = i - 1 - ((l & 31) << 8) - n[t++];
      d(
        t <= n.length && c >= 0 && i + r <= a,
        "InvalidLZF",
        "reference"
      );
      for (let o = 0; o < r; o++) e[i++] = e[c++];
    }
  }
  return d(i === a, "InvalidLZF", "length"), e;
}
function S({ space: n, data: a, fill: e }, t, i, l, r) {
  const c = n === "GRAYAF32";
  d(
    c || n === "alpha" || n === "grayAlpha" || n === "RGBA" || n === "RGBA16",
    "UnsupportedColor",
    n
  );
  const o = n === "alpha" ? 1 : n === "grayAlpha" ? 2 : n === "RGBA" ? 4 : 8, f = new TextDecoder("ascii", { fatal: !0 });
  let s = 0;
  function U() {
    const h = a.indexOf(10, s);
    d(h >= s && h - s < 128, "InvalidTile", "header");
    const m = f.decode(a.subarray(s, h));
    return s = h + 1, m;
  }
  const D = U(), v = D === "VERSION 2";
  v && d(
    U() === "TILEWIDTH 64" && U() === "TILEHEIGHT 64" && U() === "PIXELSIZE " + o,
    "UnsupportedTile",
    n
  );
  const y = v ? U() : D;
  d(
    (v ? /^DATA \d+$/ : /^\d+$/).test(y),
    "InvalidTile",
    "count"
  );
  const b = Number(y.slice(v ? 5 : 0));
  d(b <= 65536, "ImageLimit", "tiles"), e && d(e.length === o, "InvalidTile", "defaultpixel");
  const p = 4096 * o;
  if (b === 0 && s === a.length && !e?.some((h) => h)) return;
  const x = new ImageData(t, i);
  function A(h, m, w) {
    const I = x.data;
    if (o <= 2)
      I[w + 3] = h.getUint8(m) * (o === 1 ? 1 : h.getUint8(m + 1) / 255);
    else if (c) {
      const g = h.getFloat32(m, !0);
      I[w] = I[w + 1] = I[w + 2] = 255 * (g <= 31308e-7 ? 12.92 * g : 1.055 * g ** (1 / 2.4) - 0.055), I[w + 3] = 255 * h.getFloat32(m + 4, !0);
    } else {
      const g = (_) => o === 4 ? h.getUint8(m + _) : h.getUint16(m + _ * 2, !0) / 257;
      I[w] = g(2), I[w + 1] = g(1), I[w + 2] = g(0), I[w + 3] = g(3);
    }
  }
  if (e?.some((h) => h)) {
    A(new DataView(e.buffer, e.byteOffset, e.length), 0, 0);
    const h = new Uint32Array(x.data.buffer);
    h.fill(h[0]);
  }
  for (let h = 0; h < b; h++) {
    const m = U().split(","), [w, I, , g] = m.map(Number);
    d(
      m.length === 4 && [w, I, g].every(Number.isSafeInteger) && g > 0 && g <= p + 1,
      "InvalidTile",
      "geometry"
    );
    let _;
    if (v) {
      d(
        m[2] === "LZF" && s + g <= a.length,
        "InvalidTile",
        "LZF"
      );
      const F = a.subarray(s, s + g);
      if (s += g, d(F[0] === 0 || F[0] === 1, "InvalidTile", "flag"), F[0] === 0) _ = F.subarray(1);
      else {
        const u = ee(F.subarray(1), p);
        _ = new Uint8Array(p);
        for (let L = 0; L < o; L++)
          for (let C = 0; C < 4096; C++) _[C * o + L] = u[L * 4096 + C];
      }
    } else
      d(m[2] === "64" && g === 64, "InvalidTile", "legacy"), _ = a.subarray(s, s + p), s += p;
    d(_.length === p, "InvalidTile", "length");
    const P = new DataView(_.buffer, _.byteOffset, _.length), j = l + w, V = r + I;
    for (let F = Math.max(0, -V); F < Math.min(64, i - V); F++)
      for (let u = Math.max(0, -j); u < Math.min(64, t - j); u++)
        A(P, (F * 64 + u) * o, ((V + F) * t + j + u) * 4);
  }
  return d(s === a.length, "InvalidTile", "trailing"), x;
}
async function te(n, a, e) {
  const { width: t, height: i, background: l } = n, r = t * i * 4;
  async function c(f, s, U, D) {
    d(r * (1 + D) <= a, "ImageLimit", "groups");
    const v = new OffscreenCanvas(t, i), y = v.getContext("2d", { willReadFrequently: !0 });
    if (d(y, "UnsupportedBackend", "Canvas 2D"), !D && l) {
      const [b, p, x, A] = l;
      y.fillStyle = "rgba(" + [x, p, b, A / 255].join(",") + ")", y.fillRect(0, 0, t, i);
    }
    for (const b of f) {
      const p = b.source, x = s + b.x, A = U + b.y;
      if (y.globalAlpha = b.opacity, y.globalCompositeOperation = b.mode, p.kind === "invert") {
        const h = S(
          { data: p.selection, space: "alpha" },
          t,
          i,
          x,
          A
        );
        if (!h) continue;
        const m = y.getImageData(0, 0, t, i);
        for (let w = 0; w < m.data.length; w += 4) {
          const I = h.data[w + 3] * b.opacity / 255;
          for (let g = w; g < w + 3; g++)
            m.data[g] += I * (255 - 2 * m.data[g]);
        }
        y.putImageData(m, 0, 0);
      } else if (p.kind === "group") {
        const h = await c(p.children, x, A, D + 1);
        y.drawImage(h, 0, 0), h.width = 0;
      } else {
        const h = p.kind === "png" ? await e(p.data, a) : S(p, t, i, x, A);
        if (!h) continue;
        if (p.kind === "paint" && p.mask) {
          const I = S(
            { data: p.mask, space: "grayAlpha" },
            t,
            i,
            x,
            A
          );
          if (!I) continue;
          for (let g = 3; g < h.data.length; g += 4)
            h.data[g] *= I.data[g] / 255;
        }
        if (f.length === 1 && b.mode === "source-over" && b.opacity === 1 && !l) {
          y.putImageData(
            h,
            p.kind === "png" ? x : 0,
            p.kind === "png" ? A : 0
          );
          continue;
        }
        const m = new OffscreenCanvas(h.width, h.height), w = m.getContext("2d");
        d(w, "UnsupportedBackend", "Canvas 2D"), w.putImageData(h, 0, 0), y.drawImage(m, p.kind === "png" ? x : 0, p.kind === "png" ? A : 0), m.width = 0;
      }
    }
    return v;
  }
  const o = await c(n.layers, 0, 0, 0);
  return O(
    t,
    i,
    o.getContext("2d").getImageData(0, 0, t, i).data
  );
}
function Y(n) {
  const a = new Uint8Array(n.reduce((t, i) => t + i.length, 0));
  let e = 0;
  for (const t of n)
    a.set(t, e), e += t.length;
  return a;
}
function G(n, a) {
  const e = Y([new Uint8Array(8), ...a]);
  return new DataView(e.buffer).setUint32(0, e.length), e.set(new TextEncoder().encode(n), 4), e;
}
function ne(n, a) {
  const e = new Uint8Array(n), t = new DataView(n);
  function i(u, L) {
    const C = [];
    for (; u < L; ) {
      d(
        u + 8 <= L && C.length < 16384,
        "InvalidBox",
        "BMFF"
      );
      const H = String.fromCharCode(...e.subarray(u + 4, u + 8)), k = t.getUint32(u), B = k === 1 ? Number(t.getBigUint64(u + 8)) : k === 0 ? L - u : k, T = u + (k === 1 ? 16 : 8);
      d(
        u + B <= L && T <= u + B,
        "InvalidBox",
        H
      ), C.push({ start: u, body: T, end: u + B, tag: H }), u += B;
    }
    return C;
  }
  const l = { bytes: n, profile: new Uint8Array() }, r = i(0, e.length), c = r.find((u) => u.tag === "meta");
  if (!c) return l;
  const o = i(c.body + 4, c.end), f = o.find((u) => u.tag === "iprp"), s = o.find((u) => u.tag === "pitm");
  if (!f || !s) return l;
  const U = e[s.body] === 0 ? t.getUint16(s.body + 4) : t.getUint32(s.body + 4), D = i(f.body, f.end), v = D.find((u) => u.tag === "ipco"), y = D.find((u) => u.tag === "ipma");
  if (!v || !y) return l;
  const b = i(v.body, v.end), p = a && !b.some((u) => u.tag === "pixi"), x = t.getUint32(y.body), A = x & 1, h = x >>> 24, m = t.getUint32(y.body + 4);
  d(m <= 16384, "ImageLimit", "ipma");
  const w = [e.subarray(y.body, y.body + 8)], I = [];
  let g = y.body + 8, _ = l.profile;
  for (let u = 0; u < m; u++) {
    const L = g, C = h ? t.getUint32(g) : t.getUint16(g);
    g += h ? 4 : 2;
    const H = e[g++];
    d(g + H * (A + 1) <= y.end, "InvalidBox", "ipma");
    let k;
    for (let q = 0; q < H; q++) {
      const $ = A ? t.getUint16(g) & 32767 : e[g] & 127;
      if (g += A + 1, !$) continue;
      const E = b[$ - 1];
      if (d(E, "InvalidBox", "ipco"), C === U && E.tag === "colr" && E.end >= E.body + 4 && ["prof", "rICC"].includes(
        String.fromCharCode(...e.subarray(E.body, E.body + 4))
      ) && (_ = e.subarray(E.body + 4, E.end)), p && E.tag === "av1C") {
        d(E.end - E.body >= 4, "InvalidBox", "av1C");
        const N = e[E.body + 2], Q = N & 64 ? N & 32 ? 12 : 10 : 8, W = N & 16 ? 1 : 3;
        k = G("pixi", [
          new Uint8Array([0, 0, 0, 0, W]),
          new Uint8Array(W).fill(Q)
        ]);
      }
    }
    if (!k) {
      w.push(e.subarray(L, g));
      continue;
    }
    const B = e.slice(L, g), T = b.length + I.length + 1;
    d(H < 255 && T <= (A ? 32767 : 127), "ImageLimit", "pixi"), B[h ? 4 : 2]++, w.push(
      B,
      A ? new Uint8Array([T >> 8, T & 255]) : new Uint8Array([T])
    ), I.push(k);
  }
  if (!I.length) return { bytes: n, profile: _ };
  d(
    g === y.end && t.getUint32(r.at(-1).start) !== 0,
    "InvalidBox",
    "AVIF"
  );
  const P = /* @__PURE__ */ new Map(), j = (u) => P.get(u) ?? e.subarray(u.start, u.end);
  P.set(
    v,
    G("ipco", [e.subarray(v.body, v.end), ...I])
  ), P.set(y, G("ipma", w)), P.set(f, G("iprp", D.map(j)));
  const V = G("meta", [
    e.subarray(c.body, c.body + 4),
    ...o.map(j)
  ]), F = Y([e, V]);
  return F.set([102, 114, 101, 101], c.start + 4), { bytes: F.buffer, profile: _ };
}
function R(n) {
  const a = "./wasm/" + n;
  return new URL(a, import.meta.url);
}
async function ie(n, a) {
  const { default: e } = await import(
    /* @vite-ignore */
    R("heif.mjs").href
  ), t = await e(), i = new t.HeifDecoder(), l = i.decode(n);
  try {
    const r = l.find(
      (s) => s.is_primary()
    );
    d(r, "DecodeFailed", "HEIF primary");
    const c = r.get_width(), o = r.get_height();
    d(
      c > 0 && o > 0 && c * o * 16 <= a,
      "ImageLimit",
      "HEIF"
    );
    const f = await t.heif_js_decode_image2(
      r.handle,
      t.heif_colorspace.heif_colorspace_RGB,
      t.heif_chroma.heif_chroma_interleaved_RRGGBBAA_LE
    );
    d(f && !f.code, "DecodeFailed", "HEIF RGBA");
    try {
      const [s] = f.channels;
      d(
        s.width === c && s.height === o && s.stride >= c * 8 && s.data.byteLength >= s.stride * o && s.bits_per_pixel >= 8 && s.bits_per_pixel <= 16,
        "DecodeFailed",
        "HEIF plane"
      );
      const U = new DataView(
        s.data.buffer,
        s.data.byteOffset,
        s.data.byteLength
      ), D = new Float32Array(c * o * 4), v = 2 ** s.bits_per_pixel - 1;
      for (let y = 0; y < o; y++)
        for (let b = 0; b < c * 4; b++)
          D[y * c * 4 + b] = U.getUint16(s.stride * y + b * 2, !0) / v;
      return { width: c, height: o, pixels: D };
    } finally {
      t.heif_image_release(f.image);
    }
  } finally {
    for (const r of l) r.free();
    i.decoder && t.heif_context_free(i.decoder);
  }
}
async function ae(n, a) {
  const { default: e } = await import(
    /* @vite-ignore */
    R("avif_dec.js").href
  ), i = (await e()).decode(n, 16);
  d(i, "DecodeFailed", "AVIF");
  const { width: l, height: r, data: c } = i;
  return d(l * r * 16 <= a, "ImageLimit", "AVIF"), d(
    c instanceof Uint16Array && c.length === l * r * 4,
    "DecodeFailed",
    "AVIF plane"
  ), { width: l, height: r, pixels: Float32Array.from(c, (o) => o / 65535) };
}
const re = { id: "srgb", linear: !0 }, X = (n) => n.id + (n.linear ? "/linear" : "/encoded");
class Z {
  constructor(a) {
    this.lib = a;
  }
  lib;
  handles = /* @__PURE__ */ new Map();
  static async open() {
    const e = await import(
      /* @vite-ignore */
      R("nanorp-color.mjs").href
    );
    return new Z(await e.default());
  }
  get memoryBytes() {
    return this.lib.HEAPU8.buffer.byteLength;
  }
  get live() {
    return this.lib._active();
  }
  transform(a, e) {
    const t = X(a) + ">" + X(e), i = this.handles.get(t);
    if (i !== void 0) return i;
    const l = this.lib, r = [];
    try {
      for (const o of [a, e]) {
        const f = o.bytes?.length ?? 0;
        d(o.id === "srgb" || f > 0, "MissingProfile", o.id);
        const s = f ? l._malloc(f) : 0;
        r.push(s, f, Number(o.linear)), f && l.HEAPU8.set(o.bytes, s);
      }
      const c = l._createTransform(...r);
      if (!c)
        throw new M(
          l._lastError() === 2 ? "UnsupportedProfile" : "InvalidProfile",
          t
        );
      if (this.handles.size === 32) {
        const [o, f] = this.handles.entries().next().value;
        l._release(f), this.handles.delete(o);
      }
      return this.handles.set(t, c), c;
    } finally {
      for (let c = 0; c < r.length; c += 3) l._free(r[c]);
    }
  }
  convert(a, e, t, i = !1) {
    d(t.length % 4 === 0, "LengthMismatch", "RGBA");
    const l = this.transform(a, e), r = this.lib, c = r._malloc(t.byteLength);
    try {
      const o = t.slice();
      if (i)
        for (let f = 0; f < o.length; f += 4) {
          const s = t[f + 3];
          for (let U = 0; U < 3; U++) o[f + U] = s ? t[f + U] / s : 0;
        }
      if (r.HEAPU8.set(new Uint8Array(o.buffer), c), r._convert(l, c, t.length / 4), new Uint8Array(o.buffer).set(r.HEAPU8.subarray(c, c + t.byteLength)), i)
        for (let f = 0; f < o.length; f += 4)
          for (let s = 0; s < 3; s++) o[f + s] *= o[f + 3];
      return o;
    } finally {
      r._free(c);
    }
  }
  importPixels(a, e, t) {
    const i = this.lib, l = "import/" + a;
    let r = this.handles.get(l);
    if (!r) {
      const o = e?.length ?? 0, f = o ? i._malloc(o) : 0;
      try {
        e && i.HEAPU8.set(e, f);
        const s = i._importProfile(f, o, a);
        d(s, "InvalidProfile", l), this.handles.set(l, s), r = s;
      } finally {
        i._free(f);
      }
    }
    const c = i._malloc(t.byteLength);
    try {
      const o = new Uint8Array(
        t.buffer,
        t.byteOffset,
        t.byteLength
      );
      i.HEAPU8.set(o, c), i._convert(r, c, t.length / 4), o.set(i.HEAPU8.subarray(c, c + t.byteLength));
    } finally {
      i._free(c);
    }
  }
  dispose() {
    for (const a of this.handles.values()) this.lib._release(a);
    this.handles.clear();
  }
}
async function z(n, a, e) {
  if (!a.length && !(n instanceof Float32Array)) return n;
  d(n.length * 4 <= e, "ImageLimit", "color");
  let t = n instanceof Float32Array ? n : Float32Array.from(n, (i) => i / 255);
  if (a.length) {
    const i = await Z.open();
    try {
      t = i.convert(
        { id: "image", linear: !1, bytes: a },
        re,
        t
      );
    } finally {
      i.dispose();
    }
  }
  for (let i = 0; i < t.length; i += 4)
    for (let l = i; l < i + 3; l++) {
      const r = t[l];
      t[l] = t[i + 3] * (a.length ? r : r <= 0.04045 ? r / 12.92 : ((r + 0.055) / 1.055) ** 2.4);
    }
  return t;
}
async function J(n, a) {
  const e = await import(
    /* @vite-ignore */
    R("nanorp-images.js").href
  );
  if (await e.default(), n[0] === 137 && n.length >= 33) {
    const t = new DataView(n.buffer, n.byteOffset, n.length), i = t.getUint32(16), l = t.getUint32(20);
    if (i * l * 4 > Math.min(128 * 1024 ** 2, a)) {
      const r = e.png_runs(n, a);
      if (r.length)
        return {
          ...O(i, l, new Uint8ClampedArray(r.buffer)),
          runs: !0
        };
    }
  }
  return K(e.read(n, a), a);
}
async function K(n, a) {
  try {
    const { width: e, height: t, plays: i } = n, l = Array.from(n.delays()), r = n.high();
    if (n.hdr) {
      d(r.length === e * t * 4, "DecodeFailed", "HDR");
      for (let o = 0; o < r.length; o += 4) {
        const f = r[o + 3];
        d(f >= 0 && f <= 1, "InvalidPixel", "alpha");
        for (let s = o; s < o + 3; s++)
          d(Number.isFinite(r[s]), "InvalidPixel", "HDR"), r[s] *= f;
      }
      return { ...O(e, t, r), hdr: !0 };
    }
    const c = await z(
      r.length ? r : new Uint8ClampedArray(n.bytes().buffer),
      n.profile(),
      a
    );
    return { width: e, height: t, plays: i, delays: l, pixels: c };
  } finally {
    n.free();
  }
}
function oe(n, a) {
  const e = new DataView(n.buffer, n.byteOffset, n.length), t = e.getUint16(4, !0);
  d(
    t > 0 && t <= 256 && 6 + 16 * t <= n.length,
    "InvalidIcon",
    "directory"
  );
  let i = 0;
  return Array.from({ length: t }, (l, r) => {
    const c = 6 + 16 * r, o = e.getUint32(c + 8, !0), f = e.getUint32(c + 12, !0);
    i += o, d(
      i <= a && f >= 6 + 16 * t && f + o <= n.length,
      "InvalidIcon",
      String(r)
    );
    const s = new Uint8Array(22 + o);
    return s.set([0, 0, 1, 0, 1, 0]), s.set(n.subarray(c, c + 16), 6), new DataView(s.buffer).setUint32(18, 22, !0), s.set(n.subarray(f, f + o), 22), s;
  });
}
async function se(n, a, e) {
  const t = new Uint8Array(n), i = [];
  if (e === "avif" || e === "heif") {
    const l = ne(n, e === "avif"), { width: r, height: c, pixels: o } = e === "avif" ? await ae(l.bytes, a) : await ie(t, a);
    return {
      format: e,
      pages: [O(r, c, await z(o, l.profile, a))]
    };
  }
  if (["tiff", "jxl", "pnm", "qoi", "exr", "tga", "hdr"].includes(e)) {
    const l = await import(
      /* @vite-ignore */
      R("nanorp-pro.js").href
    );
    await l.default();
    for (const r of l.professional(t, e, a)) {
      const c = await K(r, a);
      i.push(c), a -= c.pixels.byteLength;
    }
    return { format: e, pages: i };
  }
  for (const l of e === "ico" ? oe(t, a) : [t]) {
    const r = await J(l, a);
    i.push(r), a -= r.pixels.byteLength;
  }
  return e === "ico" && i.sort((l, r) => r.width * r.height - l.width * l.height), {
    format: e === "png" && i[0].delays.length > 1 ? "apng" : e,
    pages: i
  };
}
self.onmessage = async ({ data: n }) => {
  try {
    const a = n.stack ? {
      format: n.format,
      legacyEffects: n.stack.legacyEffects,
      pages: [
        await te(n.stack, n.budget, async (e, t) => {
          d(
            e[0] === 137 && e[1] === 80 && e[2] === 78 && e[3] === 71,
            "InvalidLayer",
            "PNG"
          );
          const i = await J(e, t);
          if (d(
            !i.runs && i.delays.length <= 1,
            "InvalidLayer",
            "APNG"
          ), i.pixels instanceof Uint8ClampedArray)
            return new ImageData(
              i.pixels,
              i.width,
              i.height
            );
          const l = await import(
            /* @vite-ignore */
            R("nanorp-core.js").href
          );
          return await l.default(), new ImageData(
            new Uint8ClampedArray(
              l.display(i.pixels).buffer
            ),
            i.width,
            i.height
          );
        })
      ]
    } : await se(n.bytes, n.budget, n.format);
    if (n.width !== void 0) {
      const [e] = a.pages;
      d(
        e.width === n.width && e.height === n.height && e.delays.length <= 1,
        "InvalidComposite",
        n.format
      );
    }
    self.postMessage(a, {
      transfer: a.pages.map((e) => e.pixels.buffer)
    });
  } catch (a) {
    self.postMessage({
      error: a instanceof M ? a.code : a === "ImageLimit" ? "ImageLimit" : "DecodeFailed",
      location: a instanceof M ? a.location : String(a)
    });
  }
};
