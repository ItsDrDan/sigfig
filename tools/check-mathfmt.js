#!/usr/bin/env node
/* Sig Fig Sleuth: OpenStax-style worked-line check.
   Usage: ~/.local/node/bin/node tools/check-mathfmt.js [questionsPerTopic]   (default 300)
   Runs the page's own script in Node (no browser), generates questions in every topic for CHEM 3A and CHEM 1A, and puts each
   solution through the page's mD() (shared games/brand/mathfmt.v1.js), both alone and in the Skill Check Prep form
   ("Answer: … . solution"). Fails if ddMath.verify() says the wording changed, if a centered equation is empty or holds block
   content, or if anything at all is set in italic (this game has no algebra variables). Also checks that the worked
   subtractions (volume delivered, displacement, mass by difference) are centered. Needs ../games (the games repo clone) next
   to this repo. Exit code 1 on any failure. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), BRAND = path.join(ROOT, '..', 'games', 'brand');
const N = +process.argv[2] || 300;

/* ---- load the page's inline scripts with a do-nothing DOM ---- */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const stub = () => { const f = function () { return p }; const p = new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return () => ''; if (k === 'length') return 0; if (k === Symbol.iterator) return function* () {}; if (k === 'then') return undefined; return p }, set() { return true }, apply() { return p }, construct() { return p }, has() { return true } }); return p };
const D = stub(), store = {};
const ctx = { console: { log() {}, warn() {}, error() {}, info() {} }, Math, Number, String, Object, Array, Set, Map, WeakMap, JSON, Date, RegExp, Symbol, Promise, Error, TypeError, structuredClone, isNaN, isFinite, parseFloat, parseInt, Intl, URLSearchParams, encodeURIComponent, decodeURIComponent,
  document: D, navigator: { userAgent: 'node', maxTouchPoints: 0 }, location: { search: '', hash: '', href: 'file:///x', pathname: '/x' }, history: D,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
  addEventListener() {}, removeEventListener() {}, getComputedStyle: () => D, innerWidth: 375, innerHeight: 812, devicePixelRatio: 1, performance: { now: () => Date.now() },
  CSS: { escape: s => s }, IntersectionObserver: function () { return D }, ResizeObserver: function () { return D }, MutationObserver: function () { return D }, Image: function () { return D }, Audio: function () { return D }, fetch: () => new Promise(() => {}), scrollTo() {}, alert() {}, confirm: () => false };
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx; ctx.parent = ctx; ctx.top = ctx;
vm.createContext(ctx);
for (const f of ['chemparse.v2.js', 'mathfmt.v1.js']) { const p = path.join(BRAND, f); if (!fs.existsSync(p)) { console.log('FAIL  ' + p + ' not found (clone the games repo next to this one)'); process.exit(1); } vm.runInContext(fs.readFileSync(p, 'utf8'), ctx); }
scripts.forEach((s, i) => { try { vm.runInContext(s, ctx, { filename: 'script' + i }) } catch (e) { /* page wiring that needs a real DOM */ } });
const R = s => vm.runInContext(s, ctx), dd = ctx.ddMath;

/* ---- the checks ---- */
let checks = 0, fails = 0; const seen = new Set();
function ok(c, m) { checks++; if (!c) { fails++; const k = m.slice(0, 70); if (!seen.has(k) && seen.size < 40) { seen.add(k); console.log('FAIL  ' + m.slice(0, 320)); } } }
/* each centered equation, from its opening tag to the matching </span> */
function eqSpans(h) { const out = []; let i = -1; while ((i = h.indexOf('<span class="dd-eq">', i + 1)) >= 0) { let d = 0, j = i; const re = /<(\/?)span\b[^>]*>/g; re.lastIndex = i; let m; while ((m = re.exec(h))) { d += m[1] ? -1 : 1; if (!d) { j = re.lastIndex; break; } } out.push(h.slice(i, j)); } return out; }
function test(before, after, where) {
  if (typeof before !== 'string' || !before) return;
  /* a bare '<' (P<sub>real</sub> < P<sub>ideal</sub>) shows as text; ddMath escapes it, so compare against the escaped source */
  /* verify()'s own "block content" test misfires when the text starts with a <div> (it cuts everything after the first div);
     the same thing is checked properly below by walking each centered equation to its closing tag */
  for (const p of dd.verify(before.replace(/<(?![a-zA-Z\/!])/g, '&lt;'), after)) if (!/empty or block content/.test(p)) ok(false, `${where}: ${p} :: ${before.slice(0, 140)}`);
  for (const eq of eqSpans(after)) ok(!/<(div|table|br|p)\b/.test(eq), `${where}: block content inside an equation :: ${before.slice(0, 140)}`);
  checks++;
  for (const seg of after.split('<span class="dd-eq">').slice(1)) ok(seg.split('</span>')[0] !== '' && seg.replace(/<[^>]+>/g, '').trim().length > 0, `${where}: empty equation :: ${before.slice(0, 140)}`);
  for (const m of after.matchAll(/<i class="dd-v">([^<]*)<\/i>/g)) {
    const pre = after.slice(0, m.index), post = after.slice(m.index + m[0].length, m.index + m[0].length + 12);
    ok(VARS.includes(m[1]), `${where}: italic "${m[1]}" is not a variable :: ${before.slice(0, 160)}`);
    ok(!(/\($/.test(pre) && /^\)/.test(post) && /^(s|l|g|aq)$/.test(m[1])), `${where}: phase label in italic :: ${before.slice(0, 140)}`);
    ok(!/\d[  ]$/.test(pre.replace(/<[^>]*>/g, '')) || COEF.includes(m[1]), `${where}: unit after a number in italic "${m[1]}" :: ${before.slice(0, 160)}`);
    ok(!/<span class="formula">(?:(?!<\/span>)[\s\S])*$/.test(pre) && !/<small>$/.test(pre), `${where}: italic inside a formula or label :: ${before.slice(0, 140)}`);
  }
  for (const m of after.matchAll(/<span class="dd-fr"><span>([\s\S]*?)<\/span><span>([\s\S]*?)<\/span><\/span>/g)) ok(m[1].replace(/<[^>]*>/g, '').trim() && m[2].replace(/<[^>]*>/g, '').trim(), `${where}: empty fraction part :: ${before.slice(0, 140)}`);
  ok(!/<button[^>]*>(?:(?!<\/button>)[\s\S])*dd-eq/.test(after), `${where}: centered equation inside a button`);
}

const VARS = [], COEF = [];
let made = 0, centered = 0;
for (const course of ['3A', '1A']) for (const [t, g] of Object.entries(R('GENERATORS'))) for (let i = 0; i < N; i++) {
  let q; try { q = g({ course }); } catch (e) { ok(false, `${course} ${t}: generator threw ${e.message}`); continue; }
  made++;
  for (const x of [q.solution, `Answer: <b>${q.answer}</b>. ${q.solution}`]) {
    if (!q.solution) continue; const a = R('mD')(x); test(x, a, `${course} ${t}.solution`);
    ok(!/<i class="dd-v">/.test(a), `${course} ${t}: italic in a game with no variables :: ${x.slice(0, 120)}`);
    const p = x.replace(/<[^>]*>/g, '');
    if (/^(Readings: .*?\. |)\d[\d.]*( g)? − \d[\d.]*( g)? = \d[\d.]* (mL|g)\./.test(p.replace(/^Answer: [^.]*\. /, ''))) { centered++; ok(/dd-eq/.test(a), `${course} ${t}: worked subtraction not centered :: ${p.slice(0, 120)}`); }
  }
}
console.log(`${made} questions (3A + 1A, every topic), ${centered} worked subtractions centered: ${checks} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
