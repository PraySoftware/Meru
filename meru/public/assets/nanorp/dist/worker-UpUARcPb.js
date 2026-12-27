function o(e) {
  const r = "./wasm/" + e;
  return new URL(r, import.meta.url);
}
new TextDecoder("utf-8", { fatal: !0 });
Uint32Array.from({ length: 256 }, (e, r) => {
  for (let n = 0; n < 8; n++) r = r >>> 1 ^ (r & 1 ? 3988292384 : 0);
  return r;
});
let t, c;
function f() {
  return c ??= (async () => {
    const e = await import(
      /* @vite-ignore */
      o("nanorp-core.js").href
    );
    return t = (await e.default()).memory, e;
  })();
}
const s = f().then((e) => new e.Stripe());
function i(e) {
  self.postMessage({
    error: e instanceof Error ? e.message : String(e)
  }), self.close();
}
s.catch(i);
self.onmessage = async ({ data: e }) => {
  try {
    const r = await s;
    if (e.drop) {
      r.drop_tile(e.drop);
      return;
    }
    if (e.id) {
      e.tile instanceof Uint32Array ? r.packed(e.id, e.tile) : r.float(e.id, e.tile);
      return;
    }
    const n = e.sync ? new Uint32Array(0) : e.extract ? new Uint32Array(
      r.extract(e.args, e.grid, e.extract).buffer
    ) : e.patch ? r.magnify(e.args, e.inv, e.patch, e.lines) : r.rows(e.args, e.inv, e.grid, e.lines);
    self.postMessage({ pixels: n, memory: t.buffer.byteLength }, [
      n.buffer
    ]);
  } catch (r) {
    i(r);
  }
};
