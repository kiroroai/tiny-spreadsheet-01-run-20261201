import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const IN = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const ER = c => ({ e: c });
const isEr = v => v !== null && typeof v === 'object';
const fl = Math.floor, tr = Math.trunc;
const RX = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const cell = s => ({ c: s.charCodeAt(0) - 64, r: +s.slice(1) });
function parse(src) {
  const ts = [];
  RX.lastIndex = 0;
  let m;
  while (RX.lastIndex < src.length && (m = RX.exec(src))) ts.push(m);
  let i = 0;
  const isOp = v => { const t = ts[i]; return t !== undefined && t[5] === v; };
  const bin = (sub, ops) => () => {
    let a = sub();
    for (;;) {
      const t = ts[i];
      if (t === undefined || !ops.includes(t[5])) return a;
      const o = ts[i++][5];
      a = { k: 'b', o, a, b: sub() };
    }
  };
  const prim = () => {
    const t = ts[i++];
    if (t[1] !== undefined) return { k: 'v', v: +t[1] };
    if (t[2] !== undefined) return { k: 'v', v: t[2].slice(1, -1).replaceAll('""', '"') };
    if (t[3] !== undefined) {
      const [p, q] = t[3].replaceAll('$', '').split(':');
      const A = cell(p), B = q === undefined ? A : cell(q);
      return q === undefined ? { k: 'c', c: A.c, r: A.r }
        : { k: 'r', c1: Math.min(A.c, B.c), r1: Math.min(A.r, B.r), c2: Math.max(A.c, B.c), r2: Math.max(A.r, B.r) };
    }
    if (t[4] !== undefined) {
      const w = t[4].toUpperCase();
      if (isOp('(')) {
        i++;
        const a = [];
        if (!isOp(')')) {
          a.push(cmp());
          while (isOp(',')) { i++; a.push(cmp()); }
        }
        i++;
        return { k: 'f', n: w, a };
      }
      if (w === 'TRUE') return { k: 'v', v: true };
      if (w === 'FALSE') return { k: 'v', v: false };
      return { k: 'n', n: w };
    }
    const e = cmp();
    i++;
    return e;
  };
  const un = () => {
    if (isOp('-') || isOp('+')) { const o = ts[i++][5]; return { k: 'u', o, a: un() }; }
    return prim();
  };
  const pc = () => { let a = un(); while (isOp('%')) { i++; a = { k: 'p', a }; } return a; };
  const pw = bin(pc, ['^']);
  const pr = bin(pw, ['*', '/']);
  const sm = bin(pr, ['+', '-']);
  const cc = bin(sm, ['&']);
  const cmp = bin(cc, ['=', '<>', '<', '>', '<=', '>=']);
  return cmp();
}
const dfc = (y, m, d) => {
  y -= m <= 2 ? 1 : 0;
  const e = fl(y / 400), yo = y - e * 400;
  return e * 146097 + yo * 365 + fl(yo / 4) - fl(yo / 100) + fl((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1 - 719468;
};
const cfd = z => {
  z += 719468;
  const e = fl(z / 146097), de = z - e * 146097, yo = fl((de - fl(de / 1460) + fl(de / 36524) - fl(de / 146096)) / 365);
  const dy = de - (365 * yo + fl(yo / 4) - fl(yo / 100)), mp = fl((5 * dy + 2) / 153), m = mp + (mp < 10 ? 3 : -9);
  return [yo + e * 400 + (m <= 2 ? 1 : 0), m, dy - fl((153 * mp + 2) / 5) + 1];
};
const EP = dfc(1899, 12, 30);
function workbook(text) {
  const cells = new Map(), order = [];
  for (const line of text.split('\n')) {
    if (!line) continue;
    const tab = line.indexOf('\t'), ref = line.slice(0, tab), s = line.slice(tab + 1);
    const c = ref.charCodeAt(0) - 64, r = +ref.slice(1), x = { c, r };
    if (s[0] === '=') { x.a = parse(s.slice(1)); order.push(ref); }
    else x.v = s[0] === "'" ? s.slice(1) : s === 'TRUE' ? true : s === 'FALSE' ? false : /^-?\d+(\.\d+)?$/.test(s) ? +s : s;
    cells.set(r * 32 + c, x);
  }
  const formulas = [...cells.values()].filter(x => x.a !== undefined);
  const deps = new Map();
  for (const f of formulas) {
    const out = new Set();
    const walk = n => {
      if (n.k === 'c') { const g = cells.get(n.r * 32 + n.c); if (g !== undefined && g.a !== undefined) out.add(g); }
      else if (n.k === 'r') { for (const g of formulas) if (g.c >= n.c1 && g.c <= n.c2 && g.r >= n.r1 && g.r <= n.r2) out.add(g); }
      else if (n.k === 'b') { walk(n.a); walk(n.b); }
      else if (n.k === 'u' || n.k === 'p') walk(n.a);
      else if (n.k === 'f') for (const a of n.a) walk(a);
    };
    walk(f.a);
    deps.set(f, out);
  }
  const circ = new Set();
  {
    let n = 0;
    const ix = new Map(), lo = new Map(), st = [], on = new Set();
    const visit = v => {
      ix.set(v, n); lo.set(v, n); n++;
      st.push(v); on.add(v);
      for (const w of deps.get(v)) {
        if (!ix.has(w)) { visit(w); lo.set(v, Math.min(lo.get(v), lo.get(w))); }
        else if (on.has(w)) lo.set(v, Math.min(lo.get(v), ix.get(w)));
      }
      if (lo.get(v) === ix.get(v)) {
        const comp = [];
        let w;
        do { w = st.pop(); on.delete(w); comp.push(w); } while (w !== v);
        if (comp.length > 1 || deps.get(v).has(v)) for (const x of comp) circ.add(x);
      }
    };
    for (const f of formulas) if (!ix.has(f)) visit(f);
  }
  const fail = c => ER(c);
  const fin = x => Number.isFinite(x) ? x : fail('#NUM!');
  const res = v => v === null ? 0 : v === undefined ? fail('#VALUE!') : v;
  const val = (c, r) => {
    const x = cells.get(r * 32 + c);
    if (x === undefined) return null;
    if (x.a === undefined) return x.v;
    if (circ.has(x)) return fail('#CIRC!');
    if (x.v === undefined) x.v = res(ev(x.a));
    return x.v;
  };
  const NT = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
  const toN = v => {
    if (typeof v === 'number') return v;
    if (v === null) return 0;
    if (isEr(v)) return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const m = NT.exec(v);
    if (m === null) return fail('#VALUE!');
    return m[2] === '%' ? +m[1] / 100 : +m[1];
  };
  const toT = v => {
    if (typeof v === 'string') return v;
    if (v === null) return '';
    if (isEr(v)) return v;
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return v === 0 ? '0' : String(Number(v.toPrecision(15)));
  };
  const toB = v => {
    if (typeof v === 'boolean') return v;
    if (isEr(v)) return v;
    if (v === null) return false;
    if (typeof v === 'number') return v !== 0;
    const u = v.toUpperCase();
    if (u === 'TRUE') return true;
    if (u === 'FALSE') return false;
    return fail('#VALUE!');
  };
  const rk = v => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
  const ord = (a, b) => {
    if (a === null || b === null) {
      if (a === null && b === null) return 0;
      if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
      else b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
    }
    const ra = rk(a), rb = rk(b);
    if (ra !== rb) return ra < rb ? -1 : 1;
    if (ra === 1) { const x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
    return a < b ? -1 : a > b ? 1 : 0;
  };
  const rectOf = n => n.k === 'r' ? n : n.k === 'c' ? { c1: n.c, r1: n.r, c2: n.c, r2: n.r } : null;
  const cellsOf = q => {
    const o = [];
    for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) o.push(val(c, r));
    return o;
  };
  const nums = as => {
    const o = [];
    for (const a of as) {
      const q = rectOf(a);
      if (q !== null) {
        for (const v of cellsOf(q)) {
          if (isEr(v)) return v;
          if (typeof v === 'number') o.push(v);
        }
      } else {
        const v = toN(ev(a));
        if (isEr(v)) return v;
        o.push(v);
      }
    }
    return o;
  };
  const look = (v, list, t) => {
    let f = -1;
    for (let k = 0; k < list.length; k++) {
      const x = list[k];
      if (x === null || isEr(x) || rk(x) !== rk(v)) continue;
      const o = ord(x, v);
      if (t === 0) { if (o === 0) return k; }
      else if (t === 1 ? o <= 0 : o >= 0) f = k;
      else break;
    }
    return f;
  };
  const whole = v => isEr(v) ? v : tr(v);
  const cnt = (a, lo, hi) => a.length >= lo && a.length <= hi;
  const F = {
    SUM: a => { const x = nums(a); if (isEr(x)) return x; let s = 0; for (const v of x) s += v; return fin(s); },
    AVERAGE: a => { const x = nums(a); if (isEr(x)) return x; if (x.length === 0) return fail('#DIV/0!'); let s = 0; for (const v of x) s += v; return fin(s / x.length); },
    MIN: a => { const x = nums(a); if (isEr(x)) return x; let m = x.length === 0 ? 0 : x[0]; for (const v of x) if (v < m) m = v; return m; },
    MAX: a => { const x = nums(a); if (isEr(x)) return x; let m = x.length === 0 ? 0 : x[0]; for (const v of x) if (v > m) m = v; return m; },
    COUNT: a => {
      let n = 0;
      for (const t of a) {
        const q = rectOf(t);
        if (q !== null) { for (const v of cellsOf(q)) if (typeof v === 'number') n++; continue; }
        const v = ev(t);
        if (typeof v === 'number') n++;
        else if (typeof v === 'boolean' || (typeof v === 'string' && !isEr(toN(v)))) n++;
      }
      return n;
    },
    IF: a => {
      if (!cnt(a, 2, 3)) return fail('#VALUE!');
      const c = toB(ev(a[0]));
      if (isEr(c)) return c;
      if (c) return ev(a[1]);
      return a.length === 3 ? ev(a[2]) : false;
    },
    VLOOKUP: a => {
      if (!cnt(a, 3, 4)) return fail('#VALUE!');
      const v = ev(a[0]);
      if (isEr(v)) return v;
      if (v === null) return fail('#N/A');
      const q = rectOf(a[1]);
      if (q === null) return fail('#VALUE!');
      const col = whole(toN(ev(a[2])));
      if (isEr(col)) return col;
      const ap = a.length === 4 ? toB(ev(a[3])) : true;
      if (isEr(ap)) return ap;
      if (col < 1) return fail('#VALUE!');
      if (col > q.c2 - q.c1 + 1) return fail('#REF!');
      const k = look(v, cellsOf({ c1: q.c1, r1: q.r1, c2: q.c1, r2: q.r2 }), ap ? 1 : 0);
      if (k < 0) return fail('#N/A');
      return val(q.c1 + col - 1, q.r1 + k);
    },
    INDEX: a => {
      if (!cnt(a, 2, 3)) return fail('#VALUE!');
      const q = rectOf(a[0]);
      if (q === null) return fail('#VALUE!');
      let r = whole(toN(ev(a[1])));
      if (isEr(r)) return r;
      let c = 1;
      if (a.length === 3) { c = whole(toN(ev(a[2]))); if (isEr(c)) return c; }
      else if (q.r1 === q.r2 && q.c2 > q.c1) { c = r; r = 1; }
      if (r < 1 || c < 1) return fail('#VALUE!');
      if (r > q.r2 - q.r1 + 1 || c > q.c2 - q.c1 + 1) return fail('#REF!');
      return val(q.c1 + c - 1, q.r1 + r - 1);
    },
    MATCH: a => {
      if (!cnt(a, 2, 3)) return fail('#VALUE!');
      const v = ev(a[0]);
      if (isEr(v)) return v;
      if (v === null) return fail('#N/A');
      const q = rectOf(a[1]);
      if (q === null) return fail('#VALUE!');
      let t = 1;
      if (a.length === 3) { t = whole(toN(ev(a[2]))); if (isEr(t)) return t; t = Math.sign(t); }
      if (q.r1 !== q.r2 && q.c1 !== q.c2) return fail('#N/A');
      const k = look(v, cellsOf(q), t);
      return k < 0 ? fail('#N/A') : k + 1;
    },
    CONCAT: a => {
      let s = '';
      for (const t of a) {
        const q = rectOf(t);
        for (const v of q !== null ? cellsOf(q) : [ev(t)]) {
          const x = toT(v);
          if (isEr(x)) return x;
          s += x;
        }
      }
      return s;
    },
    LEFT: a => side(a, 1),
    RIGHT: a => side(a, 0),
    LEN: a => {
      if (!cnt(a, 1, 1)) return fail('#VALUE!');
      const t = toT(ev(a[0]));
      return isEr(t) ? t : t.length;
    },
    DATE: a => {
      if (!cnt(a, 3, 3)) return fail('#VALUE!');
      const p = [];
      for (const t of a) { const x = whole(toN(ev(t))); if (isEr(x)) return x; p.push(x); }
      const [y, m, d] = p;
      if (y < 1900 || y > 9999) return fail('#NUM!');
      const mo = y * 12 + (m - 1), yy = fl(mo / 12);
      const s = dfc(yy, mo - yy * 12 + 1, 1) + (d - 1) - EP;
      if (s < 61 || s > 2958465) return fail('#NUM!');
      return s;
    },
    YEAR: a => part(a, 0),
    MONTH: a => part(a, 1),
    DAY: a => part(a, 2),
  };
  function side(a, left) {
    if (!cnt(a, 1, 2)) return fail('#VALUE!');
    const t = toT(ev(a[0]));
    if (isEr(t)) return t;
    const n = a.length === 2 ? whole(toN(ev(a[1]))) : 1;
    if (isEr(n)) return n;
    if (n < 0) return fail('#VALUE!');
    return left ? t.slice(0, n) : n === 0 ? '' : t.slice(-n);
  }
  function part(a, k) {
    if (!cnt(a, 1, 1)) return fail('#VALUE!');
    let n = toN(ev(a[0]));
    if (isEr(n)) return n;
    n = fl(n);
    if (n < 61 || n > 2958465) return fail('#NUM!');
    return cfd(n + EP)[k];
  }
  function bin(op, A, B) {
    const a = ev(A);
    if (op === '&') {
      const s = toT(a);
      if (isEr(s)) return s;
      const t = toT(ev(B));
      return isEr(t) ? t : s + t;
    }
    if (op === '=' || op === '<>' || op === '<' || op === '>' || op === '<=' || op === '>=') {
      if (isEr(a)) return a;
      const b = ev(B);
      if (isEr(b)) return b;
      const o = ord(a, b);
      return op === '=' ? o === 0 : op === '<>' ? o !== 0 : op === '<' ? o < 0 : op === '>' ? o > 0 : op === '<=' ? o <= 0 : o >= 0;
    }
    const x = toN(a);
    if (isEr(x)) return x;
    const y = toN(ev(B));
    if (isEr(y)) return y;
    if (op === '+') return fin(x + y);
    if (op === '-') return fin(x - y);
    if (op === '*') return fin(x * y);
    if (op === '/') return y === 0 ? fail('#DIV/0!') : fin(x / y);
    if (x === 0 && y === 0) return fail('#NUM!');
    if (x === 0 && y < 0) return fail('#DIV/0!');
    const p = Math.pow(x, y);
    return Number.isNaN(p) ? fail('#NUM!') : fin(p);
  }
  function ev(n) {
    switch (n.k) {
      case 'v': return n.v;
      case 'c': return val(n.c, n.r);
      case 'r': return fail('#VALUE!');
      case 'n': return fail('#NAME?');
      case 'u': {
        if (n.o === '+') return ev(n.a);
        const x = toN(ev(n.a));
        return isEr(x) ? x : x === 0 ? 0 : -x;
      }
      case 'p': {
        const x = toN(ev(n.a));
        return isEr(x) ? x : x / 100;
      }
      case 'f': {
        const f = F[n.n];
        return f === undefined ? fail('#NAME?') : f(n.a);
      }
      case 'b': return bin(n.o, n.a, n.b);
    }
  }
  const fmt = v => isEr(v) ? v.e : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'string' ? JSON.stringify(v) : v === null ? '0' : String(v === 0 ? 0 : v);
  return order.map(ref => `${ref}\t${fmt(val(ref.charCodeAt(0) - 64, +ref.slice(1)))}\n`).join('');
}
for (const id of readdirSync(IN).sort()) {
  mkdirSync(join(OUT, id), { recursive: true });
  writeFileSync(join(OUT, id, 'values.txt'), workbook(readFileSync(join(IN, id, 'workbook.txt'), 'utf8')));
}
