class Y extends Error {
  constructor(t, e) {
    super(t + " · " + e), this.code = t, this.location = e;
  }
  code;
  location;
}
function E(n, t, e) {
  if (!n) throw new Y(t, e);
}
const Tn = new TextDecoder("utf-8", { fatal: !0 });
async function Bn(n) {
  const t = await crypto.subtle.digest(
    "SHA-256",
    n
  );
  return Array.from(
    new Uint8Array(t),
    (e) => e.toString(16).padStart(2, "0")
  ).join("");
}
async function Ke(n, t, e) {
  return E(await Bn(n) === t, "DigestMismatch", e), n;
}
function ft(n, t, e) {
  return E(/^[0-9a-f]{64}$/.test(t), "InvalidId", n), "objects/" + n + "/" + t + "." + e;
}
async function On(n, t, e, i, r) {
  const c = (n instanceof Blob ? n.stream() : new ReadableStream({
    start(a) {
      a.enqueue(n), a.close();
    }
  })).pipeThrough(new DecompressionStream(t), { signal: r }).getReader(), l = new Uint8Array(e);
  let f = 0;
  try {
    for (; ; ) {
      const { done: a, value: o } = await c.read();
      if (a) break;
      if (f + o.length > e)
        throw await c.cancel(), new Y("LengthMismatch", i);
      l.set(o, f), f += o.length;
    }
  } catch (a) {
    throw r.throwIfAborted(), a instanceof TypeError ? new Y("InvalidCompression", i) : a;
  }
  return E(f === e, "LengthMismatch", i), l;
}
"norm diss dark mul_ idiv lbrn dkCl lite scrn div_ lddg lgCl over sLit hLit vLit lLit pLit hMix diff smud fsub fdiv hue_ sat_ colr lum_".split(" ").map((n) => n.replace("_", " "));
const kt = {
  1: 1,
  2: 1,
  3: 3,
  4: 4,
  9: 3
};
function Mt(n, t, e, i, r, s) {
  const { pixels: c, width: l, height: f } = n, a = c instanceof Float32Array ? new Float32Array(r * s * 4) : new Uint8ClampedArray(r * s * 4), o = Math.max(0, e), w = Math.min(l, e + r);
  if (w <= o) return a;
  if (n.runs) {
    const p = new Uint32Array(c.buffer), d = new Uint32Array(a.buffer);
    for (let g = Math.max(0, i); g < Math.min(f, i + s); g++) {
      const u = (g - i) * r - e;
      let h = p[g], m = p[g + 1];
      for (; h < m; ) {
        const y = h + 2 * Math.floor((m - h) / 4);
        p[y] <= o ? h = y + 2 : m = y;
      }
      let v = o;
      for (let y = h; v < w; y += 2) {
        const b = Math.min(p[y], w);
        d.fill(p[y + 1], u + v, u + b), v = b;
      }
    }
    return a;
  }
  for (let p = Math.max(0, i); p < Math.min(f, i + s); p++) {
    const d = ((f * t + p) * l + o) * 4;
    a.set(
      c.subarray(d, d + (w - o) * 4),
      ((p - i) * r + o - e) * 4
    );
  }
  return a;
}
const be = Float32Array.from(
  { length: 256 },
  (n, t) => t <= 10 ? t / 3294.6 : ((t / 255 + 0.055) / 1.055) ** 2.4
);
function mt(n) {
  if (n instanceof Float32Array) return n;
  const t = new Float32Array(n.length);
  for (let e = 0; e < n.length; e += 4) {
    const i = n[e + 3] / 255;
    t[e] = be[n[e]] * i, t[e + 1] = be[n[e + 1]] * i, t[e + 2] = be[n[e + 2]] * i, t[e + 3] = i;
  }
  return t;
}
function we(n) {
  let t = n.length;
  for (; --t >= 0; )
    n[t] = 0;
}
const jn = 3, Dn = 258, cn = 29, Ln = 256, Fn = Ln + 1 + cn, ln = 30, Gn = 512, Nn = new Array((Fn + 2) * 2);
we(Nn);
const zn = new Array(ln * 2);
we(zn);
const Hn = new Array(Gn);
we(Hn);
const Zn = new Array(Dn - jn + 1);
we(Zn);
const $n = new Array(cn);
we($n);
const Yn = new Array(ln);
we(Yn);
const Kn = (n, t, e, i) => {
  let r = n & 65535 | 0, s = n >>> 16 & 65535 | 0, c = 0;
  for (; e !== 0; ) {
    c = e > 2e3 ? 2e3 : e, e -= c;
    do
      r = r + t[i++] | 0, s = s + r | 0;
    while (--c);
    r %= 65521, s %= 65521;
  }
  return r | s << 16 | 0;
};
var ht = Kn;
const Vn = () => {
  let n, t = [];
  for (var e = 0; e < 256; e++) {
    n = e;
    for (var i = 0; i < 8; i++)
      n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    t[e] = n;
  }
  return t;
}, Wn = new Uint32Array(Vn()), Xn = (n, t, e, i) => {
  const r = Wn, s = i + e;
  n ^= -1;
  for (let c = i; c < s; c++)
    n = n >>> 8 ^ r[(n ^ t[c]) & 255];
  return n ^ -1;
};
var ae = Xn, At = {
  2: "need dictionary",
  /* Z_NEED_DICT       2  */
  1: "stream end",
  /* Z_STREAM_END      1  */
  0: "",
  /* Z_OK              0  */
  "-1": "file error",
  /* Z_ERRNO         (-1) */
  "-2": "stream error",
  /* Z_STREAM_ERROR  (-2) */
  "-3": "data error",
  /* Z_DATA_ERROR    (-3) */
  "-4": "insufficient memory",
  /* Z_MEM_ERROR     (-4) */
  "-5": "buffer error",
  /* Z_BUF_ERROR     (-5) */
  "-6": "incompatible version"
  /* Z_VERSION_ERROR (-6) */
}, fn = {
  /* Allowed flush values; see deflate() and inflate() below for details */
  Z_NO_FLUSH: 0,
  Z_FINISH: 4,
  Z_BLOCK: 5,
  Z_TREES: 6,
  /* Return codes for the compression/decompression functions. Negative values
  * are errors, positive values are used for special but normal events.
  */
  Z_OK: 0,
  Z_STREAM_END: 1,
  Z_NEED_DICT: 2,
  Z_STREAM_ERROR: -2,
  Z_DATA_ERROR: -3,
  Z_MEM_ERROR: -4,
  Z_BUF_ERROR: -5,
  /* The deflate compression method */
  Z_DEFLATED: 8
  //Z_NULL:                 null // Use -1 or null inline, depending on var type
};
const Jn = (n, t) => Object.prototype.hasOwnProperty.call(n, t);
var qn = function(n) {
  const t = Array.prototype.slice.call(arguments, 1);
  for (; t.length; ) {
    const e = t.shift();
    if (e) {
      if (typeof e != "object")
        throw new TypeError(e + "must be non-object");
      for (const i in e)
        Jn(e, i) && (n[i] = e[i]);
    }
  }
  return n;
}, Qn = (n) => {
  let t = 0;
  for (let i = 0, r = n.length; i < r; i++)
    t += n[i].length;
  const e = new Uint8Array(t);
  for (let i = 0, r = 0, s = n.length; i < s; i++) {
    let c = n[i];
    e.set(c, r), r += c.length;
  }
  return e;
}, hn = {
  assign: qn,
  flattenChunks: Qn
};
let un = !0;
try {
  String.fromCharCode.apply(null, new Uint8Array(1));
} catch {
  un = !1;
}
const Se = new Uint8Array(256);
for (let n = 0; n < 256; n++)
  Se[n] = n >= 252 ? 6 : n >= 248 ? 5 : n >= 240 ? 4 : n >= 224 ? 3 : n >= 192 ? 2 : 1;
Se[254] = Se[254] = 1;
var ei = (n) => {
  if (typeof TextEncoder == "function" && TextEncoder.prototype.encode)
    return new TextEncoder().encode(n);
  let t, e, i, r, s, c = n.length, l = 0;
  for (r = 0; r < c; r++)
    e = n.charCodeAt(r), (e & 64512) === 55296 && r + 1 < c && (i = n.charCodeAt(r + 1), (i & 64512) === 56320 && (e = 65536 + (e - 55296 << 10) + (i - 56320), r++)), l += e < 128 ? 1 : e < 2048 ? 2 : e < 65536 ? 3 : 4;
  for (t = new Uint8Array(l), s = 0, r = 0; s < l; r++)
    e = n.charCodeAt(r), (e & 64512) === 55296 && r + 1 < c && (i = n.charCodeAt(r + 1), (i & 64512) === 56320 && (e = 65536 + (e - 55296 << 10) + (i - 56320), r++)), e < 128 ? t[s++] = e : e < 2048 ? (t[s++] = 192 | e >>> 6, t[s++] = 128 | e & 63) : e < 65536 ? (t[s++] = 224 | e >>> 12, t[s++] = 128 | e >>> 6 & 63, t[s++] = 128 | e & 63) : (t[s++] = 240 | e >>> 18, t[s++] = 128 | e >>> 12 & 63, t[s++] = 128 | e >>> 6 & 63, t[s++] = 128 | e & 63);
  return t;
};
const ti = (n, t) => {
  if (t < 65534 && n.subarray && un)
    return String.fromCharCode.apply(null, n.length === t ? n : n.subarray(0, t));
  let e = "";
  for (let i = 0; i < t; i++)
    e += String.fromCharCode(n[i]);
  return e;
};
var ni = (n, t) => {
  const e = t || n.length;
  if (typeof TextDecoder == "function" && TextDecoder.prototype.decode)
    return new TextDecoder().decode(n.subarray(0, t));
  let i, r;
  const s = new Array(e * 2);
  for (r = 0, i = 0; i < e; ) {
    let c = n[i++];
    if (c < 128) {
      s[r++] = c;
      continue;
    }
    let l = Se[c];
    if (l > 4) {
      s[r++] = 65533, i += l - 1;
      continue;
    }
    for (c &= l === 2 ? 31 : l === 3 ? 15 : 7; l > 1 && i < e; )
      c = c << 6 | n[i++] & 63, l--;
    if (l > 1) {
      s[r++] = 65533;
      continue;
    }
    c < 65536 ? s[r++] = c : (c -= 65536, s[r++] = 55296 | c >> 10 & 1023, s[r++] = 56320 | c & 1023);
  }
  return ti(s, r);
}, ii = (n, t) => {
  t = t || n.length, t > n.length && (t = n.length);
  let e = t - 1;
  for (; e >= 0 && (n[e] & 192) === 128; )
    e--;
  return e < 0 || e === 0 ? t : e + Se[n[e]] > t ? e : t;
}, ut = {
  string2buf: ei,
  buf2string: ni,
  utf8border: ii
};
function si() {
  this.input = null, this.next_in = 0, this.avail_in = 0, this.total_in = 0, this.output = null, this.next_out = 0, this.avail_out = 0, this.total_out = 0, this.msg = "", this.state = null, this.data_type = 2, this.adler = 0;
}
var ri = si;
const Be = 16209, ai = 16191;
var oi = function(t, e) {
  let i, r, s, c, l, f, a, o, w, p, d, g, u, h, m, v, y, b, S, x, P, I, M, k;
  const _ = t.state;
  i = t.next_in, M = t.input, r = i + (t.avail_in - 5), s = t.next_out, k = t.output, c = s - (e - t.avail_out), l = s + (t.avail_out - 257), f = _.dmax, a = _.wsize, o = _.whave, w = _.wnext, p = _.window, d = _.hold, g = _.bits, u = _.lencode, h = _.distcode, m = (1 << _.lenbits) - 1, v = (1 << _.distbits) - 1;
  e:
    do {
      g < 15 && (d += M[i++] << g, g += 8, d += M[i++] << g, g += 8), y = u[d & m];
      t:
        for (; ; ) {
          if (b = y >>> 24, d >>>= b, g -= b, b = y >>> 16 & 255, b === 0)
            k[s++] = y & 65535;
          else if (b & 16) {
            S = y & 65535, b &= 15, b && (g < b && (d += M[i++] << g, g += 8), S += d & (1 << b) - 1, d >>>= b, g -= b), g < 15 && (d += M[i++] << g, g += 8, d += M[i++] << g, g += 8), y = h[d & v];
            n:
              for (; ; ) {
                if (b = y >>> 24, d >>>= b, g -= b, b = y >>> 16 & 255, b & 16) {
                  if (x = y & 65535, b &= 15, g < b && (d += M[i++] << g, g += 8, g < b && (d += M[i++] << g, g += 8)), x += d & (1 << b) - 1, x > f) {
                    t.msg = "invalid distance too far back", _.mode = Be;
                    break e;
                  }
                  if (d >>>= b, g -= b, b = s - c, x > b) {
                    if (b = x - b, b > o && _.sane) {
                      t.msg = "invalid distance too far back", _.mode = Be;
                      break e;
                    }
                    if (P = 0, I = p, w === 0) {
                      if (P += a - b, b < S) {
                        S -= b;
                        do
                          k[s++] = p[P++];
                        while (--b);
                        P = s - x, I = k;
                      }
                    } else if (w < b) {
                      if (P += a + w - b, b -= w, b < S) {
                        S -= b;
                        do
                          k[s++] = p[P++];
                        while (--b);
                        if (P = 0, w < S) {
                          b = w, S -= b;
                          do
                            k[s++] = p[P++];
                          while (--b);
                          P = s - x, I = k;
                        }
                      }
                    } else if (P += w - b, b < S) {
                      S -= b;
                      do
                        k[s++] = p[P++];
                      while (--b);
                      P = s - x, I = k;
                    }
                    for (; S > 2; )
                      k[s++] = I[P++], k[s++] = I[P++], k[s++] = I[P++], S -= 3;
                    S && (k[s++] = I[P++], S > 1 && (k[s++] = I[P++]));
                  } else {
                    P = s - x;
                    do
                      k[s++] = k[P++], k[s++] = k[P++], k[s++] = k[P++], S -= 3;
                    while (S > 2);
                    S && (k[s++] = k[P++], S > 1 && (k[s++] = k[P++]));
                  }
                } else if ((b & 64) === 0) {
                  y = h[(y & 65535) + (d & (1 << b) - 1)];
                  continue n;
                } else {
                  t.msg = "invalid distance code", _.mode = Be;
                  break e;
                }
                break;
              }
          } else if ((b & 64) === 0) {
            y = u[(y & 65535) + (d & (1 << b) - 1)];
            continue t;
          } else if (b & 32) {
            _.mode = ai;
            break e;
          } else {
            t.msg = "invalid literal/length code", _.mode = Be;
            break e;
          }
          break;
        }
    } while (i < r && s < l);
  S = g >> 3, i -= S, g -= S << 3, d &= (1 << g) - 1, t.next_in = i, t.next_out = s, t.avail_in = i < r ? 5 + (r - i) : 5 - (i - r), t.avail_out = s < l ? 257 + (l - s) : 257 - (s - l), _.hold = d, _.bits = g;
};
const ge = 15, _t = 852, It = 592, St = 0, Je = 1, Pt = 2, ci = new Uint16Array([
  /* Length codes 257..285 base */
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  13,
  15,
  17,
  19,
  23,
  27,
  31,
  35,
  43,
  51,
  59,
  67,
  83,
  99,
  115,
  131,
  163,
  195,
  227,
  258,
  0,
  0
]), li = new Uint8Array([
  /* Length codes 257..285 extra */
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  17,
  17,
  17,
  17,
  18,
  18,
  18,
  18,
  19,
  19,
  19,
  19,
  20,
  20,
  20,
  20,
  21,
  21,
  21,
  21,
  16,
  72,
  78
]), fi = new Uint16Array([
  /* Distance codes 0..29 base */
  1,
  2,
  3,
  4,
  5,
  7,
  9,
  13,
  17,
  25,
  33,
  49,
  65,
  97,
  129,
  193,
  257,
  385,
  513,
  769,
  1025,
  1537,
  2049,
  3073,
  4097,
  6145,
  8193,
  12289,
  16385,
  24577,
  0,
  0
]), hi = new Uint8Array([
  /* Distance codes 0..29 extra */
  16,
  16,
  16,
  16,
  17,
  17,
  18,
  18,
  19,
  19,
  20,
  20,
  21,
  21,
  22,
  22,
  23,
  23,
  24,
  24,
  25,
  25,
  26,
  26,
  27,
  27,
  28,
  28,
  29,
  29,
  64,
  64
]), ui = (n, t, e, i, r, s, c, l) => {
  const f = l.bits;
  let a = 0, o = 0, w = 0, p = 0, d = 0, g = 0, u = 0, h = 0, m = 0, v = 0, y, b, S, x, P, I = null, M;
  const k = new Uint16Array(ge + 1), _ = new Uint16Array(ge + 1);
  let U = null, A, R, C;
  for (a = 0; a <= ge; a++)
    k[a] = 0;
  for (o = 0; o < i; o++)
    k[t[e + o]]++;
  for (d = f, p = ge; p >= 1 && k[p] === 0; p--)
    ;
  if (d > p && (d = p), p === 0)
    return r[s++] = 1 << 24 | 64 << 16 | 0, r[s++] = 1 << 24 | 64 << 16 | 0, l.bits = 1, 0;
  for (w = 1; w < p && k[w] === 0; w++)
    ;
  for (d < w && (d = w), h = 1, a = 1; a <= ge; a++)
    if (h <<= 1, h -= k[a], h < 0)
      return -1;
  if (h > 0 && (n === St || p !== 1))
    return -1;
  for (_[1] = 0, a = 1; a < ge; a++)
    _[a + 1] = _[a] + k[a];
  for (o = 0; o < i; o++)
    t[e + o] !== 0 && (c[_[t[e + o]]++] = o);
  if (n === St ? (I = U = c, M = 20) : n === Je ? (I = ci, U = li, M = 257) : (I = fi, U = hi, M = 0), v = 0, o = 0, a = w, P = s, g = d, u = 0, S = -1, m = 1 << d, x = m - 1, n === Je && m > _t || n === Pt && m > It)
    return 1;
  for (; ; ) {
    A = a - u, c[o] + 1 < M ? (R = 0, C = c[o]) : c[o] >= M ? (R = U[c[o] - M], C = I[c[o] - M]) : (R = 96, C = 0), y = 1 << a - u, b = 1 << g, w = b;
    do
      b -= y, r[P + (v >> u) + b] = A << 24 | R << 16 | C | 0;
    while (b !== 0);
    for (y = 1 << a - 1; v & y; )
      y >>= 1;
    if (y !== 0 ? (v &= y - 1, v += y) : v = 0, o++, --k[a] === 0) {
      if (a === p)
        break;
      a = t[e + c[o]];
    }
    if (a > d && (v & x) !== S) {
      for (u === 0 && (u = d), P += w, g = a - u, h = 1 << g; g + u < p && (h -= k[g + u], !(h <= 0)); )
        g++, h <<= 1;
      if (m += 1 << g, n === Je && m > _t || n === Pt && m > It)
        return 1;
      S = v & x, r[S] = d << 24 | g << 16 | P - s | 0;
    }
  }
  return v !== 0 && (r[P + v] = a - u << 24 | 64 << 16 | 0), l.bits = d, 0;
};
var Me = ui;
const di = 0, dn = 1, pn = 2, {
  Z_FINISH: Et,
  Z_BLOCK: pi,
  Z_TREES: Oe,
  Z_OK: ue,
  Z_STREAM_END: gi,
  Z_NEED_DICT: mi,
  Z_STREAM_ERROR: ne,
  Z_DATA_ERROR: gn,
  Z_MEM_ERROR: mn,
  Z_BUF_ERROR: yi,
  Z_DEFLATED: Ut
} = fn, Ve = 16180, Rt = 16181, Ct = 16182, Tt = 16183, Bt = 16184, Ot = 16185, jt = 16186, Dt = 16187, Lt = 16188, Ft = 16189, Ze = 16190, oe = 16191, qe = 16192, Gt = 16193, Qe = 16194, Nt = 16195, zt = 16196, Ht = 16197, Zt = 16198, je = 16199, De = 16200, $t = 16201, Yt = 16202, Kt = 16203, Vt = 16204, Wt = 16205, et = 16206, Xt = 16207, Jt = 16208, z = 16209, yn = 16210, bn = 16211, bi = 852, wi = 592, vi = 15, xi = vi, qt = (n) => (n >>> 24 & 255) + (n >>> 8 & 65280) + ((n & 65280) << 8) + ((n & 255) << 24);
function ki() {
  this.strm = null, this.mode = 0, this.last = !1, this.wrap = 0, this.havedict = !1, this.flags = 0, this.dmax = 0, this.check = 0, this.total = 0, this.head = null, this.wbits = 0, this.wsize = 0, this.whave = 0, this.wnext = 0, this.window = null, this.hold = 0, this.bits = 0, this.length = 0, this.offset = 0, this.extra = 0, this.lencode = null, this.distcode = null, this.lenbits = 0, this.distbits = 0, this.ncode = 0, this.nlen = 0, this.ndist = 0, this.have = 0, this.next = null, this.lens = new Uint16Array(320), this.work = new Uint16Array(288), this.lendyn = null, this.distdyn = null, this.sane = 0, this.back = 0, this.was = 0;
}
const de = (n) => {
  if (!n)
    return 1;
  const t = n.state;
  return !t || t.strm !== n || t.mode < Ve || t.mode > bn ? 1 : 0;
}, wn = (n) => {
  if (de(n))
    return ne;
  const t = n.state;
  return n.total_in = n.total_out = t.total = 0, n.msg = "", t.wrap && (n.adler = t.wrap & 1), t.mode = Ve, t.last = 0, t.havedict = 0, t.flags = -1, t.dmax = 32768, t.head = null, t.hold = 0, t.bits = 0, t.lencode = t.lendyn = new Int32Array(bi), t.distcode = t.distdyn = new Int32Array(wi), t.sane = 1, t.back = -1, ue;
}, vn = (n) => {
  if (de(n))
    return ne;
  const t = n.state;
  return t.wsize = 0, t.whave = 0, t.wnext = 0, wn(n);
}, xn = (n, t) => {
  let e;
  if (de(n))
    return ne;
  const i = n.state;
  return t < 0 ? (e = 0, t = -t) : (e = (t >> 4) + 5, t < 48 && (t &= 15)), t && (t < 8 || t > 15) ? ne : (i.window !== null && i.wbits !== t && (i.window = null), i.wrap = e, i.wbits = t, vn(n));
}, kn = (n, t) => {
  if (!n)
    return ne;
  const e = new ki();
  n.state = e, e.strm = n, e.window = null, e.mode = Ve;
  const i = xn(n, t);
  return i !== ue && (n.state = null), i;
}, Mi = (n) => kn(n, xi);
let Qt = !0, tt, nt;
const Ai = (n) => {
  if (Qt) {
    tt = new Int32Array(512), nt = new Int32Array(32);
    let t = 0;
    for (; t < 144; )
      n.lens[t++] = 8;
    for (; t < 256; )
      n.lens[t++] = 9;
    for (; t < 280; )
      n.lens[t++] = 7;
    for (; t < 288; )
      n.lens[t++] = 8;
    for (Me(dn, n.lens, 0, 288, tt, 0, n.work, { bits: 9 }), t = 0; t < 32; )
      n.lens[t++] = 5;
    Me(pn, n.lens, 0, 32, nt, 0, n.work, { bits: 5 }), Qt = !1;
  }
  n.lencode = tt, n.lenbits = 9, n.distcode = nt, n.distbits = 5;
}, Mn = (n, t, e, i) => {
  let r;
  const s = n.state;
  return s.window === null && (s.wsize = 1 << s.wbits, s.wnext = 0, s.whave = 0, s.window = new Uint8Array(s.wsize)), i >= s.wsize ? (s.window.set(t.subarray(e - s.wsize, e), 0), s.wnext = 0, s.whave = s.wsize) : (r = s.wsize - s.wnext, r > i && (r = i), s.window.set(t.subarray(e - i, e - i + r), s.wnext), i -= r, i ? (s.window.set(t.subarray(e - i, e), 0), s.wnext = i, s.whave = s.wsize) : (s.wnext += r, s.wnext === s.wsize && (s.wnext = 0), s.whave < s.wsize && (s.whave += r))), 0;
}, _i = (n, t) => {
  let e, i, r, s, c, l, f, a, o, w, p, d, g, u, h = 0, m, v, y, b, S, x, P, I;
  const M = new Uint8Array(4);
  let k, _;
  const U = (
    /* permutation of code lengths */
    new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15])
  );
  if (de(n) || !n.output || !n.input && n.avail_in !== 0)
    return ne;
  e = n.state, e.mode === oe && (e.mode = qe), c = n.next_out, r = n.output, f = n.avail_out, s = n.next_in, i = n.input, l = n.avail_in, a = e.hold, o = e.bits, w = l, p = f, I = ue;
  e:
    for (; ; )
      switch (e.mode) {
        case Ve:
          if (e.wrap === 0) {
            e.mode = qe;
            break;
          }
          for (; o < 16; ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          if (e.wrap & 2 && a === 35615) {
            e.wbits === 0 && (e.wbits = 15), e.check = 0, M[0] = a & 255, M[1] = a >>> 8 & 255, e.check = ae(e.check, M, 2, 0), a = 0, o = 0, e.mode = Rt;
            break;
          }
          if (e.head && (e.head.done = !1), !(e.wrap & 1) || /* check if zlib header allowed */
          (((a & 255) << 8) + (a >> 8)) % 31) {
            n.msg = "incorrect header check", e.mode = z;
            break;
          }
          if ((a & 15) !== Ut) {
            n.msg = "unknown compression method", e.mode = z;
            break;
          }
          if (a >>>= 4, o -= 4, P = (a & 15) + 8, e.wbits === 0 && (e.wbits = P), P > 15 || P > e.wbits) {
            n.msg = "invalid window size", e.mode = z;
            break;
          }
          e.dmax = 1 << e.wbits, e.flags = 0, n.adler = e.check = 1, e.mode = a & 512 ? Ft : oe, a = 0, o = 0;
          break;
        case Rt:
          for (; o < 16; ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          if (e.flags = a, (e.flags & 255) !== Ut) {
            n.msg = "unknown compression method", e.mode = z;
            break;
          }
          if (e.flags & 57344) {
            n.msg = "unknown header flags set", e.mode = z;
            break;
          }
          e.head && (e.head.text = a >> 8 & 1), e.flags & 512 && e.wrap & 4 && (M[0] = a & 255, M[1] = a >>> 8 & 255, e.check = ae(e.check, M, 2, 0)), a = 0, o = 0, e.mode = Ct;
        /* falls through */
        case Ct:
          for (; o < 32; ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          e.head && (e.head.time = a), e.flags & 512 && e.wrap & 4 && (M[0] = a & 255, M[1] = a >>> 8 & 255, M[2] = a >>> 16 & 255, M[3] = a >>> 24 & 255, e.check = ae(e.check, M, 4, 0)), a = 0, o = 0, e.mode = Tt;
        /* falls through */
        case Tt:
          for (; o < 16; ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          e.head && (e.head.xflags = a & 255, e.head.os = a >> 8), e.flags & 512 && e.wrap & 4 && (M[0] = a & 255, M[1] = a >>> 8 & 255, e.check = ae(e.check, M, 2, 0)), a = 0, o = 0, e.mode = Bt;
        /* falls through */
        case Bt:
          if (e.flags & 1024) {
            for (; o < 16; ) {
              if (l === 0)
                break e;
              l--, a += i[s++] << o, o += 8;
            }
            e.length = a, e.head && (e.head.extra_len = a), e.flags & 512 && e.wrap & 4 && (M[0] = a & 255, M[1] = a >>> 8 & 255, e.check = ae(e.check, M, 2, 0)), a = 0, o = 0;
          } else e.head && (e.head.extra = null);
          e.mode = Ot;
        /* falls through */
        case Ot:
          if (e.flags & 1024 && (d = e.length, d > l && (d = l), d && (e.head && (P = e.head.extra_len - e.length, e.head.extra || (e.head.extra = new Uint8Array(e.head.extra_len)), e.head.extra.set(
            i.subarray(
              s,
              // extra field is limited to 65536 bytes
              // - no need for additional size check
              s + d
            ),
            /*len + copy > state.head.extra_max - len ? state.head.extra_max : copy,*/
            P
          )), e.flags & 512 && e.wrap & 4 && (e.check = ae(e.check, i, d, s)), l -= d, s += d, e.length -= d), e.length))
            break e;
          e.length = 0, e.mode = jt;
        /* falls through */
        case jt:
          if (e.flags & 2048) {
            if (l === 0)
              break e;
            d = 0;
            do
              P = i[s + d++], e.head && P && e.length < 65536 && (e.head.name += String.fromCharCode(P));
            while (P && d < l);
            if (e.flags & 512 && e.wrap & 4 && (e.check = ae(e.check, i, d, s)), l -= d, s += d, P)
              break e;
          } else e.head && (e.head.name = null);
          e.length = 0, e.mode = Dt;
        /* falls through */
        case Dt:
          if (e.flags & 4096) {
            if (l === 0)
              break e;
            d = 0;
            do
              P = i[s + d++], e.head && P && e.length < 65536 && (e.head.comment += String.fromCharCode(P));
            while (P && d < l);
            if (e.flags & 512 && e.wrap & 4 && (e.check = ae(e.check, i, d, s)), l -= d, s += d, P)
              break e;
          } else e.head && (e.head.comment = null);
          e.mode = Lt;
        /* falls through */
        case Lt:
          if (e.flags & 512) {
            for (; o < 16; ) {
              if (l === 0)
                break e;
              l--, a += i[s++] << o, o += 8;
            }
            if (e.wrap & 4 && a !== (e.check & 65535)) {
              n.msg = "header crc mismatch", e.mode = z;
              break;
            }
            a = 0, o = 0;
          }
          e.head && (e.head.hcrc = e.flags >> 9 & 1, e.head.done = !0), n.adler = e.check = 0, e.mode = oe;
          break;
        case Ft:
          for (; o < 32; ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          n.adler = e.check = qt(a), a = 0, o = 0, e.mode = Ze;
        /* falls through */
        case Ze:
          if (e.havedict === 0)
            return n.next_out = c, n.avail_out = f, n.next_in = s, n.avail_in = l, e.hold = a, e.bits = o, mi;
          n.adler = e.check = 1, e.mode = oe;
        /* falls through */
        case oe:
          if (t === pi || t === Oe)
            break e;
        /* falls through */
        case qe:
          if (e.last) {
            a >>>= o & 7, o -= o & 7, e.mode = et;
            break;
          }
          for (; o < 3; ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          switch (e.last = a & 1, a >>>= 1, o -= 1, a & 3) {
            case 0:
              e.mode = Gt;
              break;
            case 1:
              if (Ai(e), e.mode = je, t === Oe) {
                a >>>= 2, o -= 2;
                break e;
              }
              break;
            case 2:
              e.mode = zt;
              break;
            case 3:
              n.msg = "invalid block type", e.mode = z;
          }
          a >>>= 2, o -= 2;
          break;
        case Gt:
          for (a >>>= o & 7, o -= o & 7; o < 32; ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          if ((a & 65535) !== (a >>> 16 ^ 65535)) {
            n.msg = "invalid stored block lengths", e.mode = z;
            break;
          }
          if (e.length = a & 65535, a = 0, o = 0, e.mode = Qe, t === Oe)
            break e;
        /* falls through */
        case Qe:
          e.mode = Nt;
        /* falls through */
        case Nt:
          if (d = e.length, d) {
            if (d > l && (d = l), d > f && (d = f), d === 0)
              break e;
            r.set(i.subarray(s, s + d), c), l -= d, s += d, f -= d, c += d, e.length -= d;
            break;
          }
          e.mode = oe;
          break;
        case zt:
          for (; o < 14; ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          if (e.nlen = (a & 31) + 257, a >>>= 5, o -= 5, e.ndist = (a & 31) + 1, a >>>= 5, o -= 5, e.ncode = (a & 15) + 4, a >>>= 4, o -= 4, e.nlen > 286 || e.ndist > 30) {
            n.msg = "too many length or distance symbols", e.mode = z;
            break;
          }
          e.have = 0, e.mode = Ht;
        /* falls through */
        case Ht:
          for (; e.have < e.ncode; ) {
            for (; o < 3; ) {
              if (l === 0)
                break e;
              l--, a += i[s++] << o, o += 8;
            }
            e.lens[U[e.have++]] = a & 7, a >>>= 3, o -= 3;
          }
          for (; e.have < 19; )
            e.lens[U[e.have++]] = 0;
          if (e.lencode = e.lendyn, e.lenbits = 7, k = { bits: e.lenbits }, I = Me(di, e.lens, 0, 19, e.lencode, 0, e.work, k), e.lenbits = k.bits, I) {
            n.msg = "invalid code lengths set", e.mode = z;
            break;
          }
          e.have = 0, e.mode = Zt;
        /* falls through */
        case Zt:
          for (; e.have < e.nlen + e.ndist; ) {
            for (; h = e.lencode[a & (1 << e.lenbits) - 1], m = h >>> 24, v = h >>> 16 & 255, y = h & 65535, !(m <= o); ) {
              if (l === 0)
                break e;
              l--, a += i[s++] << o, o += 8;
            }
            if (y < 16)
              a >>>= m, o -= m, e.lens[e.have++] = y;
            else {
              if (y === 16) {
                for (_ = m + 2; o < _; ) {
                  if (l === 0)
                    break e;
                  l--, a += i[s++] << o, o += 8;
                }
                if (a >>>= m, o -= m, e.have === 0) {
                  n.msg = "invalid bit length repeat", e.mode = z;
                  break;
                }
                P = e.lens[e.have - 1], d = 3 + (a & 3), a >>>= 2, o -= 2;
              } else if (y === 17) {
                for (_ = m + 3; o < _; ) {
                  if (l === 0)
                    break e;
                  l--, a += i[s++] << o, o += 8;
                }
                a >>>= m, o -= m, P = 0, d = 3 + (a & 7), a >>>= 3, o -= 3;
              } else {
                for (_ = m + 7; o < _; ) {
                  if (l === 0)
                    break e;
                  l--, a += i[s++] << o, o += 8;
                }
                a >>>= m, o -= m, P = 0, d = 11 + (a & 127), a >>>= 7, o -= 7;
              }
              if (e.have + d > e.nlen + e.ndist) {
                n.msg = "invalid bit length repeat", e.mode = z;
                break;
              }
              for (; d--; )
                e.lens[e.have++] = P;
            }
          }
          if (e.mode === z)
            break;
          if (e.lens[256] === 0) {
            n.msg = "invalid code -- missing end-of-block", e.mode = z;
            break;
          }
          if (e.lenbits = 9, k = { bits: e.lenbits }, I = Me(dn, e.lens, 0, e.nlen, e.lencode, 0, e.work, k), e.lenbits = k.bits, I) {
            n.msg = "invalid literal/lengths set", e.mode = z;
            break;
          }
          if (e.distbits = 6, e.distcode = e.distdyn, k = { bits: e.distbits }, I = Me(pn, e.lens, e.nlen, e.ndist, e.distcode, 0, e.work, k), e.distbits = k.bits, I) {
            n.msg = "invalid distances set", e.mode = z;
            break;
          }
          if (e.mode = je, t === Oe)
            break e;
        /* falls through */
        case je:
          e.mode = De;
        /* falls through */
        case De:
          if (l >= 6 && f >= 258) {
            n.next_out = c, n.avail_out = f, n.next_in = s, n.avail_in = l, e.hold = a, e.bits = o, oi(n, p), c = n.next_out, r = n.output, f = n.avail_out, s = n.next_in, i = n.input, l = n.avail_in, a = e.hold, o = e.bits, e.mode === oe && (e.back = -1);
            break;
          }
          for (e.back = 0; h = e.lencode[a & (1 << e.lenbits) - 1], m = h >>> 24, v = h >>> 16 & 255, y = h & 65535, !(m <= o); ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          if (v && (v & 240) === 0) {
            for (b = m, S = v, x = y; h = e.lencode[x + ((a & (1 << b + S) - 1) >> b)], m = h >>> 24, v = h >>> 16 & 255, y = h & 65535, !(b + m <= o); ) {
              if (l === 0)
                break e;
              l--, a += i[s++] << o, o += 8;
            }
            a >>>= b, o -= b, e.back += b;
          }
          if (a >>>= m, o -= m, e.back += m, e.length = y, v === 0) {
            e.mode = Wt;
            break;
          }
          if (v & 32) {
            e.back = -1, e.mode = oe;
            break;
          }
          if (v & 64) {
            n.msg = "invalid literal/length code", e.mode = z;
            break;
          }
          e.extra = v & 15, e.mode = $t;
        /* falls through */
        case $t:
          if (e.extra) {
            for (_ = e.extra; o < _; ) {
              if (l === 0)
                break e;
              l--, a += i[s++] << o, o += 8;
            }
            e.length += a & (1 << e.extra) - 1, a >>>= e.extra, o -= e.extra, e.back += e.extra;
          }
          e.was = e.length, e.mode = Yt;
        /* falls through */
        case Yt:
          for (; h = e.distcode[a & (1 << e.distbits) - 1], m = h >>> 24, v = h >>> 16 & 255, y = h & 65535, !(m <= o); ) {
            if (l === 0)
              break e;
            l--, a += i[s++] << o, o += 8;
          }
          if ((v & 240) === 0) {
            for (b = m, S = v, x = y; h = e.distcode[x + ((a & (1 << b + S) - 1) >> b)], m = h >>> 24, v = h >>> 16 & 255, y = h & 65535, !(b + m <= o); ) {
              if (l === 0)
                break e;
              l--, a += i[s++] << o, o += 8;
            }
            a >>>= b, o -= b, e.back += b;
          }
          if (a >>>= m, o -= m, e.back += m, v & 64) {
            n.msg = "invalid distance code", e.mode = z;
            break;
          }
          e.offset = y, e.extra = v & 15, e.mode = Kt;
        /* falls through */
        case Kt:
          if (e.extra) {
            for (_ = e.extra; o < _; ) {
              if (l === 0)
                break e;
              l--, a += i[s++] << o, o += 8;
            }
            e.offset += a & (1 << e.extra) - 1, a >>>= e.extra, o -= e.extra, e.back += e.extra;
          }
          if (e.offset > e.dmax) {
            n.msg = "invalid distance too far back", e.mode = z;
            break;
          }
          e.mode = Vt;
        /* falls through */
        case Vt:
          if (f === 0)
            break e;
          if (d = p - f, e.offset > d) {
            if (d = e.offset - d, d > e.whave && e.sane) {
              n.msg = "invalid distance too far back", e.mode = z;
              break;
            }
            d > e.wnext ? (d -= e.wnext, g = e.wsize - d) : g = e.wnext - d, d > e.length && (d = e.length), u = e.window;
          } else
            u = r, g = c - e.offset, d = e.length;
          d > f && (d = f), f -= d, e.length -= d;
          do
            r[c++] = u[g++];
          while (--d);
          e.length === 0 && (e.mode = De);
          break;
        case Wt:
          if (f === 0)
            break e;
          r[c++] = e.length, f--, e.mode = De;
          break;
        case et:
          if (e.wrap) {
            for (; o < 32; ) {
              if (l === 0)
                break e;
              l--, a |= i[s++] << o, o += 8;
            }
            if (p -= f, n.total_out += p, e.total += p, e.wrap & 4 && p && (n.adler = e.check = /*UPDATE_CHECK(state.check, put - _out, _out);*/
            e.flags ? ae(e.check, r, p, c - p) : ht(e.check, r, p, c - p)), p = f, e.wrap & 4 && (e.flags ? a : qt(a)) !== e.check) {
              n.msg = "incorrect data check", e.mode = z;
              break;
            }
            a = 0, o = 0;
          }
          e.mode = Xt;
        /* falls through */
        case Xt:
          if (e.wrap && e.flags) {
            for (; o < 32; ) {
              if (l === 0)
                break e;
              l--, a += i[s++] << o, o += 8;
            }
            if (e.wrap & 4 && a !== (e.total & 4294967295)) {
              n.msg = "incorrect length check", e.mode = z;
              break;
            }
            a = 0, o = 0;
          }
          e.mode = Jt;
        /* falls through */
        case Jt:
          I = gi;
          break e;
        case z:
          I = gn;
          break e;
        case yn:
          return mn;
        case bn:
        /* falls through */
        default:
          return ne;
      }
  return n.next_out = c, n.avail_out = f, n.next_in = s, n.avail_in = l, e.hold = a, e.bits = o, (e.wsize || p !== n.avail_out && e.mode < z && (e.mode < et || t !== Et)) && Mn(n, n.output, n.next_out, p - n.avail_out), w -= n.avail_in, p -= n.avail_out, n.total_in += w, n.total_out += p, e.total += p, e.wrap & 4 && p && (n.adler = e.check = /*UPDATE_CHECK(state.check, strm.next_out - _out, _out);*/
  e.flags ? ae(e.check, r, p, n.next_out - p) : ht(e.check, r, p, n.next_out - p)), n.data_type = e.bits + (e.last ? 64 : 0) + (e.mode === oe ? 128 : 0) + (e.mode === je || e.mode === Qe ? 256 : 0), (w === 0 && p === 0 || t === Et) && I === ue && (I = yi), I;
}, Ii = (n) => {
  if (de(n))
    return ne;
  let t = n.state;
  return t.window && (t.window = null), n.state = null, ue;
}, Si = (n, t) => {
  if (de(n))
    return ne;
  const e = n.state;
  return (e.wrap & 2) === 0 ? ne : (e.head = t, t.done = !1, ue);
}, Pi = (n, t) => {
  const e = t.length;
  let i, r, s;
  return de(n) || (i = n.state, i.wrap !== 0 && i.mode !== Ze) ? ne : i.mode === Ze && (r = 1, r = ht(r, t, e, 0), r !== i.check) ? gn : (s = Mn(n, t, e, e), s ? (i.mode = yn, mn) : (i.havedict = 1, ue));
};
var Ei = vn, Ui = xn, Ri = wn, Ci = Mi, Ti = kn, Bi = _i, Oi = Ii, ji = Si, Di = Pi, Li = "pako inflate (from Nodeca project)", ce = {
  inflateReset: Ei,
  inflateReset2: Ui,
  inflateResetKeep: Ri,
  inflateInit: Ci,
  inflateInit2: Ti,
  inflate: Bi,
  inflateEnd: Oi,
  inflateGetHeader: ji,
  inflateSetDictionary: Di,
  inflateInfo: Li
};
function Fi() {
  this.text = 0, this.time = 0, this.xflags = 0, this.os = 0, this.extra = null, this.extra_len = 0, this.name = "", this.comment = "", this.hcrc = 0, this.done = !1;
}
var Gi = Fi;
const An = Object.prototype.toString, {
  Z_NO_FLUSH: Ni,
  Z_FINISH: zi,
  Z_OK: Pe,
  Z_STREAM_END: it,
  Z_NEED_DICT: st,
  Z_STREAM_ERROR: Hi,
  Z_DATA_ERROR: en,
  Z_MEM_ERROR: Zi
} = fn;
function We(n) {
  this.options = hn.assign({
    chunkSize: 1024 * 64,
    windowBits: 15,
    to: ""
  }, n || {});
  const t = this.options;
  t.raw && t.windowBits >= 0 && t.windowBits < 16 && (t.windowBits = -t.windowBits, t.windowBits === 0 && (t.windowBits = -15)), t.windowBits >= 0 && t.windowBits < 16 && !(n && n.windowBits) && (t.windowBits += 32), t.windowBits > 15 && t.windowBits < 48 && (t.windowBits & 15) === 0 && (t.windowBits |= 15), this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new ri(), this.strm.avail_out = 0;
  let e = ce.inflateInit2(
    this.strm,
    t.windowBits
  );
  if (e !== Pe)
    throw new Error(At[e]);
  if (this.header = new Gi(), ce.inflateGetHeader(this.strm, this.header), t.dictionary && (typeof t.dictionary == "string" ? t.dictionary = ut.string2buf(t.dictionary) : An.call(t.dictionary) === "[object ArrayBuffer]" && (t.dictionary = new Uint8Array(t.dictionary)), t.raw && (e = ce.inflateSetDictionary(this.strm, t.dictionary), e !== Pe)))
    throw new Error(At[e]);
}
We.prototype.push = function(n, t) {
  const e = this.strm, i = this.options.chunkSize, r = this.options.dictionary;
  let s, c, l;
  if (this.ended) return !1;
  for (t === ~~t ? c = t : c = t === !0 ? zi : Ni, An.call(n) === "[object ArrayBuffer]" ? e.input = new Uint8Array(n) : e.input = n, e.next_in = 0, e.avail_in = e.input.length; ; ) {
    for (e.avail_out === 0 && (e.output = new Uint8Array(i), e.next_out = 0, e.avail_out = i), s = ce.inflate(e, c), s === st && r && (s = ce.inflateSetDictionary(e, r), s === Pe ? s = ce.inflate(e, c) : s === en && (s = st)); e.avail_in > 0 && s === it && e.state.wrap > 0 && n[e.next_in] !== 0; )
      ce.inflateReset(e), s = ce.inflate(e, c);
    switch (s) {
      case Hi:
      case en:
      case st:
      case Zi:
        return this.onEnd(s), this.ended = !0, !1;
    }
    if (l = e.avail_out, e.next_out && (e.avail_out === 0 || s === it))
      if (this.options.to === "string") {
        let f = ut.utf8border(e.output, e.next_out), a = e.next_out - f, o = ut.buf2string(e.output, f);
        e.next_out = a, e.avail_out = i - a, a && e.output.set(e.output.subarray(f, f + a), 0), this.onData(o);
      } else
        this.onData(e.output.length === e.next_out ? e.output : e.output.subarray(0, e.next_out));
    if (!(s === Pe && l === 0)) {
      if (s === it)
        return s = ce.inflateEnd(this.strm), this.onEnd(s), this.ended = !0, !0;
      if (e.avail_in === 0) break;
    }
  }
  return !0;
};
We.prototype.onData = function(n) {
  this.chunks.push(n);
};
We.prototype.onEnd = function(n) {
  n === Pe && (this.options.to === "string" ? this.result = this.chunks.join("") : this.result = hn.flattenChunks(this.chunks)), this.chunks = [], this.err = n, this.msg = this.strm.msg;
};
var $i = We, Yi = {
  Inflate: $i
};
const { Inflate: Ki } = Yi;
var Vi = Ki;
function yt(n, t) {
  const e = new Vi({ raw: !0 }), i = new Uint8Array(t);
  let r = 0;
  e.onData = (a) => {
    E(
      a instanceof Uint8Array && r + a.length <= t,
      "InvalidCompression",
      "zlib length"
    ), i.set(a, r), r += a.length;
  };
  const s = n[0] * 256 + n[1];
  E(
    (n[0] & 15) === 8 && !(n[1] & 32) && s % 31 === 0 && e.push(n.subarray(2), !0) && !e.err && r === t,
    "InvalidCompression",
    "zlib"
  );
  const c = 2 + e.strm.next_in;
  let l = 1, f = 0;
  for (const a of i)
    l = (l + a) % 65521, f = (f + l) % 65521;
  return E(
    c + 4 <= n.length && new DataView(n.buffer, n.byteOffset + c, 4).getUint32(0) === f * 65536 + l,
    "InvalidCompression",
    "Adler32"
  ), { result: i, used: c + 4 };
}
function Wi(n, t) {
  let e = 0, i = 0;
  for (; e < n.length && i < t.length; ) {
    const r = n[e++];
    if (r === 128) continue;
    const s = r < 128, c = s ? r + 1 : 257 - r;
    E(
      i + c <= t.length && e + (s ? c : 1) <= n.length,
      "InvalidCompression",
      "PackBits"
    ), s ? (t.set(n.subarray(e, e + c), i), e += c) : t.fill(n[e++], i, i + c), i += c;
  }
  E(i === t.length, "InvalidCompression", "PackBits length");
}
function Xi(n, t, e) {
  const i = new DataView(n.buffer, n.byteOffset, n.byteLength), r = t * e;
  for (let s = 0; s < n.length; s += r)
    if (e === 2)
      for (let c = s + 2; c < s + r; c += 2)
        i.setUint16(c, i.getUint16(c) + i.getUint16(c - 2));
    else {
      for (let c = s + 1; c < s + r; c++) n[c] += n[c - 1];
      if (e === 4) {
        const c = n.slice(s, s + r);
        for (let l = 0; l < t; l++)
          for (let f = 0; f < 4; f++)
            n[s + l * 4 + f] = c[f * t + l];
      }
    }
}
async function Ji(n, t, e, i, r, s) {
  const c = t.bits / 8, l = n.page.overrides;
  async function f(u, h, m, v) {
    const y = h.w * c, b = m * y, S = (m + v) * y;
    let x;
    const P = (I, M) => (E(M > I && M - I <= t.limit, "ImageLimit", "PSD plane"), n.source.read(I + "/" + (M - I), n.signal));
    if (u.compression >= 2) {
      const I = "zip/" + u.start;
      let M = n.cache.tiles.get(I);
      const k = h.h * y;
      M || (E(k * u.planes <= t.limit, "ImageLimit", "PSD ZIP"), M = yt(await P(u.start, u.end), k * u.planes).result, u.compression === 3 && Xi(M, h.w, c), n.cache.tiles.put(I, M), n.cache.decodedTiles++), x = M.subarray(k * u.index + b, k * u.index + S);
    } else {
      E(S - b <= t.limit, "ImageLimit", "PSD rows");
      const I = ["rows", u.start, m, v].join("/"), M = n.cache.tiles.get(I);
      if (M) x = M;
      else {
        if (u.rows) {
          const k = u.rows, _ = k[m], U = await P(_, k[m + v]);
          x = new Uint8Array(S - b);
          for (let A = 0; A < v; A++)
            Wi(
              U.subarray(
                k[m + A] - _,
                k[m + A + 1] - _
              ),
              x.subarray(A * y, (A + 1) * y)
            );
        } else x = await P(u.start + b, u.start + S);
        n.cache.tiles.put(I, x), n.cache.decodedTiles++;
      }
    }
    return x;
  }
  async function a(u, h, m, v, y, b) {
    const S = await f(u, h, v, b), x = h.w * c, P = new Float32Array(y * b), I = new DataView(S.buffer, S.byteOffset, S.byteLength);
    for (let M = 0; M < b; M++)
      for (let k = 0; k < y; k++) {
        const _ = M * x + (k + m) * c;
        P[M * y + k] = c === 1 ? S[_] / 255 : c === 2 ? I.getUint16(_) / 65535 : I.getFloat32(_);
      }
    return c === 4 && E(P.every(Number.isFinite), "InvalidImage", "PSD channel"), P;
  }
  function o(u, h, m) {
    const v = u.x + h - e, y = u.y + m - i, b = Math.max(0, -v), S = Math.max(0, -y), x = Math.min(u.w, r - v) - b, P = Math.min(u.h, s - y) - S;
    if (!(x <= 0 || P <= 0))
      return { left: b, top: S, width: x, height: P, offset: (y + S) * r + v + b };
  }
  async function w(u, h, m) {
    const v = new Float32Array(r * s * 4), y = o(u, h, m);
    if (!y || !u.channels.some((A) => A.id === 0)) return v;
    const { left: b, top: S, width: x, height: P, offset: I } = y, M = /* @__PURE__ */ new Map();
    for (const A of u.channels)
      A.id >= -1 && A.id < kt[t.mode] && M.set(A.id, await a(A, u, b, S, x, P));
    const k = M.get(-1), _ = new Float32Array(x * P * 4);
    for (let A = 0; A < kt[t.mode]; A++) {
      const R = M.get(A);
      E(R, "MissingChannel", "PSD " + A);
      for (let C = 0; C < R.length; C++) _[C * 4 + A] = R[C];
    }
    const U = !!t.profile || t.mode === 9;
    for (let A = 0; A < _.length; A += 4) {
      if (t.mode === 1 && (_[A + 1] = _[A + 2] = _[A]), t.mode === 2) {
        const R = Math.round(_[A] * 255);
        for (let C = 0; C < 3; C++)
          _[A + C] = t.palette[R + C * 256] / 255;
      }
      if (t.mode === 4)
        if (U)
          for (let R = 0; R < 4; R++) _[A + R] = (1 - _[A + R]) * 100;
        else for (let R = 0; R < 3; R++) _[A + R] *= _[A + 3];
      if (t.mode === 9) {
        _[A] *= 100;
        for (let R = 1; R < 3; R++) _[A + R] = _[A + R] * 255 - 128;
      }
    }
    U && (await n.cache.getColors()).importPixels(t.mode, t.profile, _);
    for (let A = 0; A < P; A++)
      for (let R = 0; R < x; R++) {
        const C = A * x + R, j = 4 * (I + A * r + R), T = t.mode === 2 && Math.round(M.get(0)[C] * 255) === t.transparent ? 0 : k ? Math.min(1, Math.max(0, k[C])) : 1;
        if (v[j + 3] = T, !!T)
          for (let $ = 0; $ < 3; $++) {
            const D = _[4 * C + $];
            v[j + $] = u === t.merged && t.mode === 3 && t.bits !== 32 ? Math.max(0, Math.min(T, D + T - 1)) : D * T;
          }
      }
    return v;
  }
  async function p(u, h, m, v) {
    const y = u.mask, b = u.channels.find((P) => P.id === -2);
    if (!y || y.disabled || !b) return;
    const S = o(y, y.linked ? m : 0, y.linked ? v : 0), x = new Float32Array(r * s).fill(y.outside);
    if (S) {
      const { left: P, top: I, width: M, height: k, offset: _ } = S, U = await a(b, y, P, I, M, k);
      for (let A = 0; A < k; A++)
        x.set(U.subarray(A * M, (A + 1) * M), _ + A * r);
    }
    for (let P = 0; P < h.length; P++)
      h[P] *= y.invert ? 1 - x[P >> 2] : x[P >> 2];
  }
  async function d(u, h, m, v) {
    for (let y = 0; y < u.length; y++) {
      const b = u[y], S = l?.[b.id], x = S?.opacity ?? b.opacity;
      if (b.clip || !(S?.visible ?? b.visible) || !x || b.kind === "adjustment")
        continue;
      const P = b.pass && !b.mask && !u[y + 1]?.clip, I = async (k, _) => {
        const U = l?.[k.id], A = m + (U?.x ?? 0), R = v + (U?.y ?? 0), C = k.kind === "group" ? await d(
          k.children,
          _ ? h.slice() : new Float32Array(h.length),
          A,
          R
        ) : await w(k, A, R);
        return await p(k, C, A, R), C;
      }, M = await I(b, P);
      if (u[y + 1]?.clip) {
        const k = new Float32Array(r * s);
        for (let _ = 0; _ < M.length; _ += 4) {
          const U = M[_ + 3];
          if (k[_ / 4] = U, U) for (let A = _; A < _ + 3; A++) M[A] /= U;
          M[_ + 3] = 1;
        }
        for (; u[y + 1]?.clip; ) {
          const _ = u[++y], U = l?.[_.id];
          (U?.visible ?? _.visible) && _.kind !== "adjustment" && await n.combine(
            M,
            await I(_, !1),
            _.mode,
            U?.opacity ?? _.opacity,
            e,
            i,
            r
          );
        }
        for (let _ = 0; _ < M.length; _++) M[_] *= k[_ >> 2];
      }
      if (P)
        for (let k = 0; k < M.length; k++)
          h[k] += (M[k] - h[k]) * x;
      else await n.combine(h, M, b.mode, x, e, i, r);
    }
    return h;
  }
  if (t.merged && !l && t.mode === 3 && t.bits === 8 && !t.profile && t.merged.channels.length === 3 && t.merged.channels[0].compression < 2) {
    const u = new Float32Array(r * s * 4), h = t.merged, m = o(h, 0, 0);
    if (!m) return u;
    const { left: v, top: y, width: b, height: S, offset: x } = m, [P, I, M] = await Promise.all(
      h.channels.map((k) => f(k, h, y, S))
    );
    for (let k = 0; k < S; k++)
      for (let _ = 0; _ < b; _++) {
        const U = k * h.w + v + _, A = (x + k * r + _) * 4;
        u[A] = be[P[U]], u[A + 1] = be[I[U]], u[A + 2] = be[M[U]], u[A + 3] = 1;
      }
    return u;
  }
  const g = t.merged && !l ? await w(t.merged, 0, 0) : await d(t.layers, new Float32Array(r * s * 4), 0, 0);
  if (t.bits !== 32 || t.profile)
    for (let u = 0; u < g.length; u += 4) {
      const h = g[u + 3];
      if (h)
        for (let m = u; m < u + 3; m++) {
          const v = g[m] / h;
          g[m] = (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * h;
        }
    }
  return g;
}
function qi(n, t) {
  const e = /* @__PURE__ */ Object.create(null);
  let i = 0;
  function r(s, c = 0, l = 0) {
    for (const f of s) {
      const a = t[f.id];
      if (f.kind === "group") {
        if (a || !r(f.children, c, l)) return !1;
      } else if (a) {
        const o = c + a.x + f.x, w = l + a.y + f.y, p = JSON.stringify([f.id, a]);
        for (let d = Math.floor(w / 256); d * 256 < w + f.h; d++)
          for (let g = Math.floor(o / 256); g * 256 < o + f.w; g++) {
            if (++i > 16384) return !1;
            const u = g + "," + d;
            e[u] = (e[u] ?? "") + p;
          }
        if (a.x || a.y)
          for (let d = Math.floor(f.y / 256); d * 256 < f.y + f.h; d++)
            for (let g = Math.floor(f.x / 256); g * 256 < f.x + f.w; g++) {
              if (++i > 16384) return !1;
              const u = g + "," + d;
              e[u] = (e[u] ?? "") + f.id;
            }
      }
    }
    return !0;
  }
  return r(n.layers) ? e : void 0;
}
class Qi {
  constructor(t) {
    this.device = t;
  }
  device;
  pipes = /* @__PURE__ */ new Map();
  async process(t, e, i) {
    const r = this.device;
    let s = this.pipes.get(t);
    if (!s) {
      const f = r.createShaderModule({ code: t }), a = (await f.getCompilationInfo()).messages.filter(
        (o) => o.type === "error"
      );
      E(
        !a.length,
        "ShaderError",
        a.map((o) => o.lineNum + " " + o.message).join(`
`)
      ), s = await r.createComputePipelineAsync({
        layout: "auto",
        compute: { module: f, entryPoint: "main" }
      }), this.pipes.set(t, s);
    }
    const c = [], l = (f, a) => {
      E(
        f > 0 && f <= r.limits.maxStorageBufferBindingSize,
        "GpuLimit",
        String(f)
      );
      const o = r.createBuffer({ size: f, usage: a });
      return c.push(o), o;
    };
    try {
      const f = e.map((u) => {
        const h = l(
          u.byteLength,
          GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
        );
        return r.queue.writeBuffer(h, 0, u), h;
      }), a = l(
        i * 4,
        GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC
      );
      f.push(a);
      const o = l(
        i * 4,
        GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST
      ), w = r.createCommandEncoder(), p = w.beginComputePass();
      p.setPipeline(s), p.setBindGroup(
        0,
        r.createBindGroup({
          layout: s.getBindGroupLayout(0),
          entries: f.map((u, h) => ({
            binding: h,
            resource: { buffer: u }
          }))
        })
      );
      const d = Math.ceil(i / 512);
      p.dispatchWorkgroups(
        Math.min(65535, d),
        Math.ceil(d / 65535)
      ), p.end(), w.copyBufferToBuffer(a, 0, o, 0, i * 4), r.queue.submit([w.finish()]), await o.mapAsync(GPUMapMode.READ);
      const g = new Float32Array(o.getMappedRange()).slice();
      return o.unmap(), g;
    } finally {
      c.forEach((f) => f.destroy());
    }
  }
}
var ze = `@group(0) @binding(0) var<storage,read> pixels:array<vec4f>;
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
`, es = `// 每个像素依次合成当前块中的字形。按排版顺序覆盖，允许负字距和组合附标重叠。
struct Glyph {
    origin: vec2i, extent: vec2i, color: vec4f,
    offset: u32, pad: u32, reserved: vec2u,
}
struct Batch {
    width: u32, height: u32, count: u32, pad: u32,
    items: array<Glyph>,
}
@group(0) @binding(0) var<storage,read> atlas: array<u32>;
@group(0) @binding(1) var<storage,read> batch: Batch;
@group(0) @binding(2) var<storage,read_write> outputPixels: array<vec4f>;
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) p: vec3u) {
    if(p.x >= batch.width || p.y >= batch.height) {return;}
    var pixel = vec4f(0.);
    for(var i = 0u; i < batch.count; i++) {
        let g = batch.items[i];
        let q = vec2i(p.xy) - g.origin;
        if(all(q >= vec2i(0)) && all(q < g.extent)) {
            let n = g.offset + u32(q.y * g.extent.x + q.x);
            let coverage = (atlas[n >> 2u] >> ((n & 3u) * 8u)) & 255u;
            let a = f32(coverage) / 255. * g.color.a;
            pixel = pixel * (1. - a) + vec4f(g.color.rgb,1.) * a;
        }
    }
    outputPixels[p.y * batch.width + p.x] = pixel;
}
`;
const rt = (n) => n.data.length + 3 & -4;
class ts {
  constructor(t, e = 16 * 1024 ** 2) {
    this.d = t, this.capacity = e, this.atlas = t.createBuffer({
      size: e,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
    }), this.pipeline = t.createComputePipelineAsync({
      layout: "auto",
      compute: {
        module: t.createShaderModule({ code: es }),
        entryPoint: "main"
      }
    });
  }
  d;
  capacity;
  offsets = /* @__PURE__ */ new Map();
  cursor = 0;
  atlas;
  pipeline;
  uploads = 0;
  prepare(t) {
    const e = new Map(t.map(({ ink: s }) => [s.key, s]));
    let i = 0, r = 0;
    for (const s of e.values())
      i += rt(s), this.offsets.has(s.key) || (r += rt(s));
    E(i <= this.capacity, "GlyphBudget", String(i)), this.cursor + r > this.capacity && (this.offsets.clear(), this.cursor = 0);
    for (const s of e.values()) {
      if (this.offsets.has(s.key)) continue;
      const c = new Uint8Array(rt(s));
      c.set(s.data), this.d.queue.writeBuffer(this.atlas, this.cursor, c), this.offsets.set(s.key, this.cursor), this.cursor += c.length, this.uploads++;
    }
  }
  async render(t, e, i, r) {
    const s = this.d, c = await this.pipeline;
    this.prepare(t);
    const l = new Int32Array(4 + t.length * 12);
    l.set([e, i, t.length, 0]);
    const f = new Float32Array(l.buffer);
    t.forEach(({ x: p, y: d, ink: g, color: u }, h) => {
      const m = 4 + 12 * h;
      l.set([p, d, g.w, g.h], m), f.set(u, m + 4), l[m + 8] = this.offsets.get(g.key);
    });
    const a = s.createBuffer({
      size: l.byteLength,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
    }), o = s.createBuffer({
      size: r.byteLength,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC
    }), w = s.createBuffer({
      size: r.byteLength,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
    });
    try {
      s.queue.writeBuffer(a, 0, l);
      const p = s.createBindGroup({
        layout: c.getBindGroupLayout(0),
        entries: [this.atlas, a, o].map((u, h) => ({
          binding: h,
          resource: { buffer: u }
        }))
      }), d = s.createCommandEncoder(), g = d.beginComputePass();
      g.setPipeline(c), g.setBindGroup(0, p), g.dispatchWorkgroups(Math.ceil(e / 8), Math.ceil(i / 8)), g.end(), d.copyBufferToBuffer(o, 0, w, 0, r.byteLength), s.queue.submit([d.finish()]), await w.mapAsync(GPUMapMode.READ), r.set(new Float32Array(w.getMappedRange())), w.unmap();
    } finally {
      a.destroy(), o.destroy(), w.destroy();
    }
  }
  dispose() {
    this.atlas.destroy(), this.offsets.clear();
  }
}
var ns = `struct Params { size:vec2u, origin:vec2i, mode:u32, opacity:f32 }
@group(0) @binding(0) var<storage,read> backdrop:array<vec4f>;
@group(0) @binding(1) var<storage,read> layer:array<vec4f>;
@group(0) @binding(2) var outputImage:texture_storage_2d<FORMAT,write>;
@group(0) @binding(3) var<uniform> p:Params;

fn burn(b:vec3f,s:vec3f)->vec3f {
  return select(max(vec3f(0),1.-(1.-b)/max(s,vec3f(1e-30))),vec3f(1),b>=vec3f(1));
}
fn hard(b:vec3f,s:vec3f)->vec3f {
  return select(2.*b*s,1.-2.*(1.-b)*(1.-s),s>vec3f(0.5));
}
fn low(c:vec3f)->f32 {return min(min(c.x,c.y),c.z);}
fn high(c:vec3f)->f32 {return max(max(c.x,c.y),c.z);}
fn sat(c:vec3f)->f32 {return high(c)-low(c);}
fn lum(c:vec3f)->f32 {return dot(c,vec3f(0.3,0.59,0.11));}
fn tone(c:vec3f,l:f32)->vec3f {
  let v=c-lum(c);
  if(low(v)< -l){return l-v*l/low(v);}
  if(high(v)>1.-l){return l+v*(1.-l)/high(v);}
  return v+l;
}
fn blend(b:vec3f,s:vec3f,m:u32)->vec3f{
  let zero=vec3f(0);
  let one=vec3f(1);
  switch m {
    case 2:{return min(b,s);}
    case 3:{return b*s;}
    case 4:{return burn(b,s);}
    case 5:{return max(zero,b+s-1.);}
    case 6:{return select(b,s,dot(s,one)<dot(b,one));}
    case 7:{return max(b,s);}
    case 8:{return b+s-b*s;}
    case 9:{return 1.-burn(1.-b,1.-s);}
    case 10:{return min(one,b+s);}
    case 11:{return select(b,s,dot(s,one)>dot(b,one));}
    case 12:{return hard(s,b);}
    case 13:{
      let d=select(b*((16.*b-12.)*b+4.),sqrt(b),b>vec3f(0.25));
      return b+(2.*s-1.)*select(b*(1.-b),d-b,s>vec3f(0.5));
    }
    case 14:{return hard(b,s);}
    case 15:{return select(burn(b,2.*s),1.-burn(1.-b,2.-2.*s),s>=vec3f(0.5));}
    case 16:{return saturate(b+2.*s-1.);}
    case 17:{return select(min(b,2.*s),max(b,2.*s-1.),s>=vec3f(0.5));}
    case 18:{return step(one,b+s);}
    case 19:{return abs(b-s);}
    case 20:{return b+s-2.*b*s;}
    case 21:{return max(zero,b-s);}
    case 22:{return select(min(one,b/max(s,vec3f(1e-30))),one,s==zero);}
    case 23:{return tone((s-low(s))*sat(b)/max(sat(s),1e-30),lum(b));}
    case 24:{return tone((b-low(b))*sat(s)/max(sat(b),1e-30),lum(b));}
    case 25:{return tone(s,lum(b));}
    case 26:{return tone(b,lum(s));}
    default:{return s;}
  }
}
fn threshold(xy:vec2u)->f32{
 var n=(xy.x*0x9e3779b9u)^(xy.y*0x85ebca6bu);
 n=(n^(n>>16u))*0x7feb352du;
 n=(n^(n>>15u))*0x846ca68bu;
 return f32((n^(n>>16u))>>8u)/16777216.;
}
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id:vec3u){
 if(any(id.xy>=p.size)){return;}
 let k=id.y*p.size.x+id.x;
 let d=backdrop[k];
 let s=layer[k];
 var a=s.a*p.opacity;
 var result=d;
 if(p.mode==1u){a=select(0.,1.,threshold(id.xy+vec2u(p.origin))<a);}
 if(p.mode==0u){
   result=d*(1.-a)+s*p.opacity;
 }else if(a>0.){
   let color=saturate(s.rgb/s.a);
   let base=saturate(d.rgb/max(d.a,1e-30));
   let overlap=blend(base,color,p.mode);
   result=vec4f(d.rgb*(1.-a)+mix(color,overlap,d.a)*a,a+d.a*(1.-a));
 }
 textureStore(outputImage,id.xy,result);
}
`;
function is(n, t, e = !0) {
  return n || t ? (E(e, "UnsupportedPrecision", "rgba32float"), "rgba32float") : "rgba16float";
}
class bt {
  constructor(t) {
    this.device = t, t.lost.then(() => {
      this.invalidate();
    }), t.onuncapturederror = (e) => this.errors.push(e.error.message);
  }
  device;
  inFlightPeak = 0;
  compute;
  async process(t, e, i) {
    this.check();
    try {
      this.inFlightPeak = Math.max(
        this.inFlightPeak,
        e.reduce((s, c) => s + c.byteLength, i * 8)
      );
      const r = await (this.compute ??= new Qi(this.device)).process(
        t,
        e,
        i
      );
      return this.check(), this.submissions++, r;
    } catch (r) {
      throw r instanceof DOMException && r.name === "AbortError" && this.invalidate(), this.check(), r;
    }
  }
  correct(t, e) {
    return this.process(ze, [t, e], t.length);
  }
  glyphs;
  check() {
    E(!this.dead, "DeviceLost", "WebGPU");
  }
  atlasLimit = 16 * 1024 ** 2;
  get residentBytes() {
    const t = this.buffers;
    return (this.glyphs?.capacity ?? 0) + (t ? t.read.size + t.uniform.size + t.input.reduce((e, i) => e + i.size, 0) + t.w * t.h * (t.format === "rgba32float" ? 16 : 8) : 0);
  }
  clearPools() {
    this.release(), this.glyphs?.dispose(), this.glyphs = void 0;
  }
  atlas() {
    return this.check(), this.glyphs ??= new ts(this.device, this.atlasLimit);
  }
  pipelines = /* @__PURE__ */ new Map();
  buffers;
  dead = !1;
  submissions = 0;
  errors = [];
  static async create() {
    const t = await navigator.gpu?.requestAdapter();
    return E(t, "UnsupportedBackend", "WebGPU"), new bt(await t.requestDevice());
  }
  release() {
    if (!this.buffers) return;
    const { out: t, input: e, uniform: i, read: r } = this.buffers;
    for (const s of [t, ...e, i, r]) s.destroy();
    this.buffers = void 0;
  }
  invalidate() {
    this.dead = !0, this.clearPools(), this.pipelines.clear();
  }
  dispose() {
    this.invalidate(), this.device.destroy();
  }
  async pipeline(t) {
    if (!this.pipelines.has(t)) {
      const e = this.device.createShaderModule({
        code: ns.replace("FORMAT", t)
      }), i = (await e.getCompilationInfo()).messages.filter(
        (s) => s.type === "error"
      );
      E(
        !i.length,
        "ShaderError",
        i.map((s) => s.lineNum + " " + s.message).join(`
`)
      );
      const r = await this.device.createComputePipelineAsync({
        layout: "auto",
        compute: { module: e, entryPoint: "main" }
      });
      this.pipelines.set(t, r);
    }
    return this.pipelines.get(t);
  }
  targets(t, e, i) {
    const r = this.buffers;
    if (r && r.w === t && r.h === e && r.format === i) return r;
    this.release();
    const s = this.device;
    E(
      t <= s.limits.maxTextureDimension2D && e <= s.limits.maxTextureDimension2D && t * e * 16 <= s.limits.maxStorageBufferBindingSize,
      "UnsupportedPrecision",
      i
    );
    const c = Math.ceil(t * (i === "rgba32float" ? 16 : 8) / 256) * 256, l = [0, 1].map(
      () => s.createBuffer({
        size: t * e * 16,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
      })
    ), f = s.createBuffer({
      size: 32,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
    }), a = s.createTexture({
      size: [t, e],
      format: i,
      usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC
    }), o = s.createBuffer({
      size: c * e,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
    });
    return this.buffers = { w: t, h: e, format: i, input: l, uniform: f, out: a, read: o, pitch: c };
  }
  async submit(t, e, i, r, s, c, l, f) {
    if (this.dead) throw new Y("DeviceLost", "WebGPU");
    try {
      const a = await this.pipeline(f);
      if (this.dead) throw new Y("DeviceLost", "WebGPU");
      const o = t.length / (4 * l), { input: w, uniform: p, out: d, read: g, pitch: u } = this.targets(l, o, f);
      this.inFlightPeak = Math.max(
        this.inFlightPeak,
        this.residentBytes - (this.glyphs?.capacity ?? 0)
      );
      const h = this.device, m = new Int32Array([l, o, s, c, i, 0, 0, 0]);
      new Float32Array(m.buffer)[5] = r, h.queue.writeBuffer(p, 0, m), h.queue.writeBuffer(w[0], 0, t), h.queue.writeBuffer(w[1], 0, e);
      const v = h.createBindGroup({
        layout: a.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: w[0] } },
          { binding: 1, resource: { buffer: w[1] } },
          { binding: 2, resource: d.createView() },
          { binding: 3, resource: { buffer: p } }
        ]
      }), y = h.createCommandEncoder(), b = y.beginComputePass();
      b.setPipeline(a), b.setBindGroup(0, v), b.dispatchWorkgroups(Math.ceil(l / 8), Math.ceil(o / 8)), b.end(), y.copyTextureToBuffer(
        { texture: d },
        { buffer: g, bytesPerRow: u },
        [l, o]
      ), h.queue.submit([y.finish()]), this.submissions++, await g.mapAsync(GPUMapMode.READ);
      try {
        const S = g.getMappedRange(), x = f === "rgba32float" ? new Float32Array(S) : new Float16Array(S), P = u / x.BYTES_PER_ELEMENT;
        for (let I = 0; I < o; I++)
          t.set(x.subarray(I * P, I * P + l * 4), I * l * 4);
      } finally {
        g.unmap();
      }
      E(!this.errors.length, "GpuValidation", this.errors.join(`
`));
    } catch (a) {
      throw a instanceof DOMException && a.name === "AbortError" && this.invalidate(), this.check(), a;
    }
  }
}
function wt(n) {
  const t = "./wasm/" + n;
  return new URL(t, import.meta.url);
}
Uint32Array.from({ length: 256 }, (n, t) => {
  for (let e = 0; e < 8; e++) t = t >>> 1 ^ (t & 1 ? 3988292384 : 0);
  return t;
});
let _n, ss;
function rs() {
  return ss ??= (async () => {
    const n = await import(
      /* @vite-ignore */
      wt("nanorp-core.js").href
    );
    return _n = (await n.default()).memory, n;
  })();
}
async function at(n) {
  for (const t of await Promise.allSettled(n))
    if (t.status === "rejected") throw t.reason;
}
class as {
  worker = new Worker(new URL(
    /* @vite-ignore */
    "" + new URL("worker-UpUARcPb.js", import.meta.url).href,
    import.meta.url
  ), {
    type: "module"
  });
  pending;
  failure;
  memory = 0;
  constructor() {
    this.worker.onmessage = ({ data: t }) => {
      if (t.error) {
        this.failure = new Y("WorkerFailed", t.error), this.pending?.reject(this.failure), this.pending = void 0;
        return;
      }
      this.memory = t.memory, this.pending.resolve(t), this.pending = void 0;
    }, this.worker.onerror = (t) => {
      this.failure = new Y("WorkerFailed", t.message), this.pending?.reject(this.failure);
    };
  }
  run(t) {
    return new Promise((e, i) => {
      if (this.failure) throw this.failure;
      this.pending = { resolve: e, reject: i }, this.worker.postMessage(
        t,
        "patch" in t && t.patch ? [t.patch.buffer] : []
      );
    });
  }
}
class os {
  constructor(t) {
    this.limit = t;
  }
  limit;
  edges;
  dirty = !1;
  async sync() {
    this.dirty && (await at(
      this.lanes.map(async (t) => {
        await t.run({ sync: !0 });
      })
    ), this.dirty = !1);
  }
  lanes = Array.from(
    {
      length: navigator.hardwareConcurrency >= 8 ? 8 : navigator.hardwareConcurrency >= 4 ? 4 : 2
    },
    () => new as()
  );
  slots = /* @__PURE__ */ new Map();
  next = 1;
  free = [];
  band = 256 / this.lanes.length;
  bytes = 0;
  get memory() {
    return this.lanes.reduce((t, e) => t + e.memory, 0);
  }
  invalidate() {
    for (const { id: t } of this.slots.values())
      for (const e of this.lanes) e.worker.postMessage({ drop: t });
    this.slots.clear(), this.free.length = 0, this.next = 1, this.edges = void 0, this.bytes = 0;
  }
  dispose() {
    for (const t of this.lanes) t.worker.terminate();
  }
  key(t, e) {
    return e * 8388608 + t;
  }
  has(t, e) {
    return this.slots.has(this.key(t, e));
  }
  touch(t, e) {
    const i = this.key(t, e), r = this.slots.get(i);
    return r ? (this.slots.delete(i), this.slots.set(i, r), r.id) : 0;
  }
  insert(t, e, i, r, s) {
    this.dirty = !0;
    const c = i instanceof Uint8ClampedArray, l = c ? new Uint32Array(i.buffer, i.byteOffset, i.length / 4) : i, f = c ? 1 : 4, a = 256 * f;
    let o = c && r === 256 && s === 256;
    if (o) {
      for (let d = 1; d < l.length; d++)
        if (l[d] !== l[0]) {
          o = !1;
          break;
        }
    }
    const w = o ? 4 * this.lanes.length : a * (256 + this.lanes.length) * 4;
    for (; this.bytes + w > this.limit; ) {
      const [d, g] = this.slots.entries().next().value;
      this.slots.delete(d), this.bytes -= g.bytes, this.free.push(g.id);
      for (const u of this.lanes) u.worker.postMessage({ drop: g.id });
    }
    const p = this.free.pop() ?? this.next++;
    for (const [d, g] of this.lanes.entries()) {
      const u = o ? 1 : a * (this.band + 1), h = c ? new Uint32Array(u) : new Float32Array(u);
      if (o) h[0] = l[0];
      else
        for (let m = 0; m <= this.band; m++) {
          const v = (d * this.band + m) % 256;
          v < s && h.set(
            l.subarray(v * r * f, (v + 1) * r * f),
            m * a
          );
        }
      g.worker.postMessage({ id: p, tile: h }, [h.buffer]);
    }
    this.bytes += w, this.slots.set(this.key(t, e), { id: p, bytes: w });
  }
  async sample(t, e, i, r, s, c) {
    this.dirty = !1;
    const [l, f, a, o] = i, w = a - l + 2, p = new Uint32Array(w * (o - f + 2));
    for (let k = f; k < o; k++)
      for (let _ = l; _ < a; _++) {
        const U = this.touch(_, k);
        if (!U) throw Error("可见采样块已被回收");
        p[(k - f + 1) * w + _ - l + 1] = U;
      }
    const d = new Int32Array([t.width, r, l, f, w, this.band]), g = new Uint32Array(t.width * t.height);
    c && g.fill(c);
    const u = (k, _) => Math.fround(Math.fround((_ + 0.5) * e[k]) + e[k === 0 ? 4 : 5]), h = (k) => (k & 255) / this.band | 0, m = this.lanes.map(() => ({
      lines: [],
      offsets: []
    })), v = Math.max(-1, Math.floor(u(0, 0) - 0.5)), y = Math.min(r, Math.floor(u(0, t.width - 1) - 0.5) + 1), b = Math.max(-1, Math.floor(u(3, 0) - 0.5)), S = Math.min(s, Math.floor(u(3, t.height - 1) - 0.5) + 1), x = y - v + 1, P = S - b + 1, I = P <= this.band * 5 && x * P <= 65536;
    for (let k = 0; k < t.height; k++) {
      const _ = u(3, k);
      if (_ < 0 || _ >= s) continue;
      const U = m[I ? Math.floor(k * this.lanes.length / t.height) : h(Math.floor(_ - 0.5))];
      U.lines.push(_), U.offsets.push(k * t.width);
    }
    let M;
    if (I) {
      const k = this.lanes.map(() => []);
      for (let A = b; A <= S; A++) k[h(A)].push(A);
      const _ = new Float32Array(P * x * 4), U = new Int32Array([l, f, w, this.band, v, x]);
      await at(
        k.map(async (A, R) => {
          if (!A.length) return;
          const { pixels: C } = await this.lanes[R].run({
            args: U,
            grid: p,
            extract: new Int32Array(A)
          }), j = new Float32Array(C.buffer);
          A.forEach(
            (T, $) => _.set(
              j.subarray($ * x * 4, ($ + 1) * x * 4),
              (T - b) * x * 4
            )
          );
        })
      ), M = _;
    }
    return await at(
      m.map(async ({ lines: k, offsets: _ }, U) => {
        if (!k.length) return;
        const A = { args: d, inv: e, lines: new Float32Array(k) }, R = Math.floor(k[0] - 0.5), C = Math.floor(k.at(-1) - 0.5) + 2, { pixels: j } = await this.lanes[U].run(
          M ? {
            ...A,
            args: new Int32Array([t.width, r, v, R, x]),
            patch: M.slice(
              (R - b) * x * 4,
              (C - b) * x * 4
            )
          } : { ...A, grid: p }
        );
        for (let T = 0; T < k.length; T++)
          g.set(
            j.subarray(T * t.width, (T + 1) * t.width),
            _[T]
          );
      })
    ), new Uint8ClampedArray(g.buffer);
  }
}
function cs(n, t, e, i, r) {
  const [s, c, l, f] = n, [a, o, w, p] = t, d = (h, m) => {
    if (!e) return h < 256 ? 0 : 1 / 0;
    const v = (t[m] - e[m]) * (m < 2 ? -1 : 1);
    return v > 0 ? h / v : 1 / 0;
  }, g = [], u = e ? 3 : 1;
  for (let h = Math.max(0, c - u); h < f + u && h * 256 < r; h++)
    for (let m = Math.max(0, s - u); m < l + u && m * 256 < i; m++) {
      if (m >= s && m < l && h >= c && h < f) continue;
      const v = Math.max(
        m < s ? d(a - 256 * (m + 1), 0) : m >= l ? d(m * 256 - w, 2) : 0,
        h < c ? d(o - 256 * (h + 1), 1) : h >= f ? d(h * 256 - p, 3) : 0
      );
      v <= 48 && g.push({ i: m, j: h, eta: v });
    }
  return g.sort((h, m) => h.eta - m.eta);
}
function* ls(n, t, e, i, r) {
  const { width: s, height: c, transform: l } = n, f = -l[4], a = -l[5], o = f + s, w = a + c, p = Math.max(0, Math.floor(f / i) * i), d = Math.min(t, Math.ceil(o / i) * i), g = Math.max(0, Math.floor(a / i) * i), u = Math.min(e, Math.ceil(w / i) * i);
  if (p >= d || g >= u || (s + 3 * i) * (c + 3 * i) * 4 > r.blocks.limit)
    return;
  const h = [], m = [], v = (y, b, S) => r.panning ? y > 0 && (!r.grid || b <= Math.max(i / 2, 16 * y)) : s >= i && c >= i && b < Math.min(i * 0.75, Math.ceil(S / i) * (r.grid ? 8 : 20));
  p > 0 && v(-r.vx, f - p, c) && h.push(p - i), d < t && v(r.vx, d - o, c) && h.push(d), g > 0 && v(-r.vy, a - g, s) && m.push(g - i), u < e && v(r.vy, u - w, s) && m.push(u);
  for (const y of m) for (let b = p; b < d; b += i) yield [b, y];
  for (const y of h) for (let b = g; b < u; b += i) yield [y, b];
  for (const y of m) for (const b of h) yield [b, y];
}
class Ae {
  constructor(t) {
    this.limit = t;
  }
  limit;
  bytes = 0;
  peak = 0;
  hits = 0;
  entries = /* @__PURE__ */ new Map();
  resize(t) {
    for (this.limit = t; this.bytes > t; ) this.drop(this.entries.keys().next().value);
  }
  has(t) {
    return this.entries.has(t);
  }
  get(t) {
    const e = this.entries.get(t);
    if (e)
      return this.entries.delete(t), this.entries.set(t, e), this.hits++, e.value;
  }
  put(t, e, i = e.byteLength) {
    if (this.drop(t), !(i > this.limit)) {
      for (; this.bytes + i > this.limit; )
        this.drop(this.entries.keys().next().value);
      this.entries.set(t, { value: e, bytes: i }), this.bytes += i, this.peak = Math.max(this.peak, this.bytes);
    }
  }
  drop(t) {
    const e = this.entries.get(t);
    e && (this.entries.delete(t), this.bytes -= e.bytes);
  }
  invalidate(t = () => !0) {
    for (const e of this.entries.keys()) t(e) && this.drop(e);
  }
}
function fs(n, t) {
  if (n.structure !== t.structure) return null;
  const e = /* @__PURE__ */ new Set();
  for (const [i, r] of t.tiles) {
    const s = n.tiles.get(i);
    for (const c of [...Object.keys(r), ...Object.keys(s)])
      r[c] !== s[c] && e.add(c);
  }
  return e.size && !t.local ? null : e;
}
class hs {
  frames;
  blocks;
  previous;
  epoch = 0;
  rendered = 0;
  predicted = 0;
  direct = 0;
  prior;
  stationary = !1;
  vx = 0;
  vy = 0;
  get panning() {
    return this.vx !== 0 || this.vy !== 0;
  }
  move(t) {
    const e = this.prior;
    this.stationary = !!e && e.width === t.width && e.height === t.height && t.transform.every((i, r) => e.transform[r] === i), this.prior = t, this.vx = this.vy = 0, e && e.width === t.width && e.height === t.height && t.transform.slice(0, 4).every((i, r) => e.transform[r] === i) && (this.vx = e.transform[4] - t.transform[4], this.vy = e.transform[5] - t.transform[5]);
  }
  partial;
  grid;
  failedPrediction;
  predictionFailures = 0;
  constructor(t, e) {
    this.blocks = new Ae(t), this.frames = new Ae(e);
  }
  prepare(t, e, i, r) {
    const s = /* @__PURE__ */ new Map(), c = Object.entries(e).map(([w, p]) => p.raster ? (s.set(w, p.raster.tiles), [w, { ...p, raster: { ...p.raster, tiles: void 0 } }]) : [w, p]), l = JSON.stringify([
      t,
      c,
      Object.entries(i).map(([w, p]) => [w, p.layoutKey ?? p.path]),
      r
    ]), f = Object.values(t.layers).every(
      (w) => w.kind === "raster" && !w.transform.length && !w.masks.length && !w.clipBaseId
    ), a = { structure: l, tiles: s, local: f }, o = this.previous ? fs(this.previous, a) : null;
    if (this.previous = a, (o === null || o.size) && (this.epoch++, this.grid = void 0, this.prior = void 0, this.failedPrediction = void 0, this.partial = void 0), !o) {
      this.frames.invalidate(), this.blocks.invalidate();
      return;
    }
    o.size && (this.frames.invalidate(), this.blocks.invalidate((w) => {
      const [p, d, g, u] = w.split(",").map(Number);
      for (let h = Math.floor(d / 256); h * 256 < d + u; h++)
        for (let m = Math.floor(p / 256); m * 256 < p + g; m++)
          if (o.has(m + "," + h)) return !0;
      return !1;
    }));
  }
}
const us = "eri.color-stack.v1", In = "eri.image-graph.v1", Ee = (n) => n !== null && typeof n == "object" && !Array.isArray(n);
function _e(n, t, e) {
  E(
    Ee(n) && Object.keys(n).length === t.length && t.every((i) => Object.hasOwn(n, i)),
    "InvalidParameters",
    e
  );
}
const me = [-100, 100], Le = [0, 1], Sn = {
  invert: {},
  desaturate: { method: [0, 5, !0] },
  posterize: { steps: [2, 255, !0] },
  threshold: { threshold: [0, 255, !0] },
  "brightness-contrast": { brightness: me, contrast: me },
  exposure: { ev: [-10, 10] },
  "hue-saturation": { hue: [-180, 180], saturation: me },
  "color-balance": { red: me, green: me, blue: me },
  levels: { black: Le, white: Le, gamma: [0.1, 10], low: Le, high: Le },
  curves: {}
}, Pn = Object.keys(Sn);
function En(n, t, e) {
  return _e(t, Object.keys(n), e), Object.entries(n).map(([i, [r, s, c]]) => (E(
    Number.isFinite(t[i]) && t[i] >= r && t[i] <= s && (!c || Number.isInteger(t[i])),
    "InvalidParameters",
    e + "." + i
  ), t[i]));
}
function dt(n, t, e, i) {
  const r = Pn.indexOf(n);
  E(r >= 0 && t === 1, "UnsupportedEffect", i);
  let s = [];
  if (n === "curves") {
    _e(e, ["channels"], i);
    const c = e.channels, l = ["rgb", "r", "g", "b"];
    E(
      Ee(c) && Object.keys(c).length > 0 && Object.keys(c).every((f) => l.includes(f)),
      "InvalidParameters",
      i
    );
    for (const f of l) {
      if (!Object.hasOwn(c, f)) {
        s.push(0);
        continue;
      }
      const a = c[f];
      E(
        Array.isArray(a) && a.length >= 2 && a.length <= 256,
        "InvalidParameters",
        i
      ), s.push(a.length);
      let o = -1;
      for (const w of a)
        E(
          Array.isArray(w) && w.length === 2 && w.every((p) => Number.isFinite(p) && p >= 0 && p <= 1) && Math.fround(w[0]) > o,
          "InvalidParameters",
          i
        ), o = Math.fround(w[0]), s.push(...w);
    }
  } else
    s = En(Sn[n], e, i), n === "levels" && E(
      Math.fround(e.black) < Math.fround(e.white),
      "InvalidParameters",
      i
    );
  return [2 + s.length, r, ...s];
}
function ds(n) {
  const { effectId: t, parameters: e, target: i } = n.payload;
  E(
    i?.mode === "below" || i?.mode === "layer" && typeof i.layerId == "string",
    "InvalidTarget",
    n.id
  );
  const r = n.extensions?.["com.ericore.adjustment-composite"];
  if (r !== void 0 && E(
    r?.schemaVersion === 1 && r.data === "layer" && Array.isArray(r.resourceDependencies) && !r.resourceDependencies.length,
    "InvalidComposite",
    n.id
  ), t === In)
    return E(
      i.mode === "layer" && r === void 0,
      "InvalidTarget",
      n.id
    ), { program: new Float32Array(), overlay: !1 };
  if (t === "curves")
    return {
      program: new Float32Array(dt(t, 1, e, n.id)),
      overlay: !1
    };
  E(t === us, "UnsupportedEffect", n.id), _e(e, ["items"], n.id), E(
    Array.isArray(e.items) && e.items.length >= 1 && e.items.length <= 32,
    "InvalidStack",
    n.id
  );
  const s = [];
  for (const [c, l] of e.items.entries()) {
    const f = n.id + "/" + c;
    _e(l, ["enabled", "effect"], f), _e(l.effect, ["id", "version", "parameters"], f), E(typeof l.enabled == "boolean", "InvalidStack", f);
    const a = l.effect, o = dt(a.id, a.version, a.parameters, f);
    l.enabled && s.push(...o);
  }
  return { program: new Float32Array(s), overlay: r !== void 0 };
}
var ps = `@group(0) @binding(0) var<storage,read> pixels:array<vec4f>;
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
`;
const Un = [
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
  ...Pn
];
function He(n, t, e) {
  E(
    Ee(n) && Object.keys(n).every((i) => t.includes(i)),
    "GraphNode",
    e
  );
}
function gs(n, t, e) {
  const { id: i, type: r } = n;
  He(n, ["id", "type", "enabled", "version", "parameters", "layerId"], i), E(
    Un.includes(r) && (n.version === void 0 || n.version === 1),
    "UnsupportedNode",
    i
  );
  const s = n.enabled === void 0 ? !0 : n.enabled;
  E(
    typeof s == "boolean" && (s || ![
      "input.layer",
      "input.color",
      "channel",
      "channel.srgb",
      "to-srgb",
      "to-linear"
    ].includes(r)),
    "GraphNode",
    i
  ), E(
    n.layerId === void 0 || r === "input.layer" && typeof n.layerId == "string" && !/^0{8}-0{4}-0{4}-0{4}-0{12}$/.test(n.layerId),
    "GraphLayer",
    i
  );
  const c = {
    id: i,
    type: r,
    enabled: s,
    inputs: { image: "linear" },
    output: "linear",
    args: [],
    links: [],
    pad: [0, 0]
  }, l = n.parameters ?? {}, f = (a) => En(a, l, i);
  switch (r) {
    case "input.layer":
      c.layer = n.layerId ?? e, E(
        typeof c.layer == "string" && t[c.layer]?.kind === "raster",
        "GraphLayer",
        i
      ), c.inputs = {}, f({});
      break;
    case "input.color":
      c.inputs = {}, c.args = f({
        red: [0, 64],
        green: [0, 64],
        blue: [0, 64],
        alpha: [0, 1]
      });
      break;
    case "channel":
    case "channel.srgb":
      c.inputs.image = r === "channel" ? "linear" : "srgb", c.output = "mask", c.args = f({ index: [0, 4, !0] });
      break;
    case "invert-mask":
      c.inputs = { mask: "mask" }, c.output = "mask", f({});
      break;
    case "mask":
      c.inputs.mask = "mask", f({});
      break;
    case "mix":
    case "over":
    case "multiply":
    case "screen":
      c.inputs = { base: "linear", top: "linear" }, c.args = f({ opacity: [0, 1] });
      break;
    case "to-srgb":
      c.output = "srgb", f({});
      break;
    case "to-linear":
      c.inputs.image = "srgb", f({});
      break;
    case "gaussian-blur": {
      const [a] = f({ radius: [1, 64, !0] }), o = Array.from(
        { length: 2 * a + 1 },
        (p, d) => Math.exp(-0.5 * ((d - a) / Math.max(0.5, a / 3)) ** 2)
      ), w = o.reduce((p, d) => p + d);
      c.args = [a, ...o.map((p) => p / w)], c.pad = [a, a];
      break;
    }
    case "motion-blur": {
      const [a, o] = f({ distance: [1, 256], angle: [-180, 180] }), w = Math.fround(Math.cos(o * Math.PI / 180) * a), p = Math.fround(Math.sin(o * Math.PI / 180) * a);
      c.args = [Math.ceil(a), w, p], c.pad = [Math.ceil(Math.abs(w) / 2), Math.ceil(Math.abs(p) / 2)];
      break;
    }
    case "sharpen":
      c.args = f({ amount: [0, 300] }), c.pad = [1, 1];
      break;
    case "denoise":
      c.args = f({ radius: [1, 6, !0], threshold: [0.01, 1] }), c.pad = [c.args[0], c.args[0]];
      break;
    default:
      c.args = dt(r, 1, l, i);
  }
  return s || (c.pad = [0, 0]), c;
}
function ms(n, t, e) {
  E(
    Ee(n) && n.version === 1 && Array.isArray(n.nodes) && n.nodes.length >= 1 && n.nodes.length <= 128 && Array.isArray(n.connections) && n.connections.length <= 256,
    "GraphLimit",
    e
  ), He(
    n,
    [
      "version",
      "nodes",
      "connections",
      "output",
      "editor",
      "controls",
      "groups"
    ],
    e
  ), E(t[e]?.kind === "raster", "GraphLayer", e);
  const i = /* @__PURE__ */ new Map();
  for (const p of n.nodes)
    E(
      Ee(p) && typeof p.id == "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(p.id) && !i.has(p.id),
      "GraphNode",
      p?.id ?? e
    ), i.set(p.id, gs(p, t, e));
  const r = (p, d) => {
    E(
      typeof p == "string" && p.split(".").length === 2,
      "GraphPort",
      String(p)
    );
    const [g, u] = p.split("."), h = i.get(g);
    return E(
      h && (d ? u === (h.output === "mask" ? "mask" : "image") : Object.hasOwn(h.inputs, u)),
      "GraphPort",
      p
    ), { step: h, kind: d ? h.output : h.inputs[u] };
  }, s = /* @__PURE__ */ new Map();
  for (const p of n.connections) {
    E(Array.isArray(p) && p.length === 2, "GraphPort", e);
    const d = r(p[0], !0), g = r(p[1], !1);
    E(
      d.kind === g.kind && !s.has(p[1]),
      "GraphPort",
      p[1]
    ), s.set(p[1], d.step.id);
  }
  const c = r(n.output, !0);
  E(c.kind === "linear", "GraphOutput", n.output);
  const l = [], f = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map();
  function o(p) {
    if (a.has(p.id)) return a.get(p.id);
    E(!f.has(p.id), "GraphCycle", p.id), f.add(p.id);
    let d = 0, g = 0;
    for (const h of Object.keys(p.inputs)) {
      const m = p.id + "." + h, v = s.get(m);
      E(v, "GraphPort", m), p.links.push(v);
      const [y, b] = o(i.get(v));
      d = Math.max(d, y), g = Math.max(g, b);
    }
    f.delete(p.id), l.push(p);
    const u = [d + p.pad[0], g + p.pad[1]];
    return a.set(p.id, u), u;
  }
  const w = o(c.step);
  E(
    l.length === i.size,
    "UnreachableNode",
    [...i.keys()].find((p) => !a.has(p)) ?? e
  );
  for (const p of ["controls", "groups"]) {
    const d = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Set();
    E(n[p] == null || Array.isArray(n[p]), "GraphNode", p);
    for (const u of n[p] ?? [])
      if (E(
        typeof u?.name == "string" && u.name.trim() && !d.has(u.name),
        "GraphNode",
        p
      ), d.add(u.name), p === "groups") {
        He(u, ["name", "nodes"], u.name), E(
          Array.isArray(u.nodes) && u.nodes.length,
          "GraphNode",
          u.name
        );
        for (const h of u.nodes)
          E(i.has(h) && !g.has(h), "GraphNode", u.name), g.add(h);
      } else {
        He(u, ["name", "node", "parameter"], u.name);
        const h = n.nodes.find((v) => v.id === u.node), m = u.node + "." + u.parameter;
        E(
          h?.parameters && Object.hasOwn(h.parameters, u.parameter) && !g.has(m),
          "GraphNode",
          u.name
        ), g.add(m);
      }
  }
  return {
    steps: l,
    halo: w,
    layers: [...new Set(l.flatMap((p) => p.layer ? [p.layer] : []))]
  };
}
const ys = ps.replace(
  "// COLOR_KERNEL",
  ze.slice(ze.indexOf("fn next"), ze.indexOf("@compute"))
);
function bs(n, [t, e, i, r], s, c) {
  const [l, f] = n.halo, a = Math.max(0, t - l), o = Math.max(0, e - f);
  return [a, o, Math.min(s, t + i + l) - a, Math.min(c, e + r + f) - o];
}
const ot = new Float32Array(4);
async function ws(n, t, e, i, r, s, c, l) {
  const f = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
  for (const p of n.steps)
    for (const d of p.links) a.set(d, (a.get(d) ?? 0) + 1);
  const o = t * e * 4;
  E(o > 0 && o <= 16777216, "GraphRegion", String(o));
  for (const p of n.steps) {
    s.throwIfAborted();
    const [d, g] = p.links.map((h) => f.get(h));
    let u;
    if (!p.enabled) u = d;
    else if (p.layer) {
      u = await i(p.layer), E(u.length === o, "GraphRegion", p.id);
      for (let h = 0; h < o; h += 4)
        if (u[h + 3]) for (let m = h; m < h + 3; m++) u[m] /= u[h + 3];
    } else {
      const h = (v, y) => {
        const b = new Float32Array([t, e, v, ...p.args]);
        return c ? c.process(ys, [y, g ?? ot, b], o) : r.graph(y, g ?? ot, b);
      }, m = Un.indexOf(p.type);
      u = await h(m, d ?? ot), m === 12 && (u = await h(26, u)), E(u.every(Number.isFinite), "GraphOverflow", p.id);
    }
    f.set(p.id, u);
    for (const h of p.links) {
      const m = a.get(h) - 1;
      m || f.delete(h), a.set(h, m);
    }
  }
  const w = f.get(n.steps.at(-1).id);
  for (let p = 0; p < o; p += 4)
    for (let d = p; d < p + 3; d++) w[d] *= w[p + 3];
  return w;
}
const vs = "normal dissolve darken multiply colorBurn linearBurn darkerColor lighten screen colorDodge linearDodge lighterColor overlay softLight hardLight vividLight linearLight pinLight hardMix difference exclusion subtract divide hue saturation color luminosity".split(
  " "
);
function xs(n) {
  const t = /* @__PURE__ */ new Set();
  function e(i, r) {
    const s = [], c = /* @__PURE__ */ new Map(), l = [];
    for (const f of i) {
      const a = n.layers[f];
      E(r <= 128 && a && !t.has(f), "InvalidTree", f), t.add(f);
      const o = vs.indexOf(a.blendMode);
      E(o >= 0, "UnsupportedBlend", f);
      const w = a.kind === "group", p = a.kind === "container" && a.payload.mode === "native";
      w && E(
        ["passThrough", "isolated"].includes(
          a.payload.compositing ?? "passThrough"
        ),
        "UnsupportedGroup",
        f
      );
      const d = {
        bound: [],
        layer: a,
        mode: o,
        pass: w && a.payload.compositing !== "isolated",
        opacity: a.opacity * (a.fillOpacity ?? 1),
        clips: [],
        children: w || p ? e(a.payload.children, r + 1) : []
      };
      if (c.set(f, d), a.kind === "adjustment") {
        if (!a.visible || !d.opacity) continue;
        if (d.effect = ds(a), a.payload.effectId === In && (d.graph = ms(
          a.payload.parameters,
          n.layers,
          a.payload.target.layerId
        )), a.payload.target.mode === "layer") {
          l.push(d);
          continue;
        }
      }
      if (a.clipBaseId) {
        const g = s.at(-1);
        E(
          g && a.clipBaseId === g.layer.id,
          "InvalidClip",
          f
        ), g.clips.push(d);
      } else s.push(d);
    }
    for (const f of l) {
      const a = c.get(f.layer.payload.target.layerId);
      E(
        a && a.layer.kind !== "adjustment",
        "InvalidTarget",
        f.layer.id
      ), a.bound.push(f);
    }
    return s;
  }
  return e(n.rootLayers, 0);
}
function $e(n, t) {
  let e = new DOMMatrix();
  for (const r of t) {
    if (r.kind === "perspective") {
      E(
        r.matrix.length === 9 && r.matrix.every(Number.isFinite),
        "InvalidTransform",
        r.kind
      );
      const [s, c, l, f, a, o, w, p, d] = r.matrix;
      e = new DOMMatrix([
        s,
        f,
        0,
        w,
        c,
        a,
        0,
        p,
        0,
        0,
        1,
        0,
        l,
        o,
        0,
        d
      ]).multiply(e);
      continue;
    }
    E(
      r.kind === "affine" && r.matrix.length === 6 && r.matrix.every(Number.isFinite),
      "UnsupportedTransform",
      r.kind
    ), e = new DOMMatrix(r.matrix).multiply(e);
  }
  const i = n.multiply(e);
  return E(Number.isFinite(i.inverse().a), "InvalidTransform", "matrix"), i;
}
function tn(n, t, e, [i, r, s, c]) {
  const l = e.inverse();
  if (E(Number.isFinite(l.a), "InvalidViewport", "crop"), l.is2D && l.a === 1 && l.d === 1 && l.b === 0 && l.c === 0 && Number.isInteger(l.e) && Number.isInteger(l.f) && [i, r, s, c].every(Number.isSafeInteger)) {
    const m = Math.min(t, Math.max(0, i - l.e)), v = Math.max(0, Math.min(t, i + s - l.e)), y = n.length / (4 * t), b = Math.max(0, r - l.f), S = Math.min(y, r + c - l.f);
    if (m >= v || b >= S) {
      n.fill(0);
      return;
    }
    n.fill(0, 0, b * t * 4), n.fill(0, S * t * 4);
    for (let x = b; x < S; x++)
      n.fill(0, x * t * 4, (x * t + m) * 4), n.fill(0, (x * t + v) * 4, (x + 1) * t * 4);
    return;
  }
  const { a: f, b: a, c: o, d: w, e: p, f: d, m14: g, m24: u, m44: h } = l;
  for (let m = 0; m < n.length; m += 4) {
    const v = m / 4 % t + 0.5, y = Math.floor(m / 4 / t) + 0.5, b = g * v + u * y + h, S = (f * v + o * y + p) / b - i, x = (a * v + w * y + d) / b - r;
    (S < 0 || x < 0 || S >= s || x >= c) && n.fill(0, m, m + 4);
  }
}
async function nn(n, t, e, i, r, s, c, l, f) {
  const { program: a, overlay: o } = t.effect;
  if (!f && !a.length) return;
  const w = t.layer, p = await n.coverage(w, $e(i, w.transform), c, l), d = f ?? await n.correct(e, a), g = t.mode === 1 ? 0 : t.mode, u = (h) => {
    const m = t.opacity * (p ? p[h + 3] : 1);
    if (t.mode !== 1) return m;
    const v = h / 4;
    let y = Math.imul(r + v % c, 2654435769) ^ Math.imul(s + Math.floor(v / c), 2246822507);
    return y = Math.imul(y ^ y >>> 16, 2146121005), y = Math.imul(y ^ y >>> 15, 2221713035), ((y ^ y >>> 16) >>> 8) / 16777216 < m ? 1 : 0;
  };
  if (o) {
    for (let h = 0; h < e.length; h += 4) {
      const m = u(h);
      for (let v = 0; v < 4; v++) d[h + v] *= m;
    }
    await n.combine(e, d, g, 1, r, s, c);
    return;
  }
  if (g) {
    const h = e.slice(), m = d.slice();
    for (let v = 0; v < h.length; v += 4)
      for (const y of [h, m]) {
        const b = y[v + 3];
        if (b) for (let S = 0; S < 3; S++) y[v + S] /= b;
        y[v + 3] = 1;
      }
    await n.combine(h, m, g, 1, r, s, c);
    for (let v = 0; v < h.length; v += 4)
      if (e[v + 3] && d[v + 3])
        for (let y = 0; y < 3; y++) d[v + y] = h[v + y] * d[v + 3];
  }
  for (let h = 0; h < e.length; h += 4) {
    const m = u(h);
    for (let v = 0; v < 4; v++) e[h + v] += m * (d[h + v] - e[h + v]);
  }
}
async function ks(n) {
  const t = new DataView(n.buffer, n.byteOffset, n.length);
  E(
    n.length >= 52 && n.length <= 64 * 1024 * 1024 && Tn.decode(n.subarray(0, 4)) === "TXP1",
    "InvalidPreview",
    "header"
  );
  const [e, i, r, s] = [4, 8, 12, 16].map((f) => t.getInt32(f, !0));
  E(
    r > 0 && s > 0 && r <= 32768 && s <= 32768 && r * s * 8 === n.length - 52 && e + r <= 2147483647 && i + s <= 2147483647,
    "InvalidPreview",
    "size"
  );
  const c = Array.from(
    n.subarray(20, 52),
    (f) => f.toString(16).padStart(2, "0")
  ).join("");
  await Ke(n.subarray(52), c, "preview");
  const l = Float32Array.from(
    new Float16Array(n.buffer, n.byteOffset + 52, r * s * 4)
  );
  for (let f = 0; f < l.length; f += 4) {
    const a = l[f + 3];
    E(a >= 0 && a <= 1, "InvalidPreview", "alpha");
    for (let o = f; o < f + 3; o++)
      E(
        Number.isFinite(l[o]) && (a !== 0 || l[o] === 0),
        "InvalidPreview",
        "pixels"
      );
  }
  return { x: e, y: i, w: r, h: s, pixels: l };
}
const sn = (n) => JSON.stringify([
  n.fontResourceId,
  n.fontFamily,
  n.fontPostScriptName,
  n.fontFaceIndex ?? 0
]);
function rn(n) {
  return E(/^[ -~]{4}$/.test(n), "InvalidTag", n), [...n].reduce((t, e) => t * 256 + e.charCodeAt(0), 0);
}
class vt {
  constructor(t) {
    this.m = t;
  }
  m;
  faces = /* @__PURE__ */ new Map();
  blobs = /* @__PURE__ */ new Map();
  atlas = /* @__PURE__ */ new Map();
  atlasLimit = 32 * 1024 ** 2;
  get memoryBytes() {
    return this.m.HEAPU8.buffer.byteLength;
  }
  atlasBytes = 0;
  fontBytes = 0;
  static async open() {
    const e = await import(
      /* @vite-ignore */
      wt("nanorp-text.mjs").href
    );
    return new vt(await e.default());
  }
  alloc(t) {
    const e = this.m._malloc(Math.max(t.length, 1));
    if (!e) throw new Y("FontBudget", "WASM");
    return this.m.HEAPU8.set(t, e), e;
  }
  async face(t, e, i, r) {
    const s = t[sn(e)];
    E(s, "MissingFont", sn(e));
    const c = e.fontFaceIndex ?? 0, l = Object.entries(e.fontVariationAxes ?? {}).sort(), f = JSON.stringify([s.id, c, l]);
    if (this.faces.has(f)) return this.faces.get(f);
    if (E(
      Number.isSafeInteger(c) && c >= 0 && c <= 65535 && l.length <= 128,
      "InvalidFace",
      f
    ), !this.blobs.has(s.id)) {
      const g = s.bytes ?? await i.read(s.path, r);
      await Ke(g, s.id, "font"), E(
        s.bytes || g.length === s.length,
        "InvalidFont",
        s.id
      ), E(
        this.fontBytes + g.length <= 128 * 1024 ** 2,
        "FontBudget",
        s.id
      ), this.blobs.set(s.id, {
        pointer: this.alloc(g),
        size: g.length
      }), this.fontBytes += g.length;
    }
    const a = this.blobs.get(s.id), o = new ArrayBuffer(l.length * 8);
    l.forEach(([g, u], h) => {
      E(Number.isFinite(u), "InvalidAxis", g), new Uint32Array(o)[h * 2] = rn(g), new Float32Array(o)[h * 2 + 1] = u;
    });
    const w = this.alloc(new Uint8Array(o)), p = this.m._openFace(
      a.pointer,
      a.size,
      c,
      w,
      l.length
    );
    this.m._free(w), E(p, "InvalidFace", f);
    const d = { key: f, pointer: p, ascent: this.m._ascent(p) };
    return this.faces.set(f, d), d;
  }
  shape(t, e, i, r, s, c, l) {
    E(
      i >= 0 && r >= 0 && i + r <= e.length && e.length <= 1048576,
      "InvalidTextRange",
      "shape"
    );
    const f = Object.entries(l).flatMap(([d, g]) => [rn(d), g]), a = new Uint16Array(e.length);
    for (let d = 0; d < e.length; d++) a[d] = e.charCodeAt(d);
    const o = this.alloc(new Uint8Array(a.buffer)), w = this.alloc(new Uint8Array(new Uint32Array(f).buffer)), p = this.alloc(new TextEncoder().encode(c + "\0"));
    try {
      const d = this.m._shape(
        t.pointer,
        o,
        a.length,
        i,
        r,
        s,
        p,
        w,
        f.length / 2
      ) / 4, g = this.m.HEAP32, u = [];
      for (let h = 0; h < g[d]; h++) {
        const m = d + 1 + h * 6;
        u.push({
          id: g[m],
          cluster: g[m + 1],
          ax: g[m + 2],
          ay: g[m + 3],
          dx: g[m + 4],
          dy: g[m + 5]
        });
      }
      return u;
    } finally {
      this.m._free(o), this.m._free(w), this.m._free(p);
    }
  }
  raster(t, e, i, r, s, c = 1) {
    const l = Math.round(i * 64);
    E(l > 0 && l <= 4096 * 64, "InvalidFontSize", String(i));
    const f = [t.key, e, l, r, s, c].join("/"), a = this.atlas.get(f);
    if (a) return a;
    const o = this.m, w = o._malloc(24);
    try {
      E(
        o._raster(t.pointer, e, l, r, s, c, w),
        "GlyphFailed",
        String(e)
      );
      const [p, d, g, u, h, m] = o.HEAP32.subarray(w / 4, w / 4 + 6), v = new Uint8Array(g * u);
      for (let b = 0; b < u; b++)
        v.set(
          o.HEAPU8.subarray(m + b * h, m + b * h + g),
          b * g
        );
      this.atlasBytes + v.length > this.atlasLimit && (this.atlas.clear(), this.atlasBytes = 0);
      const y = { key: f, x: p, y: d, w: g, h: u, data: v };
      return v.length > this.atlasLimit || (this.atlasBytes += v.length, this.atlas.set(f, y)), y;
    } finally {
      o._free(w);
    }
  }
  dispose() {
    for (const t of this.faces.values()) this.m._closeFace(t.pointer);
    for (const t of this.blobs.values()) this.m._free(t.pointer);
    this.faces.clear(), this.blobs.clear(), this.atlas.clear(), this.fontBytes = this.atlasBytes = 0;
  }
}
const xe = (n, t) => n.find((e) => t >= e.start && t < e.start + e.length);
function Ms(n, t) {
  return {
    ...n.defaultParagraphStyle,
    ...xe(n.paragraphRuns, t)?.properties
  };
}
function As(n) {
  return /\p{Script=Arabic}/u.test(n) ? "arab" : /\p{Script=Hebrew}/u.test(n) ? "hebr" : /\p{Script=Han}/u.test(n) ? "hani" : /\p{Script=Latin}/u.test(n) ? "latn" : "";
}
async function _s(n, t, e, i, r, s) {
  const { writingMode: c, frame: l } = e.layout;
  E(
    ["horizontalLtr", "horizontalRtl", "verticalRl"].includes(c),
    "UnsupportedWritingMode",
    c
  );
  const [f, a, o, w] = l, p = c === "verticalRl", d = c === "horizontalRtl", g = [];
  let u = 0, h = 0, m = 0, v = 0;
  for (const y of e.blocks) {
    E(
      y.kind === "text" && !y.glyphOverrides?.length,
      "UnsupportedText",
      y.id
    );
    const b = y.source;
    for (const S of b.matchAll(
      /[^\r\n\u0085\v\f\u2028\u2029]*(?:\r\n|[\r\n\u0085\v\f\u2028\u2029]|$)/g
    )) {
      const x = S.index;
      if (x === b.length && x !== 0) break;
      const P = S[0].replace(/[\r\n\u0085\v\f\u2028\u2029]+$/, ""), I = Ms(y, x);
      E(!I.eriTextPath, "UnsupportedText", y.id);
      const M = n.unicode(P, d), k = I.textOrientation === void 0 ? "mixed" : I.textOrientation;
      E(
        ["mixed", "upright", "sideways"].includes(k),
        "InvalidTextStyle",
        y.id
      );
      const _ = (D) => k === "sideways" || k === "mixed" && !!(M[D] & 128), U = [];
      for (let D = 0; D < P.length; ) {
        s.throwIfAborted();
        const ie = xe(y.styleRuns, D + x), F = { ...y.defaultStyle, ...ie?.properties }, V = F.fontSize ?? 16, se = F.horizontalScale ?? 1, G = F.verticalScale ?? 1;
        E(
          !F.fauxBold && !F.fauxItalic && !F.underline && !F.strikeThrough && (!F.scriptPosition || F.scriptPosition === "normal") && F.autoKerning !== "optical" && (!F.characterAlignment || F.characterAlignment === "roman"),
          "UnsupportedText",
          y.id
        ), E(
          [V, se, G].every((K) => Number.isFinite(K) && K > 0),
          "InvalidTextStyle",
          y.id
        );
        const L = p ? xe(y.tateChuYokoRuns ?? [], D + x) : void 0, W = M[D] & 127, X = p && _(D) && !L, Q = p && !X && !L;
        let H = D, ve = "";
        for (; H < P.length; ) {
          const K = String.fromCodePoint(P.codePointAt(H)), N = As(K);
          if (xe(y.styleRuns, H + x) !== ie || (M[H] & 127) !== W || p && xe(y.tateChuYokoRuns ?? [], H + x) !== L || !L && p && _(H) !== X || !L && N && ve && N !== ve)
            break;
          N && (ve = N), H += K.length;
        }
        E(H > D, "InvalidTextRange", y.id);
        const pe = await t.face(i, F, r, s), B = {
          ...y.defaultStyle.features,
          ...ie?.properties.features
        };
        F.autoKerning === "none" && (B.kern = 0);
        const ee = Q ? 6 : (L ? L.direction === "horizontalRtl" : W % 2) ? 5 : 4, J = t.shape(
          pe,
          P,
          D,
          H - D,
          ee,
          F.language ?? I.language ?? "",
          B
        ), le = /* @__PURE__ */ new Map();
        for (const K of J) {
          E(
            K.id !== 0,
            "MissingGlyph",
            y.id + "@" + (x + K.cluster)
          );
          const N = L ? D : K.cluster;
          le.has(N) || le.set(N, []), le.get(N).push(K);
        }
        const Ue = [...le.keys()].sort((K, N) => K - N);
        for (const [K, N] of Ue.entries()) {
          const Z = Ue[K + 1] ?? H, fe = le.get(N), Re = !P.slice(N, Z).trim();
          let Ce = L ? L.advance : fe.reduce(
            (Xe, Te) => Xe + V * (Q ? -Te.ay * G : Te.ax * se) / 65536,
            0
          );
          if (Z !== P.length) {
            const Xe = y.kerningAdjustments?.find(
              (Te) => Te.position === x + Z
            );
            Ce += V * (p ? G : se) * ((F.tracking ?? 0) / 1e3 + (Xe?.value ?? 0));
          }
          U.push({
            glyphs: fe,
            face: pe,
            style: F,
            start: x + N,
            end: x + Z,
            level: W,
            advance: Ce,
            rotated: X,
            space: Re,
            tcy: L,
            breakAt: Re ? 2 : M[Z - 1] & 256 ? 1 : 0
          });
        }
        D = H;
      }
      const A = p ? w : o, R = (d ? I.endIndent : I.startIndent) ?? 0, C = (d ? I.startIndent : I.endIndent) ?? 0, j = I.firstLineIndent ?? 0, T = U.length ? n.lines(
        Float32Array.from(U, (D) => D.advance),
        Uint8Array.from(U, (D) => D.breakAt),
        A > 0 ? Math.max(1e-4, A - R - C) : A,
        j
      ) : [0];
      let $ = 0;
      for (const D of T) {
        const ie = U.slice($, D), F = n.visual(Uint8Array.from(ie, (B) => B.level)), V = Array.from(F, (B) => ie[B]);
        for (; V.at(-1)?.space; ) V.pop();
        const se = $ === 0 ? j : 0, G = $ === 0 ? v + (I.spaceBefore ?? 0) : 0;
        $ = D;
        const L = V.length ? V.map((B) => B.style) : [y.defaultStyle];
        let W = 0, X = 0;
        for (const [B, ee] of L.entries()) {
          const J = ee.fontSize ?? 16;
          W = Math.max(
            W,
            typeof ee.leading == "number" ? ee.leading : I.lineHeight ?? J * (I.autoLeadingRatio ?? 1.2)
          ), X = Math.max(X, (V[B]?.face.ascent ?? 0.8) * J);
        }
        if (m += G + (u ? W : 0), h = u === 0 || I.leadingReference === "lineTop" ? m + X : h + W + G, v = I.spaceAfter ?? 0, (p ? o : w) > 0 && m >= (p ? o : w))
          return g;
        const Q = A - R - C - se - V.reduce((B, ee) => B + ee.advance, 0), H = I.alignment ?? "start", ve = H === "justify" && D !== U.length ? Math.max(0, Q) / Math.max(1, V.filter((B) => B.space).length) : 0;
        let pe = R + (d ? 0 : se) + (H === "center" ? Q / 2 : H === "end" !== d ? Q : 0);
        for (const B of V) {
          const ee = B.style, J = ee.fontSize ?? 16, le = ee.horizontalScale ?? 1, Ue = ee.verticalScale ?? 1, K = ee.baselineShift ?? 0;
          let N = new DOMMatrix();
          if (!p) N.translateSelf(f + pe, a + h - K);
          else if (N.translateSelf(f + o - m - J / 2 + K, a + pe), B.rotated && N.rotateSelf(90).translateSelf(0, J * (B.face.ascent - 0.5)), B.tcy) {
            const Z = B.glyphs.reduce(
              (Re, Ce) => Re + Ce.ax * J * le / 65536,
              0
            ), fe = B.tcy.fit === "none" ? 1 : Math.min(1, J / Math.max(1, Z));
            N.translateSelf(
              -Z * fe / 2 + (B.tcy.offset?.[0] ?? 0),
              B.advance / 2 + J * (B.face.ascent - 0.5) + (B.tcy.offset?.[1] ?? 0)
            ).scaleSelf(fe, 1);
          }
          N.scaleSelf(le, Ue);
          for (const Z of e.rangeTransforms)
            Z.blockId === y.id && B.end > Z.start && B.start < Z.start + Z.length && (N = $e(new DOMMatrix(), Z.transform).multiply(N));
          for (const Z of B.glyphs) {
            const fe = N.translate(
              Z.dx * J / 65536,
              -Z.dy * J / 65536
            );
            g.push({
              glyph: Z,
              face: B.face,
              style: ee,
              matrix: fe,
              line: u,
              rotated: B.rotated
            }), N.translateSelf(Z.ax * J / 65536, -Z.ay * J / 65536);
          }
          pe += B.advance + (B.space ? ve : 0);
        }
        u++;
      }
    }
  }
  return g;
}
const ct = /* @__PURE__ */ new WeakMap();
function Is(n) {
  const t = new Path2D();
  if (n.kind === "path")
    for (const [e, ...i] of (n.path ?? n).commands) {
      const r = { M: 2, L: 2, Q: 4, C: 6, Z: 0 }[e];
      E(
        i.length === r && i.every(Number.isFinite),
        "InvalidPath",
        e
      );
      const [s, c, l, f, a, o] = i;
      switch (e) {
        case "M":
          t.moveTo(s, c);
          break;
        case "L":
          t.lineTo(s, c);
          break;
        case "Q":
          t.quadraticCurveTo(s, c, l, f);
          break;
        case "C":
          t.bezierCurveTo(s, c, l, f, a, o);
          break;
        case "Z":
          t.closePath();
      }
    }
  else {
    E(n.kind === "preset", "InvalidGeometry", n.kind);
    const [e, i, r, s] = n.bounds, c = r / 2, l = s / 2, f = e + c, a = i + l, o = n.parameters;
    switch (E(
      n.bounds.every(Number.isFinite) && r > 0 && s > 0,
      "InvalidGeometry",
      "bounds"
    ), n.preset) {
      case "rectangle":
        t.rect(e, i, r, s);
        break;
      case "ellipse":
        t.ellipse(f, a, c, l, 0, 0, 2 * Math.PI);
        break;
      case "roundedRectangle":
        E(
          o.cornerRadius >= 0 && o.cornerRadius <= Math.min(c, l),
          "InvalidGeometry",
          "cornerRadius"
        ), t.roundRect(e, i, r, s, o.cornerRadius);
        break;
      case "polygon":
      case "star": {
        const w = n.preset === "star", p = w ? o.pointCount * 2 : o.sideCount;
        E(
          Number.isInteger(p) && p >= (w ? 6 : 3) && p <= 65536 && (!w || o.innerRadiusRatio > 0 && o.innerRadiusRatio <= 1),
          "InvalidGeometry",
          n.preset
        );
        for (let d = 0; d < p; d++) {
          const g = d * 2 * Math.PI / p, u = w && d % 2 ? o.innerRadiusRatio : 1;
          t.lineTo(f + u * c * Math.sin(g), a - u * l * Math.cos(g));
        }
        t.closePath();
        break;
      }
      default:
        throw new Y("UnsupportedPreset", n.preset);
    }
  }
  return t;
}
function Ye(n, t, e) {
  const i = n.m14 * t + n.m24 * e + n.m44;
  return E(Math.abs(i) > 1e-9, "TransformHorizon", "projection"), [(t * n.a + e * n.c + n.e) / i, (t * n.b + e * n.d + n.f) / i];
}
function Rn(n, t, e) {
  const i = n.inverse(), r = [
    [0, 0],
    [0, e],
    [t, e],
    [t, 0]
  ], s = r.map(
    ([d, g]) => Math.sign(i.m14 * d + i.m24 * g + i.m44)
  );
  E(
    s.every((d) => d === s[0]),
    "TransformHorizon",
    "projection"
  );
  const c = r.map(([d, g]) => Ye(i, d, g)), l = c.map((d) => d[0]), f = c.map((d) => d[1]), a = Math.floor(Math.min(...l)) - 1, o = Math.floor(Math.min(...f)) - 1, w = 2 * (Math.ceil(Math.max(...l)) - a + 1), p = 2 * (Math.ceil(Math.max(...f)) - o + 1);
  return E(
    w * p <= 16777216 && w <= 16384 && p <= 16384,
    "TransformLimit",
    "projection"
  ), {
    width: w,
    height: p,
    local: new DOMMatrix().scale(2).translate(-a, -o),
    map: (d, g) => {
      const [u, h] = Ye(i, d, g);
      return Math.floor(2 * (u - a)) + Math.floor(2 * (h - o)) * w;
    }
  };
}
function Cn(n, t, e, i, r) {
  if (!i.is2D) {
    const a = Rn(i, t, e), o = Cn(n, a.width, a.height, a.local, r), w = new Uint8Array(t * e);
    for (let p = 0; p < w.length; p++) {
      const d = p % t, g = Math.floor(p / t);
      w[p] = Math.round(
        (o[a.map(d + 0.25, g + 0.25)] + o[a.map(d + 0.75, g + 0.25)] + o[a.map(d + 0.25, g + 0.75)] + o[a.map(d + 0.75, g + 0.75)]) / 4
      );
    }
    return w;
  }
  if (r?.width === 0) return new Uint8Array(t * e);
  ct.has(n) || ct.set(n, Is(n));
  const s = ct.get(n), c = new OffscreenCanvas(t, e).getContext("2d", {
    willReadFrequently: !0
  });
  if (c.setTransform(i), r)
    E(
      Number.isFinite(r.width) && r.width > 0 && ["butt", "round", "square"].includes(r.cap) && ["bevel", "round", "miter"].includes(r.join) && r.miterLimit >= 1 && r.dash.length % 2 === 0 && r.dash.every((a) => a > 0),
      "InvalidStroke",
      "stroke"
    ), c.lineWidth = r.width, c.lineJoin = r.join, c.lineCap = r.cap, c.miterLimit = r.miterLimit, c.setLineDash(r.dash), c.stroke(s);
  else {
    const a = n.kind === "preset" ? "nonZero" : (n.path ?? n).fillRule;
    E(
      a === "evenOdd" || a === "nonZero",
      "InvalidPath",
      "fillRule"
    ), c.fill(s, a === "evenOdd" ? "evenodd" : "nonzero");
  }
  const l = c.getImageData(0, 0, t, e).data, f = new Uint8Array(t * e);
  for (let a = 0; a < f.length; a++) f[a] = l[4 * a + 3];
  return f;
}
const Ie = { id: "srgb", linear: !1 }, te = { id: "srgb", linear: !0 }, he = (n) => n.id + (n.linear ? "/linear" : "/encoded");
async function Ss(n, t, e, i, r = !1) {
  if (n.kind === "srgb") return r ? te : Ie;
  if (n.kind === "linearSrgb") return te;
  E(n.kind === "icc", "UnsupportedProfile", n.kind);
  const s = t[n.resourceId]?.parts?.[n.part];
  E(s, "MissingProfile", n.resourceId);
  const c = ft("blobs", s.blobId, "bin"), l = await Ke(
    await e.read(c, i),
    s.blobId,
    c
  );
  return E(
    l.length > 0 && l.length <= 32 * 1024 * 1024 && l.length === s.byteLength,
    "InvalidProfile",
    c
  ), { id: s.blobId, linear: r, bytes: l };
}
class xt {
  constructor(t) {
    this.lib = t;
  }
  lib;
  handles = /* @__PURE__ */ new Map();
  static async open() {
    const e = await import(
      /* @vite-ignore */
      wt("nanorp-color.mjs").href
    );
    return new xt(await e.default());
  }
  get memoryBytes() {
    return this.lib.HEAPU8.buffer.byteLength;
  }
  get live() {
    return this.lib._active();
  }
  transform(t, e) {
    const i = he(t) + ">" + he(e), r = this.handles.get(i);
    if (r !== void 0) return r;
    const s = this.lib, c = [];
    try {
      for (const f of [t, e]) {
        const a = f.bytes?.length ?? 0;
        E(f.id === "srgb" || a > 0, "MissingProfile", f.id);
        const o = a ? s._malloc(a) : 0;
        c.push(o, a, Number(f.linear)), a && s.HEAPU8.set(f.bytes, o);
      }
      const l = s._createTransform(...c);
      if (!l)
        throw new Y(
          s._lastError() === 2 ? "UnsupportedProfile" : "InvalidProfile",
          i
        );
      if (this.handles.size === 32) {
        const [f, a] = this.handles.entries().next().value;
        s._release(a), this.handles.delete(f);
      }
      return this.handles.set(i, l), l;
    } finally {
      for (let l = 0; l < c.length; l += 3) s._free(c[l]);
    }
  }
  convert(t, e, i, r = !1) {
    E(i.length % 4 === 0, "LengthMismatch", "RGBA");
    const s = this.transform(t, e), c = this.lib, l = c._malloc(i.byteLength);
    try {
      const f = i.slice();
      if (r)
        for (let a = 0; a < f.length; a += 4) {
          const o = i[a + 3];
          for (let w = 0; w < 3; w++) f[a + w] = o ? i[a + w] / o : 0;
        }
      if (c.HEAPU8.set(new Uint8Array(f.buffer), l), c._convert(s, l, i.length / 4), new Uint8Array(f.buffer).set(c.HEAPU8.subarray(l, l + i.byteLength)), r)
        for (let a = 0; a < f.length; a += 4)
          for (let o = 0; o < 3; o++) f[a + o] *= f[a + 3];
      return f;
    } finally {
      c._free(l);
    }
  }
  importPixels(t, e, i) {
    const r = this.lib, s = "import/" + t;
    let c = this.handles.get(s);
    if (!c) {
      const f = e?.length ?? 0, a = f ? r._malloc(f) : 0;
      try {
        e && r.HEAPU8.set(e, a);
        const o = r._importProfile(a, f, t);
        E(o, "InvalidProfile", s), this.handles.set(s, o), c = o;
      } finally {
        r._free(a);
      }
    }
    const l = r._malloc(i.byteLength);
    try {
      const f = new Uint8Array(
        i.buffer,
        i.byteOffset,
        i.byteLength
      );
      r.HEAPU8.set(f, l), r._convert(c, l, i.length / 4), f.set(r.HEAPU8.subarray(l, l + i.byteLength));
    } finally {
      r._free(l);
    }
  }
  dispose() {
    for (const t of this.handles.values()) this.lib._release(t);
    this.handles.clear();
  }
}
async function Ps(n, t, e, i, r, s) {
  const c = new Uint8ClampedArray(r * s * 4), l = Math.min(e + r, n.picture.width), f = Math.min(i + s, n.picture.height);
  for (let a = Math.max(0, Math.floor(i / 256) * 256); a < f; a += 256)
    for (let o = Math.max(0, Math.floor(e / 256) * 256); o < l; o += 256) {
      const w = 2 * (a / 256 * t.cols + o / 256), p = t.blocks[w], d = t.blocks[w + 1];
      if (!d) continue;
      const g = "clip/" + p;
      let u = n.cache.tiles.get(g);
      if (!u) {
        E(d <= 524288, "ImageLimit", "CLIP tile");
        const { result: h, used: m } = yt(
          await n.source.read(p + "/" + d, n.signal),
          327680
        );
        E(m === d, "InvalidImage", "CLIP zlib"), u = h, n.cache.tiles.put(g, u), n.cache.decodedTiles++;
      }
      for (let h = Math.max(a, i); h < Math.min(a + 256, f); h++)
        for (let m = Math.max(o, e); m < Math.min(o + 256, l); m++) {
          const v = (h - a) * 256 + m - o, y = 65536 + v * 4, b = 4 * ((h - i) * r + m - e);
          c[b] = u[y + 2], c[b + 1] = u[y + 1], c[b + 2] = u[y], c[b + 3] = u[v];
        }
    }
  return mt(c);
}
const Es = {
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
function Us(n) {
  return [0, 1, 2, 4, 0, 2, 4, 8][Math.floor(n / 100)];
}
function Rs(n) {
  return (n < 2 ? 3 : 1) + n % 2;
}
function Cs(n, t, e) {
  const i = new Uint8Array(t * e);
  let r = 0;
  for (let s = 0; s < e; s++)
    for (let c = 0; c < t; ) {
      const l = n[r++], f = l < 128, a = l === 127 || l === 128 ? n[r++] * 256 + n[r++] : f ? l + 1 : 256 - l;
      E(
        a > 0 && c + a <= t && r + (f ? 1 : a) <= n.length,
        "InvalidCompression",
        "XCF RLE"
      );
      for (let o = 0; o < a; o++)
        i[(c + o) * e + s] = n[r + (f ? 0 : o)];
      r += f ? 1 : a, c += a;
    }
  return i;
}
async function Ts(n, t, e, i, r, s) {
  const c = Us(t.precision), l = Math.floor(t.precision / 100);
  let f;
  function a(g, u) {
    if (!f || f.end !== g || g + u - f.start > 1024 ** 2) {
      const m = {
        start: g,
        end: g + u,
        bytes: Promise.resolve().then(
          () => n.source.read(g + "/" + (m.end - g), n.signal)
        )
      };
      f = m;
    } else f.end += u;
    const h = g - f.start;
    return f.bytes.then((m) => m.subarray(h, h + u));
  }
  async function o(g, u, h, m) {
    const v = g.offsets.length === 0, y = v ? 0 : g.offsets[u], b = Rs(g.type), S = c * b, x = h * S, P = ["xcf", y, g.type, h, m].join("/"), I = n.cache.get(P);
    if (I) return I;
    let M;
    if (v) M = new Uint8Array(x);
    else {
      const A = Math.min(
        g.offsets[u + 1] - y,
        t.compression ? x * 2 + 256 : x
      ), R = await a(y, A);
      M = t.compression === 1 ? Cs(R, h, S) : t.compression === 2 ? yt(R, x).result : R;
    }
    if (E(M.length === x, "InvalidImage", P), t.precision === 150 && !t.profile && g.type === 1) {
      const A = mt(
        new Uint8ClampedArray(M.buffer, M.byteOffset, x)
      );
      return n.cache.put(P, A), A;
    }
    const k = new DataView(M.buffer, M.byteOffset, x), _ = (A) => {
      switch (l) {
        case 1:
          return M[A] / 255;
        case 2:
          return k.getUint16(A) / 65535;
        case 3:
          return k.getUint32(A) / 4294967295;
        case 5:
          return k.getFloat16(A);
        case 6:
          return k.getFloat32(A);
        default:
          return k.getFloat64(A);
      }
    };
    let U = new Float32Array(h * 4);
    for (let A = 0; A < h; A++) {
      const R = A * S, C = A * 4;
      if (m) {
        U[C + 3] = _(R);
        continue;
      }
      if (g.type >= 4) {
        const j = M[R] * 3;
        E(
          t.palette && j + 3 <= t.palette.length,
          "InvalidImage",
          "XCF palette"
        );
        for (let T = 0; T < 3; T++) U[C + T] = t.palette[j + T] / 255;
      } else
        for (let j = 0; j < 3; j++)
          U[C + j] = _(R + (b >= 3 ? j * c : 0));
      U[C + 3] = g.type % 2 ? _(R + S - c) : 1;
    }
    if (l >= 5 && E(U.every(Number.isFinite), "InvalidImage", P), !m)
      if (t.profile)
        U = await n.colorPixels(
          w(U),
          { id: "xcf", linear: t.precision % 100 === 0, bytes: t.profile },
          te
        );
      else {
        if (t.precision % 100) {
          for (let A = 0; A < U.length; A++)
            if (A % 4 !== 3) {
              const R = U[A];
              U[A] = R <= 0.04045 ? R / 12.92 : ((R + 0.055) / 1.055) ** 2.4;
            }
        }
        w(U);
      }
    return n.cache.put(P, U), U;
  }
  function w(g) {
    for (let u = 0; u < g.length; u += 4)
      for (let h = u; h < u + 3; h++) g[h] *= g[u + 3];
    return g;
  }
  async function p(g, u, h = !1) {
    const m = new Float32Array(r * s * 4), v = e - g.x, y = i - g.y, b = Math.min(u.w, v + r), S = Math.min(u.h, y + s), x = [];
    async function P(I, M) {
      const k = Math.min(u.w - I, 64), _ = Math.min(u.h - M, 64), U = await o(
        u,
        M / 64 * Math.ceil(u.w / 64) + I / 64,
        k * _,
        h
      ), A = Math.max(I, v), R = Math.min(I + 64, b);
      for (let C = Math.max(M, y); C < Math.min(M + 64, S); C++) {
        const j = ((C - M) * k + A - I) * 4;
        m.set(
          U.subarray(j, j + 4 * (R - A)),
          ((C - y) * r + A - v) * 4
        );
      }
    }
    for (let I = Math.max(0, Math.floor(y / 64) * 64); I < S; I += 64)
      for (let M = Math.max(0, Math.floor(v / 64) * 64); M < b; M += 64)
        x.push(P(M, I)), x.length === 16 && (f = void 0, await Promise.all(x.splice(0)));
    return f = void 0, await Promise.all(x), m;
  }
  async function d(g, u) {
    for (let h = g.length - 1; h >= 0; h--) {
      const m = g[h];
      if (!m.visible || !m.opacity) continue;
      const v = m.mode === 61;
      let y = m.pixels ? await p(m, m.pixels) : await d(
        m.children,
        v ? u.slice() : new Float32Array(u.length)
      );
      const b = m.mask && await p(m, m.mask, !0);
      if (v) {
        for (let x = 0; x < u.length; x++)
          u[x] += (y[x] - u[x]) * m.opacity * (b ? b[x - x % 4 + 3] : 1);
        continue;
      }
      if (b)
        for (let x = 0; x < y.length; x++) y[x] *= b[x - x % 4 + 3];
      m.gamma && (y = await n.colorPixels(y, te, Ie), u = await n.colorPixels(u, te, Ie));
      const S = m.clip ? u.slice() : void 0;
      if (S)
        for (let x = 0; x < u.length; x += 4) {
          const P = u[x + 3];
          if (P) for (let I = x; I < x + 3; I++) u[I] /= P;
          u[x + 3] = 1;
        }
      if (await n.combine(u, y, Es[m.mode] ?? 0, m.opacity, e, i, r), S)
        for (let x = 0; x < u.length; x++) u[x] *= S[x - x % 4 + 3];
      m.gamma && (u = await n.colorPixels(u, Ie, te));
    }
    return u;
  }
  return d(t.layers, new Float32Array(r * s * 4));
}
const re = (n, t) => new Float32Array(n * t * 4);
function Fe(n, t) {
  const e = t.inverse(new Float32Array([n.a, n.b, n.c, n.d, n.e, n.f]));
  return E(e, "InvalidViewport", "matrix"), e;
}
function ke(n, [t, e, i, r], s, c) {
  const l = [
    [t, e],
    [t + i, e],
    [t, e + r],
    [t + i, e + r]
  ].map(([p, d]) => n.transformPoint({ x: p, y: d })), f = l.map((p) => p.x), a = l.map((p) => p.y), o = Math.max(0, Math.floor(Math.min(...f))), w = Math.max(0, Math.floor(Math.min(...a)));
  return [
    o,
    w,
    Math.min(s, Math.ceil(Math.max(...f))) - o,
    Math.min(c, Math.ceil(Math.max(...a))) - w
  ];
}
function lt(n, t, e, i, r = 0) {
  const [s, c, l, f] = ke(n, t, e, i);
  return new Int32Array([e, i, ...t, s, c, s + l, c + f, r]);
}
function Bs(n, t, e, i, r = !1) {
  try {
    return n.decode_tile(t, e, i, r);
  } catch (s) {
    throw typeof s == "string" ? new Y(s, "tile") : s;
  }
}
function an(n, t) {
  const e = Object.keys(n.tiles);
  E(e.length <= 2e5, "TileLimit", t);
  for (const i of e) {
    const [r, s] = i.split(",").map(Number), c = r * 256, l = s * 256;
    E(
      Number.isInteger(r) && Number.isInteger(s) && r >= 0 && s >= 0 && c < n.width && l < n.height && i === r + "," + s,
      "InvalidTile",
      i
    );
  }
  return e;
}
class Os {
  constructor(t, e = 512) {
    this.budget = t, this.edge = e;
    const i = (r) => Math.floor(t * r / 100);
    this.tiles = new Ae(i(47)), this.paths = new Ae(i(2)), this.composed = new hs(i(24), i(14)), this.layouts = new Ae(i(3));
  }
  budget;
  edge;
  paths;
  layouts;
  layoutHits = 0;
  text;
  colors;
  colorMs = 0;
  textMs = 0;
  async getColors() {
    if (!this.colors) {
      const t = performance.now();
      this.colors = await xt.open(), this.colorMs = performance.now() - t;
    }
    return this.colors;
  }
  async getText() {
    if (!this.text) {
      const t = performance.now();
      this.text = await vt.open(), this.text.atlasLimit = Math.floor(this.budget * 0.1), this.textMs = performance.now() - t;
    }
    return this.text;
  }
  tiles;
  composed;
  sampler;
  sampleEpoch = 0;
  releaseSampler() {
    this.sampler && (this.sampler.dispose(), this.sampler = void 0, this.tiles.resize(Math.floor(this.budget * 0.47)), this.composed.blocks.resize(Math.floor(this.budget * 0.24)), this.composed.frames.resize(Math.floor(this.budget * 0.14)));
  }
  sampling() {
    return this.sampler || (this.tiles.resize(Math.floor(this.budget * 0.09)), this.composed.blocks.resize(Math.floor(this.budget * 0.14)), this.composed.frames.resize(Math.floor(this.budget * 0.06)), this.sampler = new os(Math.floor(this.budget * 0.56)), this.sampleEpoch = this.composed.epoch), this.sampler;
  }
  peak = 0;
  decodedTiles = 0;
  get residentBytes() {
    return (this.sampler?.bytes ?? 0) + this.tiles.bytes + this.composed.blocks.bytes + this.composed.frames.bytes + this.layouts.bytes + this.paths.bytes + (this.text?.atlasBytes ?? 0);
  }
  get(t) {
    return this.tiles.get(t);
  }
  put(t, e) {
    this.decodedTiles++, this.tiles.put(t, e);
  }
}
class js {
  constructor(t, e, i, r, s, c, l = {}) {
    this.wasm = t, this.page = e, this.resources = i, this.source = r, this.cache = s, this.signal = c, this.texts = l, this.activeSpace = e.canvas?.colorSpace;
    const f = e.extensions?.["com.ericore.composite-space"];
    f !== void 0 && (E(
      f.schemaVersion === 1 && f.data === "canvas" && f.resourceDependencies.length === 0,
      "InvalidColorSpace",
      e.id
    ), this.canvas = e.canvas.colorSpace.kind === "srgb"), this.canvas && (this.working = Ie), this.plan = xs(e);
  }
  wasm;
  page;
  resources;
  source;
  cache;
  signal;
  texts;
  displayHDR = !1;
  picture;
  canvas = !1;
  activeSpace;
  working = te;
  profiles = /* @__PURE__ */ new Map();
  async profile(t, e = !1) {
    const i = JSON.stringify([t, e]);
    return this.profiles.has(i) || this.profiles.set(
      i,
      await Ss(t, this.resources, this.source, this.signal, e)
    ), this.profiles.get(i);
  }
  async colorPixels(t, e, i) {
    return he(e) === he(i) ? t : (await this.cache.getColors()).convert(e, i, t, !0);
  }
  plan;
  async correct(t, e) {
    const i = t.slice();
    return this.wasm.correct(i, e), i;
  }
  async combine(t, e, i, r, s, c, l) {
    this.wasm.blend(t, e, i, r, s, c, l);
  }
  async paintColor(t, e) {
    E(
      t.length === 4 && t.every((r) => Number.isFinite(r) && r >= 0 && r <= 1),
      "InvalidColor",
      "paint"
    );
    const i = await this.profile(e);
    return i.bytes || this.working.bytes ? (await this.cache.getColors()).convert(
      i,
      this.working,
      new Float32Array(t)
    ) : new Float32Array(
      t.map(
        (r, s) => s === 3 || i.linear === this.working.linear ? r : i.linear ? r <= 31308e-7 ? 12.92 * r : 1.055 * r ** (1 / 2.4) - 0.055 : r <= 0.04045 ? r / 12.92 : ((r + 0.055) / 1.055) ** 2.4
      )
    );
  }
  drawGlyphs;
  layouts = /* @__PURE__ */ new Map();
  inks = /* @__PURE__ */ new WeakMap();
  async live(t, e, i, r) {
    const s = await this.cache.getText();
    if (!this.layouts.has(t.id)) {
      const { layoutKey: w, fonts: p } = this.texts[t.id], d = this.cache.layouts;
      let g = d.get(w);
      g ? this.cache.layoutHits++ : (g = await _s(
        this.wasm,
        s,
        t.payload,
        p,
        this.source,
        this.signal
      ), g.length <= 4096 && d.put(w, g, 256 + g.length * 320)), this.layouts.set(t.id, g);
    }
    let c;
    const l = this.layouts.get(t.id), f = [], a = (w) => w.is2D && w.a === 1 && w.d === 1 && w.b === 0 && w.c === 0, o = this.drawGlyphs && l.every((w) => a(e.multiply(w.matrix)));
    for (const { face: w, glyph: p, style: d, matrix: g } of l) {
      const u = e.multiply(g), h = d.fontSize ?? 16, m = a(u), v = m ? 1 : 2, y = m ? Math.round((u.e - Math.floor(u.e)) * 4) * 16 : 0, b = s.raster(w, p.id, h * v, y, 0, v);
      if (!b.w || !b.h) continue;
      const S = m ? new DOMMatrix().translate(
        Math.floor(u.e) + b.x,
        Math.round(u.f) + b.y
      ) : u.scale(1 / v).translate(b.x, b.y), x = [
        [0, 0],
        [b.w, 0],
        [0, b.h],
        [b.w, b.h]
      ].map(([G, L]) => Ye(S, G, L)), P = x.map((G) => G[0]), I = x.map((G) => G[1]), M = Math.max(0, Math.floor(Math.min(...P))), k = Math.min(i, Math.ceil(Math.max(...P))), _ = Math.max(0, Math.floor(Math.min(...I))), U = Math.min(r, Math.ceil(Math.max(...I)));
      if (M >= k || _ >= U) continue;
      c ??= re(i, r), this.inks.has(d) || this.inks.set(
        d,
        await this.paintColor(
          d.fill ?? [0, 0, 0, 1],
          t.payload.colorSpace ?? this.activeSpace
        )
      );
      const A = this.inks.get(d);
      if (o) {
        f.push({ x: S.e, y: S.f, ink: b, color: A });
        continue;
      }
      const { a: R, b: C, c: j, d: T, e: $, f: D, m14: ie, m24: F, m44: V } = S.inverse(), se = (G, L) => {
        const W = ie * G + F * L + V;
        E(Math.abs(W) > 1e-9, "TransformHorizon", "glyph");
        const X = (G * R + L * j + $) / W, Q = (G * C + L * T + D) / W;
        return X >= 0 && Q >= 0 && X < b.w && Q < b.h ? b.data[Math.floor(Q) * b.w + Math.floor(X)] : 0;
      };
      for (let G = _; G < U; G++)
        for (let L = M; L < k; L++) {
          const W = m ? b.data[(G - S.f) * b.w + L - S.e] : (se(L + 0.25, G + 0.25) + se(L + 0.75, G + 0.25) + se(L + 0.25, G + 0.75) + se(L + 0.75, G + 0.75)) / 4;
          if (!W) continue;
          const X = W / 255 * A[3], Q = 4 * (G * i + L);
          for (let H = 0; H < 4; H++)
            c[Q + H] = c[Q + H] * (1 - X) + X * (H === 3 ? 1 : A[H]);
        }
    }
    if (c)
      return f.length && await this.drawGlyphs(f, i, r, c), c;
  }
  previews = /* @__PURE__ */ new Map();
  async text(t, e, i, r) {
    const s = this.texts[t.id];
    if (s.kind === "live") return this.live(t, e, i, r);
    const c = s.path + "/" + he(this.working);
    if (!this.previews.has(c)) {
      const o = await ks(
        await this.source.read(s.path, this.signal)
      );
      o.pixels = await this.colorPixels(o.pixels, te, this.working), this.previews.set(c, o);
    }
    const l = this.previews.get(c), f = e.inverse(), a = re(i, r);
    for (let o = 0; o < r; o++)
      for (let w = 0; w < i; w++) {
        const [p, d] = Ye(f, w + 0.5, o + 0.5), g = p - l.x - 0.5, u = d - l.y - 0.5;
        if (!(g <= -1 || u <= -1 || g >= l.w || u >= l.h))
          for (let h = Math.floor(u); h <= u + 1; h++)
            for (let m = Math.floor(g); m <= g + 1; m++) {
              if (m < 0 || h < 0 || m >= l.w || h >= l.h) continue;
              const v = (1 - Math.abs(m - g)) * (1 - Math.abs(h - u));
              for (let y = 0; y < 4; y++)
                a[(i * o + w) * 4 + y] += v * l.pixels[(h * l.w + m) * 4 + y];
            }
      }
    return a;
  }
  coverageMap(t, e, i, r, s) {
    const c = JSON.stringify([t, e, i, Array.from(r.toFloat64Array()), s]), l = this.cache.paths.get(c);
    if (l) return l;
    const f = Cn(t, e, i, r, s);
    return this.cache.paths.put(c, f, f.byteLength + c.length * 2), f;
  }
  async vector(t, e, i, r) {
    const s = re(i, r);
    for (const { geometry: c, fill: l, stroke: f } of t.payload.shapes) {
      const a = async (o, w) => {
        const p = await this.paintColor(
          o,
          t.payload.colorSpace ?? this.activeSpace
        ), d = this.coverageMap(c, i, r, e, w);
        for (let g = 0; g < d.length; g++) {
          if (d[g] === 0) continue;
          const u = d[g] / 255 * p[3];
          for (let h = 0; h < 4; h++)
            s[g * 4 + h] = s[g * 4 + h] * (1 - u) + (h === 3 ? 1 : p[h]) * u;
        }
      };
      l && await a(l), f && await a(f.color, f);
    }
    return s;
  }
  async coverage(t, e, i, r) {
    if (!t.crop && !t.masks.some((c) => c.enabled && c.density))
      return;
    const s = re(i, r).fill(1);
    if (t.crop)
      if (t.crop.kind === "rect") tn(s, i, e, t.crop.rect);
      else {
        E(t.crop.kind === "path", "UnsupportedCrop", t.id);
        const c = this.coverageMap(t.crop.path, i, r, e);
        for (let l = 0; l < c.length; l++) s[l * 4 + 3] = c[l] / 255;
      }
    for (const c of t.masks) {
      if (!c.enabled || c.density === 0) continue;
      const { source: l, density: f, inverted: a } = c;
      if (E(
        typeof f == "number" && f > 0 && f <= 1 && typeof a == "boolean",
        "InvalidMask",
        t.id
      ), l.kind === "vector") {
        const h = this.coverageMap(l.path, i, r, e);
        for (let m = 0; m < h.length; m++)
          s[m * 4 + 3] *= a ? 1 - f * h[m] / 255 : 1 - f + f * h[m] / 255;
        continue;
      }
      E(l.kind === "raster", "UnsupportedMask", t.id);
      const [o, w, p, d] = l.rect, g = this.resources[l.resourceId].raster, u = await this.raster(
        l.resourceId,
        e.translate(o, w).scale(p / g.width, d / g.height),
        i,
        r
      );
      for (let h = 3; h < u.length; h += 4)
        s[h] *= a ? 1 - f * u[h] : 1 - f + f * u[h];
    }
    return s;
  }
  gpu;
  async graph(t, e, i, r, s) {
    const { width: c, height: l } = this.resources[e.layer.payload.sourceResourceId].raster;
    E(i.is2D, "UnsupportedTransform", e.layer.id);
    const f = ke(i.inverse(), [0, 0, r, s], c, l), a = re(r, s);
    if (f[2] <= 0 || f[3] <= 0) return a;
    const o = bs(t, f, c, l), [w, p, d, g] = o, u = this.working, h = this.canvas;
    this.working = te, this.canvas = !1;
    let m;
    try {
      m = await ws(
        t,
        d,
        g,
        (y) => this.raster(
          this.page.layers[y].payload.sourceResourceId,
          new DOMMatrix().translate(-w, -p),
          d,
          g
        ),
        this.wasm,
        this.signal,
        this.gpu
      );
    } finally {
      this.working = u, this.canvas = h;
    }
    this.wasm.blit(
      a,
      await this.colorPixels(m, te, u),
      Fe(i, this.wasm),
      lt(i, o, r, s)
    );
    const v = await this.coverage(e.layer, i, r, s);
    if (v) for (let y = 0; y < a.length; y++) a[y] *= v[y | 3];
    return a;
  }
  async block(t, e, i, r, s, c = 1 / 0) {
    if (this.picture?.clip)
      return Ps(this, this.picture.clip, t, e, i, r);
    if (this.picture?.psd) return Ji(this, this.picture.psd, t, e, i, r);
    if (this.picture?.xcf) return Ts(this, this.picture.xcf, t, e, i, r);
    if (this.picture) {
      const u = mt(
        Mt(this.picture, this.page.frameIndex, t, e, i, r)
      );
      if (this.displayHDR && this.picture.hdr)
        for (let h = 0; h < u.length; h += 4) {
          const m = u[h + 3];
          if (m === 0) continue;
          const v = m / (m + Math.max(0, u[h], u[h + 1], u[h + 2]));
          for (let y = h; y < h + 3; y++)
            u[y] = Math.max(0, u[y]) * v;
        }
      return u;
    }
    const l = /* @__PURE__ */ new Map(), f = async (u, h, m) => {
      for (const v of u.bound) {
        const y = v.graph ? await this.graph(
          v.graph,
          u,
          $e(m, u.layer.transform),
          i,
          r
        ) : void 0;
        await nn(this, v, h, m, t, e, i, r, y);
      }
    }, a = async (u, h, m) => {
      for (const v of u) {
        const y = v.layer;
        if (!y.visible || !v.opacity) continue;
        this.signal.throwIfAborted();
        const b = $e(m, y.transform);
        if (y.crop?.kind === "rect" && b.is2D) {
          const I = ke(b, y.crop.rect, i, r);
          if (I[2] <= 0 || I[3] <= 0) continue;
        }
        if (v.effect) {
          await nn(this, v, h, m, t, e, i, r);
          continue;
        }
        const S = v.pass && !v.clips.length;
        let x;
        if (y.kind === "text") {
          const I = await this.text(y, b, i, r);
          if (!I && !v.bound.length && !v.clips.length && !y.crop && !y.masks.length && v.mode === 0)
            continue;
          x = I ?? re(i, r);
        } else if (y.kind === "vector") x = await this.vector(y, b, i, r);
        else if (y.kind === "raster")
          E(
            y.transform.every((I) => I.kind === "affine"),
            "UnsupportedTransform",
            y.id
          ), x = await this.raster(y.payload.sourceResourceId, b, i, r);
        else if (y.kind === "group" || y.kind === "container" && y.payload.mode === "native")
          if (x = S ? h.slice() : re(i, r), y.kind === "container") {
            const I = y.payload.canvas, M = this.working, k = this.activeSpace, _ = this.canvas, U = await this.profile(I.colorSpace, !0);
            this.activeSpace = I.colorSpace, this.working = U, this.canvas = !1;
            try {
              await a(v.children, x, b);
            } finally {
              this.working = M, this.canvas = _, this.activeSpace = k;
            }
            tn(x, i, b, [0, 0, I.width, I.height]), x = await this.colorPixels(x, U, M);
          } else await a(v.children, x, b);
        else throw new Y("UnsupportedLayer", y.id);
        const P = await this.coverage(y, b, i, r);
        if (S) {
          let I = l.get(v);
          if (v.bound.length && !I) {
            const M = re(i, r);
            await a(v.children, M, b), I = new Float32Array(i * r);
            for (let k = 0; k < I.length; k++)
              I[k] = M[k * 4 + 3];
            l.set(v, I);
          }
          for (let M = 0; M < x.length; M++) {
            const k = v.opacity * (P ? P[M | 3] : 1), _ = h[M];
            if (h[M] += (x[M] - _) * k, I) {
              const U = I[M >> 2] * k;
              x[M] = M % 4 === 3 ? U : Math.min(U, Math.max(0, h[M] - _ * (1 - U)));
            }
          }
          if (I) {
            const M = x.slice();
            await f(v, x, m);
            for (let k = 0; k < x.length; k++)
              k % 4 !== 3 && (h[k] = Math.max(
                0,
                Math.min(h[k | 3], h[k] + x[k] - M[k])
              ));
          }
          continue;
        }
        if (P) for (let I = 0; I < x.length; I++) x[I] *= P[I | 3];
        if (v.clips.length) {
          const I = new Float32Array(i * r);
          for (let M = 0; M < x.length; M += 4) {
            const k = I[M / 4] = x[M + 3];
            if (k) for (let _ = 0; _ < 3; _++) x[M + _] /= k;
            x[M + 3] = 1;
          }
          await a(v.clips, x, m);
          for (let M = 0; M < x.length; M++) x[M] *= I[M >> 2];
        }
        v.bound.length && await f(v, x, m), await this.combine(h, x, v.mode, v.opacity, t, e, i);
      }
    }, o = this.cache.composed, w = s && o.partial?.key === s ? o.blocks.get(s) : void 0, p = w ?? re(i, r), d = w ? o.partial.index : 0;
    w && (o.blocks.drop(s), o.partial = void 0);
    const g = new DOMMatrix().translate(-t, -e);
    for (let u = d; u < this.plan.length; u++)
      if (await a([this.plan[u]], p, g), s && u + 1 < this.plan.length && performance.now() >= c) {
        o.partial && o.blocks.drop(o.partial.key), o.blocks.put(s, p), o.partial = { key: s, index: u + 1 };
        return;
      }
    return this.working.bytes ? this.colorPixels(p, this.working, te) : (this.canvas && this.wasm.to_linear(p), p);
  }
  async raster(t, e, i, r) {
    const s = this.resources[t]?.raster;
    E(
      s && Number.isSafeInteger(s.width) && Number.isSafeInteger(s.height) && s.width > 0 && s.height > 0 && s.width <= 2147483647 && s.height <= 2147483647,
      "InvalidResource",
      t
    );
    const c = { rgba8: 4, rgba16f: 8, rgba32f: 16 }[s.format];
    E([4, 8, 16].includes(c), "InvalidFormat", t), E(
      c !== 16 || s.colorSpace.kind !== "srgb",
      "InvalidColorSpace",
      t
    );
    const l = await this.profile(s.colorSpace, s.format === "rgba32f"), f = !!(l.bytes || this.working.bytes), a = s.colorSpace.kind === "srgb";
    if (!e.is2D) {
      const h = Rn(e, i, r), m = await this.raster(t, h.local, h.width, h.height), v = re(i, r);
      for (let y = 0; y < i * r; y++) {
        const b = h.map(y % i + 0.5, Math.floor(y / i) + 0.5) * 4;
        v.set(m.subarray(b, b + 4), y * 4);
      }
      return v;
    }
    const o = Fe(e, this.wasm), [w, p, d, g] = ke(e.inverse(), [0, 0, i, r], s.width, s.height), u = re(i, r);
    if (d <= 0 || g <= 0) return u;
    for (const h of an(s, t)) {
      const [m, v] = h.split(",").map(Number), y = m * 256, b = v * 256;
      if (y >= w + d || y + 256 <= w || b >= p + g || b + 256 <= p) continue;
      this.signal.throwIfAborted();
      const S = Math.min(256, s.width - y), x = Math.min(256, s.height - b), P = s.tiles[h], I = ft("tiles", P, "zlib"), M = [
        P,
        S,
        x,
        c,
        he(l),
        he(this.working)
      ].join("/");
      let k = this.cache.get(M);
      if (!k) {
        const _ = c === 4 && this.cache.tiles.get(["raw", P, S, x].join("/")), U = _ || await this.tileBytes(I, P, S * x * c);
        k = Bs(
          this.wasm,
          U,
          c,
          a,
          f ? a : this.canvas
        ), f && (k = await this.colorPixels(k, l, this.working)), this.cache.put(M, k);
      }
      if (e.a === 1 && e.d === 1 && e.b === 0 && e.c === 0 && Number.isInteger(e.e) && Number.isInteger(e.f)) {
        const _ = y + e.e, U = b + e.f, A = Math.max(0, -_), R = Math.min(S, i - _);
        for (let C = Math.max(0, -U); C < Math.min(x, r - U); C++)
          u.set(
            k.subarray((C * S + A) * 4, (C * S + R) * 4),
            ((U + C) * i + _ + A) * 4
          );
      } else
        this.wasm.blit(u, k, o, lt(e, [y, b, S, x], i, r));
    }
    return u;
  }
  async tileBytes(t, e, i) {
    const r = await this.source.read(t, this.signal), s = await On(r, "deflate", i, t, this.signal);
    return Ke(s, e, t);
  }
  // 同格不重叠的原尺寸 sRGB8 图层。只在整块完全不透明或缺格时直出，
  // 半透明仍交由当前后端处理预乘、量化及零透明度 RGB。
  flatGrid() {
    const { width: t, height: e, colorSpace: i } = this.page.canvas;
    if (this.picture?.pixels instanceof Float32Array || i.kind !== "srgb") return;
    const r = /* @__PURE__ */ new Map();
    for (const s of this.plan) {
      const c = s.layer;
      if (!c.visible || !s.opacity) continue;
      if (c.kind !== "raster" || s.opacity !== 1 || s.mode !== 0 || s.clips.length || s.bound.length || c.transform.length || c.masks.length || c.crop)
        return;
      const l = c.payload.sourceResourceId, f = this.resources[l]?.raster;
      if (!f || f.width !== t || f.height !== e || f.format !== "rgba8" || f.colorSpace.kind !== "srgb")
        return;
      for (const a of an(f, l)) {
        if (r.has(a)) return;
        r.set(a, f.tiles[a]);
      }
    }
    return r;
  }
  async direct(t, e, i, r, s) {
    if (this.picture) {
      const w = Mt(
        this.picture,
        this.page.frameIndex,
        e,
        i,
        r,
        s
      );
      for (let p = 3; p < w.length; p += 4) if (w[p] !== 255) return;
      return this.cache.composed.direct++, w;
    }
    const c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), f = [];
    for (let w = 0; w < s; w += 256)
      for (let p = 0; p < r; p += 256) {
        const d = [(e + p) / 256, (i + w) / 256].join(",");
        if (!t.has(d)) continue;
        const g = t.get(d), u = Math.min(256, r - p), h = Math.min(256, s - w), m = ["raw", g, u, h].join("/"), v = async () => {
          const y = this.cache.tiles.get(m);
          if (y) return y;
          const b = await this.tileBytes(
            ft("tiles", g, "zlib"),
            g,
            u * h * 4
          );
          return l.set(m, b), b;
        };
        c.has(m) || c.set(m, v()), f.push(c.get(m).then((y) => ({ data: y, i: p, j: w, tw: u, th: h })));
      }
    const a = new Uint8ClampedArray(r * s * 4), o = await Promise.all(f);
    this.signal.throwIfAborted();
    for (const [w, p] of l)
      this.cache.decodedTiles++, this.cache.tiles.put(w, p);
    for (const { data: w, i: p, j: d, tw: g, th: u } of o) {
      for (let h = 3; h < w.length; h += 4) if (w[h] !== 255) return;
      for (let h = 0; h < u; h++)
        a.set(
          w.subarray(h * g * 4, (h + 1) * g * 4),
          ((d + h) * r + p) * 4
        );
    }
    return this.cache.composed.direct++, a;
  }
  async scaled(t, e, i, r) {
    const { width: s, height: c } = this.page.canvas, l = this.cache.composed, f = Fe(new DOMMatrix([...t.transform]), this.wasm), a = (U, A) => Math.fround(Math.fround(f[U] * A) + f[U === 0 ? 4 : 5]), o = [
      a(0, 0.5),
      a(3, 0.5),
      a(0, t.width - 0.5),
      a(3, t.height - 0.5)
    ], w = Math.max(0, Math.floor((o[0] - 0.5) / 256)), p = Math.max(0, Math.floor((o[1] - 0.5) / 256)), d = Math.min(
      Math.ceil(s / 256),
      Math.ceil((Math.floor(o[2] - 0.5) + 2) / 256)
    ), g = Math.min(
      Math.ceil(c / 256),
      Math.ceil((Math.floor(o[3] - 0.5) + 2) / 256)
    ), u = e.length ? new Uint32Array(
      this.wasm.display(
        new this.wasm.Frame(4).finish(new Float32Array(e))
      ).buffer
    )[0] : 0;
    if (d <= w || g <= p)
      return new Uint8ClampedArray(
        new Uint32Array(t.width * t.height).fill(u).buffer
      );
    l.grid === void 0 && (l.grid = this.flatGrid() ?? null);
    const h = (d - w) * (g - p), m = this.cache.budget * 0.56;
    if (h > 16384 || !l.grid && h * 256 * 264 * 16 > m) return;
    await this.initProfile();
    const v = this.cache.sampling(), y = [w, p, d, g], b = [];
    for (let U = p; U < g; U++)
      for (let A = w; A < d; A++)
        v.touch(A, U) || b.push([A, U]);
    const S = async (U, A, R = 1 / 0) => {
      this.signal.throwIfAborted();
      const C = U * 256, j = A * 256, T = Math.min(s - C, 256), $ = Math.min(c - j, 256), D = "sample/" + U + "/" + A;
      l.failedPrediction === D && (l.failedPrediction = void 0);
      const ie = l.grid && await this.direct(l.grid, C, j, T, $), F = ie ?? await this.block(C, j, T, $, D, R);
      if (F) {
        if (r) {
          const V = ie ?? new Uint8ClampedArray(this.wasm.display(F).buffer);
          l.blocks.put([C, j, T, $, 1].join(","), V);
        }
        v.insert(U, A, F, T, $), l.rendered++, this.predicting && l.predicted++;
      }
    };
    for (const [U, A] of b) await S(U, A);
    for (let U = p; U < g; U++)
      for (let A = w; A < d; A++) if (!v.has(A, U)) return;
    const x = v.edges;
    v.edges = o;
    const P = async () => {
      if (!i || l.failedPrediction) return;
      const U = x ? performance.now() + (r ? 4 : l.grid ? 5 : 7) : 1 / 0;
      for (const { i: A, j: R } of cs(y, o, x, s, c))
        if (!v.has(A, R) && (await this.speculate(
          "sample/" + A + "/" + R,
          () => S(A, R, U)
        ), l.failedPrediction || performance.now() >= U))
          break;
    }, I = r && this.stitch(t, y);
    if (I)
      return await P(), await v.sync(), I;
    const M = e.length ? new Float32Array([...f, ...e]) : f, [k, _] = await Promise.allSettled([
      v.sample(t, M, y, s, c, u),
      P()
    ]);
    if (k.status === "rejected") throw k.reason;
    if (_.status === "rejected") throw _.reason;
    return await v.sync(), k.value;
  }
  // 1 倍拖动优先使用已编码块。若此前只缓存了线性数据，仍按原值采样。
  stitch(t, [e, i, r, s]) {
    const { width: c, height: l } = this.page.canvas, f = [];
    for (let o = i * 256; o < s * 256; o += 256)
      for (let w = e * 256; w < r * 256; w += 256) {
        const p = Math.min(256, c - w), d = Math.min(256, l - o), g = this.cache.composed.blocks.get([w, o, p, d, 1].join(","));
        if (!g) return;
        f.push({ x: w, y: o, w: p, h: d, data: g });
      }
    const a = new Uint8ClampedArray(t.width * t.height * 4);
    for (const { x: o, y: w, w: p, h: d, data: g } of f)
      this.copyRows(a, t, g, o, w, p, d);
    return a;
  }
  copyRows(t, e, i, r, s, c, l) {
    const { width: f, height: a, transform: o } = e, w = o[4], p = o[5], d = Math.max(0, -w - r), g = Math.min(c, f - w - r);
    if (!(d >= g))
      for (let u = Math.max(0, -p - s); u < Math.min(l, a - p - s); u++)
        t.set(
          i.subarray(4 * (c * u + d), 4 * (c * u + g)),
          4 * ((u + s + p) * f + r + w + d)
        );
  }
  // 1:1 对齐时没有插值，直接按行复制已编码的页面块。
  async packed(t, e, i = !0) {
    const { width: r, height: s, transform: c } = t;
    this.validate(t);
    const l = c[0] === 1 && c[3] === 1 && Number.isSafeInteger(c[4]) && Number.isSafeInteger(c[5]), f = !l || e.length || this.cache.sampler || r * s >= 1024 ** 2 || r === this.page.canvas.width && s === this.page.canvas.height;
    if (c[1] === 0 && c[2] === 0 && c[0] > 0 && c[3] > 0 && f && r * s >= 128 * 1024 && this.cache.edge >= 256 && this.cache.budget >= 32 * 1024 ** 2) {
      const h = await this.scaled(t, e, i, l && !e.length);
      if (h) return h;
    }
    if (e.length || !l || c[1] !== 0 || c[2] !== 0)
      return new Uint8ClampedArray(
        this.wasm.display(await this.frame(t, e)).buffer
      );
    await this.initProfile();
    const a = this.cache.composed;
    a.grid === void 0 && (a.grid = this.cache.edge >= 256 ? this.flatGrid() ?? null : null);
    const { width: o, height: w } = this.page.canvas, p = c[4], d = c[5], g = a.grid ? this.cache.edge : Math.min(256, this.cache.edge), u = new Uint8ClampedArray(r * s * 4);
    for (let h = Math.max(0, Math.floor(-d / g) * g); h < Math.min(w, s - d); h += g)
      for (let m = Math.max(0, Math.floor(-p / g) * g); m < Math.min(o, r - p); m += g) {
        const v = Math.min(g, o - m), y = Math.min(g, w - h), b = await this.cached(m, h, v, y, !0);
        this.copyRows(u, t, b, m, h, v, y);
      }
    if (i && !a.failedPrediction && (!a.panning || performance.now() - this.started < 5))
      for (const [h, m] of ls(t, o, w, g, a)) {
        const v = Math.min(g, o - h), y = Math.min(g, w - m), b = [h, m, v, y, 1].join(",");
        if (!a.blocks.has(b) && (await this.speculate(b, async () => {
          await this.cached(
            h,
            m,
            v,
            y,
            !0,
            a.panning ? this.started + 5 : 1 / 0
          ) && a.predicted++;
        }), a.failedPrediction || a.panning))
          break;
      }
    return u;
  }
  async speculate(t, e) {
    const i = this.cache.composed;
    this.predicting = !0;
    try {
      await e();
    } catch (r) {
      if (this.signal.throwIfAborted(), !(r instanceof Y) || ![
        "ReadFailed",
        "MissingObject",
        "InvalidZip",
        "CrcMismatch",
        "DigestMismatch",
        "InvalidCompression",
        "LengthMismatch",
        "InvalidPixel",
        "InvalidId"
      ].includes(r.code))
        throw r;
      i.failedPrediction = t, i.predictionFailures++;
    } finally {
      this.predicting = !1;
    }
  }
  predicting = !1;
  started = performance.now();
  scheduled = this.started;
  temporary = 0;
  async cached(t, e, i, r, s, c = 1 / 0) {
    this.signal.throwIfAborted();
    const l = [t, e, i, r, +s].join(","), f = this.cache.composed;
    f.failedPrediction === l && (f.failedPrediction = void 0);
    const a = f.blocks.get(l);
    if (a) return a;
    !this.gpu && performance.now() - this.scheduled > 16 && (await new Promise((w) => setTimeout(w, 0)), this.scheduled = performance.now(), this.signal.throwIfAborted()), this.temporary = Math.max(this.temporary, i * r * 32);
    let o;
    if (s && f.grid && (o = await this.direct(f.grid, t, e, i, r)), !o) {
      const w = await this.block(t, e, i, r, l + ",partial", c);
      if (!w) return;
      o = s ? new Uint8ClampedArray(this.wasm.display(w).buffer) : w;
    }
    return this.cache.peak = Math.max(
      this.cache.peak,
      this.cache.residentBytes + (this.gpu?.residentBytes ?? 0)
    ), f.rendered++, f.blocks.put(l, o), o;
  }
  async initProfile() {
    this.working = await this.profile(
      this.page.canvas.colorSpace,
      !this.page.extensions?.["com.ericore.composite-space"]
    ), this.working.bytes && await this.colorPixels(new Float32Array(4), this.working, te);
  }
  validate(t) {
    const { width: e, height: i, transform: r } = t;
    E(
      [e, i].every((s) => Number.isSafeInteger(s) && s > 0 && s <= 32768) && e * i <= 16777216 && r.length === 6 && r.every(Number.isFinite),
      "InvalidViewport",
      "viewport"
    );
  }
  async frame(t, e) {
    this.validate(t), await this.initProfile();
    const { width: i, height: r, transform: s } = t, c = this.cache.edge, l = new DOMMatrix([...s]), f = Fe(l, this.wasm), { width: a, height: o } = this.page.canvas, [w, p, d, g] = ke(l.inverse(), [0, 0, i, r], a, o), u = new this.wasm.Frame(i * r * 4);
    let h = !1;
    try {
      if (d > 0 && g > 0) {
        E(
          Math.ceil(d / c) * Math.ceil(g / c) <= 16384,
          "ViewportLimit",
          "page"
        );
        for (let m = p; m < p + g; m += c)
          for (let v = w; v < w + d; v += c) {
            this.signal.throwIfAborted();
            const y = Math.min(c, w + d - v), b = Math.min(c, p + g - m), S = await this.cached(
              v - 1,
              m - 1,
              y + 2,
              b + 2,
              !1
            );
            if (v === 0 || m === 0 || v + y === a || m + b === o)
              for (let x = 0; x < b + 2; x++) {
                const P = x * (y + 2) * 4;
                (m + x - 1 < 0 || m + x - 1 >= o) && S.fill(0, P, P + 4 * (y + 2)), v === 0 && S.fill(0, P, P + 4), v + y === a && S.fill(0, P + 4 * (y + 1), P + 4 * (y + 2));
              }
            u.sample(S, f, lt(l, [v, m, y, b], i, r, 1));
          }
      }
      return h = !0, u.finish(new Float32Array(e));
    } finally {
      h || u.free();
    }
  }
}
let q;
const Ge = /* @__PURE__ */ new Map();
let O, pt, gt;
function on() {
  O?.releaseSampler(), O?.text?.dispose(), O?.colors?.dispose(), q?.clearPools(), pt = gt = void 0, O = void 0;
}
let ye = Promise.resolve();
const Ne = /* @__PURE__ */ new Map();
self.onmessage = ({ data: n }) => {
  if (n.init) {
    if (n.backend === "cpu") {
      n.port.postMessage({ ok: !0 });
      return;
    }
    bt.create().then(
      (e) => {
        q = e, n.port.postMessage({ ok: !0 });
      },
      (e) => n.port.postMessage({ error: e.message })
    );
    return;
  }
  if (n.install) {
    Ge.set(n.install, n.pages);
    return;
  }
  if (n.release) {
    ye = ye.then(() => {
      Ge.delete(n.release);
      const e = pt === n.release;
      e && on(), n.port.postMessage(e);
    });
    return;
  }
  if (n.dispose) {
    for (const e of Ne.values()) e.abort();
    ye = ye.then(() => {
      O?.releaseSampler(), O?.text?.dispose(), O?.colors?.dispose(), q?.dispose(), n.port.postMessage(!0);
    });
    return;
  }
  if (n.cancel) {
    Ne.get(n.cancel)?.abort();
    return;
  }
  const t = new AbortController();
  Ne.set(n.id, t), ye = ye.then(async () => {
    const { id: e, page: i, resources: r, port: s, viewport: c, format: l, background: f, budget: a } = n;
    try {
      const o = t.signal;
      o.throwIfAborted(), q?.check();
      const w = await rs();
      if (gt !== n.sourceId) {
        on();
        const [U, A, R] = w.schedule(a, !!q);
        if (!U) throw new Y("BudgetExceeded", "required=" + A);
        q && (q.atlasLimit = A), O = new Os(R, U), gt = n.sourceId;
      }
      pt = n.documentId;
      let p = 0, d = 0, g = 0, u = 0;
      const h = (U) => {
        const A = performance.now(), R = U.slice();
        return d++, g += R.byteLength, u += performance.now() - A, R;
      };
      let m = 0;
      const v = /* @__PURE__ */ new Map();
      s.onmessage = ({ data: U }) => {
        v.get(U.ticket)(U), v.delete(U.ticket);
      };
      const y = (U) => new Promise((A, R) => {
        o.throwIfAborted();
        const C = () => R(o.reason);
        o.addEventListener("abort", C, { once: !0 });
        const j = m++;
        v.set(j, (T) => {
          o.removeEventListener("abort", C), T.error ? R(new Y(T.error, U)) : (p += T.bytes.byteLength, d++, u += T.ms, g += T.bytes.byteLength, A(T.bytes));
        }), s.postMessage({ ticket: j, path: U, predicting: b.predicting });
      }), b = new js(
        w,
        i,
        r,
        {
          read: y,
          has: async () => {
            throw Error("Unexpected has");
          }
        },
        O,
        o,
        n.texts
      );
      if (b.displayHDR = l === "srgb8", b.picture = Ge.get(n.documentId)?.[Number(i.id)], q) {
        const U = q;
        U.inFlightPeak = 0, b.gpu = U;
        const A = is(
          Object.values(r).some(
            (R) => R.raster?.format === "rgba32f"
          ),
          l === "linear32f"
        );
        b.correct = (...R) => U.correct(...R), b.drawGlyphs = (...R) => U.atlas().render(...R), b.combine = (...R) => U.submit(...R, A);
      }
      b.validate(c);
      const S = O.composed, x = b.picture?.psd && i.overrides && qi(b.picture.psd, i.overrides);
      x ? S.prepare(
        { ...i, overrides: !0 },
        { session: { raster: { tiles: x } } },
        n.texts,
        l
      ) : S.prepare(i, r, n.texts, l), O.sampleEpoch !== S.epoch && (b.picture && O.sampler ? (O.sampler.invalidate(), O.sampleEpoch = S.epoch) : O.releaseSampler()), S.move(c);
      const P = JSON.stringify([c, f]);
      let I;
      if (l === "linear32f") I = await b.frame(c, f);
      else {
        const U = S.frames.get(P);
        U ? I = h(U) : (I = await b.packed(c, f, n.prefetch), !S.panning && (!O.sampler || S.stationary) && I.byteLength <= S.frames.limit && S.frames.put(P, h(I)));
      }
      o.throwIfAborted(), q?.check();
      const M = O.residentBytes, k = q?.residentBytes ?? 0, _ = M + k;
      if (_ > a)
        throw new Y("BudgetExceeded", "required=" + _);
      O.peak = Math.max(O.peak, _), s.postMessage(
        {
          done: !0,
          data: I,
          stats: {
            imageBytes: Ge.get(n.documentId)?.reduce((U, A) => U + A.pixels.byteLength, 0) ?? 0,
            glyphUploads: q?.glyphs?.uploads ?? 0,
            layoutHits: O.layoutHits,
            colorTransforms: O.colors?.live ?? 0,
            submissions: q?.submissions ?? 0,
            decodedTiles: O.decodedTiles,
            cacheHits: O.tiles.hits,
            peakResident: O.peak,
            cpuBytes: M,
            gpuBytes: k,
            blockEdge: O.edge,
            blockHits: S.blocks.hits,
            frameHits: S.frames.hits,
            renderedBlocks: S.rendered,
            predictedBlocks: S.predicted,
            predictionFailures: S.predictionFailures,
            directBlocks: S.direct,
            sampleBytes: O.sampler?.bytes ?? 0,
            wasmBytes: (O.sampler?.memory ?? 0) + _n.buffer.byteLength + (O.text?.memoryBytes ?? 0) + (O.colors?.memoryBytes ?? 0),
            fontBytes: O.text?.fontBytes ?? 0,
            transferBytes: p,
            copiedBytes: g,
            copyMs: u,
            copyCount: d,
            transientBytes: b.temporary + I.byteLength,
            inFlightBytes: q?.inFlightPeak ?? 0,
            outputBytes: I.byteLength,
            colorMs: O.colorMs,
            textMs: O.textMs,
            residentBytes: _
          }
        },
        [I.buffer]
      );
    } catch (o) {
      s.postMessage({
        done: !0,
        error: o instanceof Y ? o.code : "RenderFailed",
        location: o instanceof Y ? o.location : o instanceof Error ? o.message : String(o)
      });
    } finally {
      Ne.delete(e), s.close();
    }
  });
};
