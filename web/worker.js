// Runs the Blood core off the main thread. JavaScript only moves bytes and keeps time here.
const W = 900, H = 1120, enc = new TextEncoder(), dec = new TextDecoder();
let e, px, js, id = 0n, year = 0, goal = 0, left = 0, playing = false, lamp = [-0.72, -0.69, 0.5];
let dirty = false, busy = false, lastRead = 0, needRead = false, holdUntil = 0, gen = 0, quick = false, marks = [];

const put = bytes => {
  const p = e.blood_alloc(bytes.length || 1, 16) >>> 0;
  new Uint8Array(e.memory.buffer).set(bytes, p);
  return p;
};
const json = fn => {
  const n = fn(id, js, 1 << 18) >>> 0;
  return JSON.parse(dec.decode(new Uint8Array(e.memory.buffer, js, n).slice()));
};

function start(m) {
  if (id) e.remains_free(id);
  const t = enc.encode(m.text), w = enc.encode(m.words), a = put(t), b = put(w);
  id = e.remains_new(a, t.length, b, w.length, m.script, m.fate, m.seed, W, H);
  e.blood_free(a, t.length || 1); e.blood_free(b, w.length || 1);
  const story = json(e.remains_story);
  marks = story.events.map(x => x[1]);
  gen = m.gen; year = 0; goal = m.goal; left = story.signs; quick = m.quick; playing = !m.quick; holdUntil = 0;
  if (quick) { e.remains_write(id, 1e6); left = 0; year = e.remains_go(id, goal); }
  dirty = needRead = true; lastRead = 0;
  postMessage({ kind: 'story', story, gen });
}

function tick() {
  const now = performance.now();
  if (id && !busy && now >= holdUntil) {
    if (left > 0) {
      left = e.remains_write(id, 1); dirty = needRead = true;
      if (!left) holdUntil = now + 900;
    } else if (year !== goal) {
      const from = year;
      year = e.remains_go(id, playing ? Math.min(year + 10, goal) : goal);
      dirty = needRead = true;
      // Let the eye catch up when something happens.
      if (playing && marks.some(y => y > from && y <= year)) holdUntil = now + 1100;
      if (year === goal) playing = false;
    }
    if (dirty) {
      e.remains_paint(id, lamp[0], lamp[1], lamp[2], px, W * H * 4);
      const out = new Uint8ClampedArray(e.memory.buffer, px, W * H * 4).slice();
      busy = true; dirty = false;
      postMessage({ kind: 'frame', out, year, writing: left > 0, playing, gen }, [out.buffer]);
    }
    const still = left === 0 && year === goal;
    if (needRead && (still || now - lastRead > 420)) {
      lastRead = now; needRead = false;
      postMessage({ kind: 'reading', reading: json(e.remains_read), year, gen });
    }
  }
  setTimeout(tick, left > 0 ? 34 : 12);
}

onmessage = async ({ data: m }) => {
  if (m.kind === 'boot') {
    try {
      e = (await WebAssembly.instantiate(m.wasm, {})).instance.exports;
      e.__wasm_call_ctors?.();
      px = e.blood_alloc(W * H * 4, 16) >>> 0; js = e.blood_alloc(1 << 18, 16) >>> 0;
      postMessage({ kind: 'ready' }); tick();
    } catch (x) { postMessage({ kind: 'failed', why: String(x) }); }
  } else if (m.kind === 'new') start(m);
  else if (m.kind === 'drawn') busy = false;
  else if (m.kind === 'lamp') { lamp = m.at; dirty = true; }
  else if (m.kind === 'seek') { if (left) { e.remains_write(id, 1e6); left = 0; } playing = false; holdUntil = 0; goal = m.year; }
  else if (m.kind === 'play') { playing = true; holdUntil = 0; goal = m.to; }
  else if (m.kind === 'pause') { playing = false; goal = year; }
};
