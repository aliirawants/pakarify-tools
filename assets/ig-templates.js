/* ============================================================
   Pakarify IG Templates (PKT): slide JSON → HTML 1080×1350 (Reels 1080×1920)
   Referensi gaya: GoodStats, HumanStats, Ternak Uang, Good Creators Circle, Kemendikdasmen, Telkom Indonesia.
   Claude cukup mengirim {"t":"nama-template", ...isian}. Freestyle: {"t":"html","html":"<section>…</section>"}.
   Penanda teks: *kata* = sorotan (warna aksen template). Objek 3D: "obj":"🔥" (emoji → ikon 3D Fluent).
   ============================================================ */
(function () {
'use strict';
const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
// renderInline: **kata** → tebal, *kata* → sorotan, bintang yatim dibuang
const HL = (s, cls = 'hl') => E(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, `<em class="${cls}">$1</em>`).replace(/\*/g, '').replace(/\n/g, '<br>');
const A = v => Array.isArray(v) ? v : (v == null || v === '' ? [] : [v]);
let EMO = null;
const EMOJI_BASE = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/';
function emojiUrl(ch) {
  const cps = [...String(ch || '').trim()].map(c => c.codePointAt(0).toString(16)); if (!cps.length) return '';
  const full = cps.join('-'), strip = cps.filter(c => c !== 'fe0f').join('-');
  if (EMO) { if (EMO.has(full)) return EMOJI_BASE + full + '.webp'; if (EMO.has(strip)) return EMOJI_BASE + strip + '.webp'; if (EMO.has(strip + '-fe0f')) return EMOJI_BASE + strip + '-fe0f.webp'; return ''; }
  return EMOJI_BASE + full + '.webp';
}
async function loadEmoji(base) { if (EMO) return; try { EMO = new Set(await (await fetch(base + 'assets/vendor/emoji3d.json')).json()); } catch (_) { EMO = null; } }
// objek: emoji → ikon 3D; URL → gambar
const O = (v, size, st = '', cls = '') => { if (!v) return ''; const u = /^https?:|^\{\{/.test(v) ? v : emojiUrl(v); return u ? `<img class="o ${cls}" src="${E(u)}" style="width:${size}px;height:${size}px;${st}" alt="">` : ''; };
const isU = v => /^https?:|^\{\{|^blob:|^data:/.test(String(v || ''));
// visual slot: URL foto (diutamakan) → thumbnail foto; emoji → ikon 3D
const V = (v, size, r = 22, st = '') => !v ? '' : isU(v) ? `<img class="ph th" src="${E(v)}" style="width:${size}px;height:${size}px;border-radius:${r}px;object-fit:cover;${st}" alt="">` : O(v, Math.round(size * .8), st);
const FX = fx => fx ? ' fx-' + String(fx).split(/[ ,]+/).join(' fx-') : '';
const IMG = (url, st = '', fx = '', cut = false) => url ? `<img class="ph${FX(fx)}" ${cut ? 'data-cut="1"' : ''} src="${E(url)}" style="${st}" alt="">` : `<div class="ph ph-empty" style="${st}"></div>`;
const SRC = (s, onph) => s ? `<p class="src${onph ? ' onph' : ''}">${HL(s)}</p>` : '';

/* ---------- CSS ---------- */
const CSS = `
:root{--ink:#140F3A;--purple:#5B2BE0;--violet:#8B6CFF;--pink:#E8336B;--gold:#FFC83D;--cyan:#33C4F0;--lav:#ECE6FF;--paper:#F7F5FF;--cream:#F6F1E7;--maroon:#4A1D6B;--green:#22C55E}
*{box-sizing:border-box}body{margin:0}
.s{position:relative;width:1080px;height:1350px;overflow:hidden;font-family:Inter,sans-serif;color:var(--ink);background:var(--paper)}
.s.reel{height:1920px}
.s .o{object-fit:contain;display:block;filter:drop-shadow(0 18px 24px rgba(20,15,58,.28))}
.s img.ph{width:100%;height:100%;object-fit:cover;display:block}
.ph-empty{background:linear-gradient(160deg,#5B2BE0,#140F3A)}
.fx-bw{filter:grayscale(1) contrast(1.05)}.fx-dim{filter:brightness(.55)}.fx-blur{filter:blur(6px) brightness(.8);transform:scale(1.05)}.fx-warm{filter:sepia(.25) saturate(1.2)}
.duo{position:relative}.duo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(91,43,224,.55),rgba(20,15,58,.85));mix-blend-mode:multiply}
.src{font:500 20px/1.35 Inter,sans-serif;font-style:normal;color:var(--ink);margin:0;max-width:952px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.src.onph,.photo .src,.dark .src{display:inline-block;background:rgba(20,15,58,.78);color:#F7F5FF;padding:8px 14px;border-radius:18px;max-height:calc(2.7em + 16px)}
.scrim{position:absolute;left:0;right:0;bottom:0;height:40%;background:linear-gradient(180deg,rgba(20,15,58,0) 0%,rgba(20,15,58,.85) 100%);pointer-events:none;z-index:1}
.photo h1,.photo h2,.photo p:not(.src),.onph-t{text-shadow:0 2px 12px rgba(0,0,0,.45)}
h1,h2,h3,.blocks>span{text-wrap:balance}strong{font-weight:800}
.blocks>span{box-decoration-break:clone;-webkit-box-decoration-break:clone}.blocks>span .hl{color:var(--gold)}.blocks>span.gd .hl{color:var(--purple)}
.fx-col{position:absolute;inset:0;display:flex;flex-direction:column}
.hl{font-style:normal;color:var(--pink)}
.logo{position:absolute;z-index:50;height:96px;top:40px;left:56px}.photo .logo,.dark .logo{filter:drop-shadow(0 2px 8px rgba(0,0,0,.45))}.logo.c{left:50%;transform:translateX(-50%)}.logo.r{left:auto;right:56px}
.k{font:800 26px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase}
.pill{display:inline-flex;align-items:center;gap:12px;border-radius:999px;padding:12px 26px;font:800 25px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;background:var(--gold);color:var(--ink)}
.pill::before{content:"";width:12px;height:12px;border-radius:50%;background:currentColor}
.pill.g{background:var(--gold);color:var(--ink)}.pill.p{background:var(--pink);color:#fff}.pill.d{background:rgba(20,15,58,.78);color:#fff;letter-spacing:0;text-transform:none;font-weight:600}
.blocks{display:flex;flex-direction:column;gap:12px;align-items:flex-start}.blocks.c{align-items:center}
.blocks>span{display:inline-block;background:var(--purple);color:#fff;font:900 74px/1.1 Montserrat,sans-serif;padding:4px 22px 12px}
.blocks>span.pk{background:var(--pink)}.blocks>span.gd{background:var(--gold);color:var(--ink)}.blocks>span.ik{background:var(--ink)}.blocks>span.bl{background:#1F6FE5}
.big{font:400 160px/.92 Anton,sans-serif}
.serif{font-family:'DM Serif Display',serif;font-weight:400}
.script{font-family:Caveat,cursive;font-weight:700}
.abs{position:absolute}
/* 1 cover-photo */
.t-cover-photo .top{padding:180px 64px 0;text-align:center}
.t-cover-photo .top .kick{font:600 36px Inter;margin:0 0 22px}
.t-cover-photo .pic{position:relative;flex:1;margin-top:44px;min-height:520px}
.torn{clip-path:polygon(0 4%,4% 0,8% 3.5%,12% .5%,17% 4%,21% 1%,26% 3.5%,31% 0,36% 4%,41% 1.5%,46% 3.5%,51% .5%,56% 4%,61% 1%,66% 3.5%,71% 0,76% 4%,81% 1%,86% 3.5%,91% .5%,96% 4%,100% 1%,100% 100%,0 100%)}
.t-cover-photo .tagp{position:absolute;right:48px;top:96px;z-index:3;max-width:600px;letter-spacing:.04em;text-transform:none;font-size:27px}
.t-cover-photo .pic .src{position:absolute;left:64px;bottom:48px;z-index:3}
.corner{position:absolute;width:60px;height:60px;border:7px solid var(--cyan);z-index:2}
/* 2 cover-full */
.t-cover-full .bg{position:absolute;inset:0}
.t-cover-full .grad{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,15,58,.0) 35%,rgba(20,15,58,.88))}
.t-cover-full.top .grad{background:linear-gradient(0deg,rgba(20,15,58,0) 40%,rgba(20,15,58,.85))}
.t-cover-full .txt{position:absolute;left:64px;right:64px;bottom:90px}.t-cover-full.top .txt{top:170px;bottom:auto}
.t-cover-full .clean h1{font:900 76px/1.08 Montserrat;color:#fff;margin:0}.t-cover-full .clean p{font:400 38px/1.3 Inter;color:#E8E4FF;margin:16px 0 0}
.t-cover-full .kick{color:var(--gold);margin-bottom:18px}
/* 3 news-poster (Ternak Uang) */
.t-news .bg{position:absolute;inset:0}.t-news .grad{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,15,58,.82),rgba(20,15,58,.25) 46%,rgba(20,15,58,.05) 62%,rgba(20,15,58,.55))}
.t-news .txt{position:absolute;left:56px;right:56px;top:185px;text-align:center;color:#fff}
.t-news .kick{font:700 34px/1.25 Inter;text-transform:uppercase;letter-spacing:.02em;margin:0 0 6px}
.t-news h1{font:400 150px/1 Anton;text-transform:uppercase;margin:0;letter-spacing:-.5px}
.t-news h1 .hl{color:var(--gold)}
.t-news .bar{width:72%;height:10px;background:var(--gold);margin:16px auto 0;border-radius:6px}
.t-news .tag{display:inline-block;margin-top:18px;background:var(--gold);color:var(--ink);font:800 30px Inter;padding:8px 18px;text-transform:uppercase}
.grain::before{content:"";position:absolute;inset:0;z-index:40;pointer-events:none;opacity:.16;background-image:radial-gradient(rgba(255,255,255,.6) 1px,transparent 1px),radial-gradient(rgba(0,0,0,.6) 1px,transparent 1px);background-size:3px 3px,5px 5px;background-position:0 0,1px 2px;mix-blend-mode:overlay}
/* 4 sandwich */
.t-sand .txt{padding:190px 64px 46px;text-align:center}
.t-sand.dark .txt{background:var(--ink)}
.t-sand .pre,.t-sand .post{font:500 40px/1.3 Inter;margin:0}
.t-sand h1{font:400 128px/1.04 Anton;text-transform:uppercase;margin:18px 0 20px}.t-sand h1 .hl{color:var(--purple)}.t-sand.dark h1 .hl{color:var(--gold)}
.t-sand .pic{position:relative;flex:1;min-height:420px}
.t-sand .pic .src{position:absolute;left:64px;bottom:48px;z-index:3}
.dark{background:var(--ink);color:#fff}
/* 5 two-photo */
.t-two{padding:180px 56px 56px}
.t-two .txt{text-align:center}
.t-two .pre{font:500 40px Inter;margin:0}.t-two h1{font:400 120px/1.04 Anton;text-transform:uppercase;margin:14px 0 0}.t-two h1 .hl{color:var(--purple)}
.t-two .cards{flex:1;margin-top:40px;display:grid;grid-template-columns:1fr 1fr;gap:28px}
.t-two .card{position:relative;border-radius:26px;overflow:hidden;background:#ddd;box-shadow:0 20px 40px rgba(20,15,58,.18)}
.t-two .card .cap{position:absolute;left:0;right:0;bottom:0;background:var(--purple);color:#fff;text-align:center;padding:16px 18px 20px;z-index:2}
.t-two .card .cap small{display:block;font:500 26px Inter}.t-two .card .cap b{font:400 52px/1.05 Anton;text-transform:uppercase}
/* 6 kpi-tiles */
.t-kpi{padding:170px 56px 56px;gap:26px}
.t-kpi .ttl{font:900 62px/1.1 Montserrat;margin:0;text-align:center}.t-kpi .ttl .hl{background:var(--gold);color:var(--ink);padding:0 10px;font-style:normal}
.t-kpi .body{font:500 32px/1.42 Inter;margin:0;text-align:center;color:#3A3560}
.t-kpi .tiles{display:grid;gap:26px}
.t-kpi .tile{text-align:center}.t-kpi .tile .ic{width:170px;height:170px;margin:0 auto 14px;border-radius:28px;background:var(--lav);display:grid;place-items:center;overflow:hidden;box-shadow:0 12px 26px rgba(20,15,58,.14)}
.t-kpi .tile .lb{font:600 28px Inter;color:#3A3560}.t-kpi .tile .v{font:900 50px/1.1 Montserrat}.t-kpi .tile .d{display:inline-block;margin-top:8px;font:800 25px Inter;color:var(--purple);background:var(--lav);border-radius:999px;padding:4px 14px}
.t-kpi .tile .d.n{color:#fff;background:var(--pink)}
.t-kpi .pic{position:relative;flex:1;min-height:300px;border-radius:32px;overflow:hidden}
.t-kpi .pic .src{position:absolute;left:28px;bottom:26px;z-index:3}
/* 7 donut */
.t-donut{padding:170px 56px 56px}
.t-donut .hd{text-align:center}
.t-donut h1{font:900 62px/1.12 Montserrat;margin:0}.t-donut h1 .hl{background:var(--gold);color:var(--ink);padding:0 12px;font-style:normal}
.t-donut .sub{font:500 32px Inter;color:#3A3560;margin:12px 0 0}
.t-donut .mid{flex:1;display:flex;align-items:center;gap:30px;margin:20px 0}
.t-donut .ring{position:relative;width:680px;height:680px;flex:none;border-radius:50%}
.t-donut .ring::after{content:"";position:absolute;inset:118px;border-radius:50%;background:var(--paper)}
.t-donut .ctr{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:2;text-align:center;padding:0 150px}
.t-donut .ctr b{font:900 52px/1.1 Montserrat}.t-donut .ctr span{font:600 26px/1.3 Inter;color:#3A3560}
.t-donut .side{flex:1;display:flex;flex-direction:column;gap:30px}
.t-donut .call{font:700 30px/1.25 Inter;border-left:6px solid var(--purple);padding-left:20px}.t-donut .call b{display:block;font:900 48px Montserrat;color:var(--purple)}
.t-donut .hero .ph{border-radius:32px}
/* 8 icon-list */
.t-ilist .top{position:absolute;left:0;right:0;top:0;height:600px;display:grid;grid-template-columns:1fr 1fr}
.t-ilist .top .pic{position:relative}
.t-ilist .top .pan{background:var(--purple);color:#fff;padding:170px 48px 40px}
.t-ilist .top .pan h2{font:900 54px/1.1 Montserrat;margin:0 0 18px}.t-ilist .top .pan p{font:500 29px/1.42 Inter;margin:0}
.t-ilist .lst{position:absolute;left:64px;right:64px;top:640px;bottom:70px;display:flex;flex-direction:column}
.t-ilist .lst h3{font:800 38px Montserrat;margin:0 0 6px}.t-ilist .lst small{font:500 26px Inter;color:#6B6790}
.t-ilist .row{display:flex;align-items:center;gap:26px;padding:16px 0;border-bottom:2px solid #E4DEFA}
.t-ilist .row .ic{width:110px;height:110px;flex:none;border-radius:22px;overflow:hidden;background:#fff;box-shadow:0 8px 20px rgba(20,15,58,.08);display:grid;place-items:center}
.t-ilist .row p{margin:0;font:500 32px/1.3 Inter}.t-ilist .row p b{font-weight:800}
/* 9 bar-rank */
.t-bar .txt{position:absolute;left:64px;right:64px;top:170px;text-align:center}
.t-bar h1{font:900 64px/1.12 Montserrat;margin:0}.t-bar .sub{font:500 30px Inter;color:#4B4670;margin:10px 0 0}
.t-bar .rows{position:absolute;left:56px;right:56px;top:420px;bottom:140px;display:flex;flex-direction:column;justify-content:space-around}
.t-bar .r{display:grid;grid-template-columns:230px 1fr;align-items:center;gap:18px}
.t-bar .r .l{font:700 30px/1.15 Inter;text-align:right;display:flex;gap:12px;align-items:center;justify-content:flex-end}
.t-bar .r .tr{height:62px;background:rgba(91,43,224,.08);border-radius:0 999px 999px 0}
.t-bar .r i{display:flex;justify-content:flex-end;align-items:center;height:100%;background:var(--violet);border-radius:0 999px 999px 0;min-width:130px}
.t-bar .r i b{background:#fff;color:var(--purple);border-radius:999px;padding:4px 16px;margin-right:8px;font:400 34px Anton;white-space:nowrap}
.t-bar .r.on .l{color:var(--pink)}.t-bar .r.on i{background:var(--pink)}.t-bar .r.on i b{color:var(--pink)}
.t-bar .hero{position:absolute;right:10px;top:620px;z-index:3}
.t-bar .foot{position:absolute;left:64px;right:64px;bottom:56px}
/* 10 table */
.t-table{padding:190px 56px 56px}
.t-table .hd{display:flex;gap:30px;align-items:flex-start}.t-table .hd>div{flex:1}
.t-table h1{font:900 62px/1.1 Montserrat;margin:0}.t-table .sub{font:500 28px Inter;color:#3A3560;margin:10px 0 0}
.t-table .tw{flex:1;margin:34px 0 18px;display:flex}
.t-table table{width:100%;height:100%;border-collapse:collapse;font:500 32px Inter;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 14px 30px rgba(20,15,58,.08)}
.t-table th{background:var(--ink);color:#fff;font:800 27px Inter;padding:20px 18px;text-align:left;height:76px}
.t-table td{padding:14px 18px;border-bottom:2px solid #EEE9FC}.t-table tr.on td{background:#FFF4CF;font-weight:800}
/* 11 editorial */
.t-edit{background:var(--cream)}
.t-edit .txt{position:absolute;left:64px;right:64px;top:170px}
.t-edit h1{font:400 86px/1.06 'DM Serif Display',serif;margin:0}.t-edit h1 .hl{color:var(--purple)}
.t-edit .by{font:700 30px 'DM Serif Display',serif;color:var(--purple);margin:18px 0 0}
.t-edit .pic{position:absolute;left:0;right:0;top:560px;height:520px}
.t-edit .q{position:absolute;left:64px;right:64px;top:1120px;font:400 30px/1.45 'DM Serif Display',serif;color:#3A3550;padding-left:58px}
.t-edit .q::before{content:"\\201C";position:absolute;left:0;top:-30px;font:400 120px 'DM Serif Display',serif;color:var(--purple)}
/* 12 matrix */
.t-matrix{background:var(--cream);padding:170px 56px 56px}
.t-matrix .bub{background:var(--purple);color:#fff;border-radius:28px;padding:28px 34px;font:italic 400 34px/1.4 'DM Serif Display',serif}
.t-matrix .lbl{margin-top:26px;font:700 26px Inter;color:#3A3560}
.t-matrix .tw{flex:1;display:flex;margin:12px 0 18px}
.t-matrix table{width:100%;height:100%;border-collapse:collapse;font:500 32px/1.2 'DM Serif Display',serif}
.t-matrix th{font:800 28px Inter;padding:14px 10px;border-bottom:2px solid #D8D0C0;height:70px}
.t-matrix td{text-align:center;padding:14px 10px;border-bottom:2px solid #E4DCCB;border-left:2px solid #E4DCCB}
.t-matrix td.rh{background:var(--maroon);color:#fff;border:0;width:220px;font:700 26px Inter}
/* 13 big-numbers */
.t-bign{padding:170px 56px 56px;gap:30px;text-align:center}
.t-bign .card{flex:1;background:var(--ink);color:#fff;border-radius:34px;padding:40px 44px;display:grid;gap:30px;align-items:center;text-align:left}
.t-bign .card p{font:500 34px/1.3 Inter;margin:10px 0 0}
.t-bign .chips{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}.t-bign .chips span{background:#fff;border-radius:999px;padding:12px 26px;font:700 30px Inter;box-shadow:0 6px 14px rgba(20,15,58,.06)}
.t-bign .box{border:4px solid #D9D0FF;background:#fff;border-radius:28px;padding:22px 32px;display:flex;gap:26px;align-items:center;text-align:left}
.t-bign .box .big{font-size:96px;color:var(--purple)}.t-bign .box p{font:600 30px/1.3 Inter;margin:0}
/* 14 cycle (Telkom) */
.t-cycle{background:var(--paper)}
.t-cycle .ring{position:absolute;left:90px;top:330px;width:900px;height:900px;border:3px solid #CFC8EE;border-radius:50%}
.t-cycle .mid{position:absolute;left:260px;top:630px;width:560px;height:300px;display:flex;flex-direction:column;justify-content:center;text-align:center}
.t-cycle .mid h2{font:900 44px/1.2 Montserrat;margin:0}.t-cycle .mid p{font:500 34px/1.35 Inter;margin:12px 0 0}
.t-cycle .node{position:absolute;width:220px;text-align:center;transform:translate(-50%,-50%)}
.t-cycle .node .c{width:170px;height:170px;margin:0 auto;border-radius:50%;overflow:hidden;background:#fff;border:3px solid #CFC8EE;display:grid;place-items:center;box-shadow:0 12px 30px rgba(20,15,58,.1)}
.t-cycle .node b{display:block;margin-top:12px;font:800 28px Inter}
/* 15 compare */
.t-cmp{padding:170px 48px 56px}
.t-cmp .txt{text-align:center}
.t-cmp h1{font:900 64px/1.1 Montserrat;margin:0}.t-cmp .sub{font:500 30px Inter;color:#3A3560;margin:10px 0 0}
.t-cmp .cols{flex:1;margin:34px 0 0;display:grid;gap:22px;position:relative}
.t-cmp .col{background:var(--purple);color:#fff;border-radius:30px;padding:30px 28px;display:flex;flex-direction:column;gap:14px;position:relative;overflow:hidden}
.t-cmp .col:nth-child(2){background:var(--ink)}.t-cmp .col:nth-child(3){background:#1F6FE5}
.t-cmp .col h3{font:900 42px/1.1 Montserrat;margin:0}
.t-cmp .col .it small{display:block;font:500 24px Inter;opacity:.85}.t-cmp .col .it b{font:800 34px/1.2 Inter}
.t-cmp .col .cimg{flex:1;min-height:220px;margin-top:10px;border-radius:20px;overflow:hidden}
.t-cmp .col .o{margin-top:auto;align-self:center}
.t-cmp .vs{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:120px;height:120px;border-radius:50%;background:var(--gold);color:var(--ink);font:400 56px Anton;display:grid;place-items:center;z-index:5;border:8px solid var(--paper)}
/* 16 ribbon (Kemendikdasmen) */
.t-rib{background:#fff}
.t-rib .bgtop{position:relative;height:400px;flex:none}
.t-rib .ttl{text-align:center;margin-top:-56px;position:relative;z-index:3}
.t-rib .ttl span{display:inline-block;background:var(--pink);color:#fff;font:900 66px Montserrat;padding:10px 40px;transform:skewX(-6deg);box-shadow:10px 10px 0 var(--ink)}
.t-rib .ttl p{font:italic 700 34px Inter;color:var(--pink);margin:26px 0 0}
.t-rib .body{padding:26px 96px 0;text-align:center;font:500 34px/1.45 Inter}
.t-rib .body p{margin:0 0 20px}.t-rib .body b{font-weight:800;color:var(--purple)}.t-rib .body em{font-style:italic}
.t-rib .pic{position:relative;flex:1;min-height:260px;margin:10px 56px 56px;border-radius:32px;overflow:hidden}
.t-rib .pic .src{position:absolute;left:24px;bottom:22px;z-index:3}
/* 17 zigzag */
.t-zig .ttl{position:absolute;left:64px;right:64px;top:170px}
.t-zig h1{font:900 84px/1.02 Montserrat;margin:0;color:var(--pink)}.t-zig h1 .hl{color:var(--purple)}
.t-zig .rw{position:absolute;left:56px;right:56px;height:400px;display:grid;grid-template-columns:1fr 1fr;border-radius:26px;overflow:hidden;box-shadow:0 14px 30px rgba(20,15,58,.1)}
.t-zig .rw .tx{background:var(--purple);color:#fff;padding:34px;font:500 30px/1.42 Inter;display:flex;align-items:center}.t-zig .rw .tx b{color:var(--gold)}
.t-zig .rw.b .tx{background:#fff;color:var(--ink)}.t-zig .rw.b .tx b{color:var(--purple)}
.t-zig .rw .pp{position:relative}
/* 18 letter (GCC) */
.t-letter{background:linear-gradient(160deg,#5B2BE0,#140F3A)}
.t-letter .sheet{position:absolute;left:110px;right:110px;top:170px;bottom:140px;background:#fff;color:var(--ink);padding:70px 64px;box-shadow:0 30px 60px rgba(20,15,58,.3);transform:rotate(-1.2deg)}
.t-letter .sheet h2{font:900 52px/1.15 Montserrat;margin:0 0 30px}
.t-letter .sheet p{font:500 34px/1.55 Inter;margin:0 0 26px;color:#2B2650}
.t-letter .sheet .sg{position:absolute;right:64px;bottom:50px;font:800 28px Montserrat}
.t-letter .o1{position:absolute;left:40px;bottom:80px;z-index:3}.t-letter .o2{position:absolute;right:40px;top:120px;z-index:3}
/* 19 playful-3d (GCC) */
.t-play{background:linear-gradient(160deg,#5B2BE0,#140F3A);color:#fff;text-align:center}
.t-play .kick{position:absolute;left:0;right:0;top:190px;font:900 60px/1.1 Montserrat;text-transform:uppercase}
.t-play .num{position:absolute;left:0;right:0;top:330px;font:400 380px/1 Anton;color:var(--gold);text-shadow:0 6px 0 #E0A800,0 12px 0 #C98F00,0 18px 0 #A87700,0 34px 40px rgba(20,15,58,.45)}
.t-play .sub{position:absolute;left:80px;right:80px;top:820px;font:900 54px/1.15 Montserrat;text-transform:uppercase}
.t-play .sub2{position:absolute;left:100px;right:100px;top:1010px;font:500 32px/1.4 Inter;opacity:.92}
.t-play .fl{position:absolute;z-index:3}
.t-play .ground{display:none}
/* 20 steps */
.t-steps{padding:170px 56px 56px;background:#1E1650 radial-gradient(rgba(255,255,255,.07) 2px,transparent 2px) 0 0/34px 34px;color:#fff}
.t-steps .rows{flex:1;display:flex;flex-direction:column;gap:20px;margin-top:34px}
.t-steps .st{flex:1;display:flex;gap:28px;align-items:center;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.16);border-radius:28px;padding:22px}
.t-steps .st .th{width:180px;height:180px;border-radius:20px;overflow:hidden;flex:none;display:grid;place-items:center;background:rgba(255,255,255,.1)}
.t-steps .st h3{font:900 40px/1.15 Montserrat;margin:0 0 8px;display:flex;gap:14px;align-items:center}
.t-steps .st h3 i{width:50px;height:50px;border-radius:50%;background:var(--gold);color:var(--ink);display:grid;place-items:center;font:900 26px Montserrat;font-style:normal;flex:none}
.t-steps .st p{margin:0;font:500 30px/1.38 Inter;color:#E4DFFF}
.t-steps .close{margin-top:24px;font:700 34px/1.3 Inter}.t-steps .close .hl{color:var(--gold);font-style:normal}
/* 21 myth-fact */
.t-myth .ttl{position:absolute;left:64px;right:64px;top:170px;text-align:center}
.t-myth .m,.t-myth .f{position:absolute;left:56px;right:56px;border-radius:30px;padding:36px 40px 36px 200px;min-height:300px;display:flex;flex-direction:column;justify-content:center}
.t-myth .m{top:460px;min-height:330px;background:#FFE4EA}.t-myth .f{top:840px;min-height:380px;background:var(--ink);color:#fff}
.t-myth .m .o,.t-myth .f .o,.t-myth .ph.th,.t-myth .ic{position:absolute;left:28px;top:50%;margin-top:-75px}.t-myth .ic{width:150px;height:150px;border-radius:50%;display:grid;place-items:center;font:900 90px Inter;font-style:normal;color:#fff;background:var(--pink)}.t-myth .ic.ok{background:var(--gold);color:var(--ink)}
.t-myth small{font:800 26px Inter;letter-spacing:.16em}.t-myth .m small{color:var(--pink)}.t-myth .f small{color:var(--gold)}
.t-myth .m p{font:700 38px/1.3 Inter;margin:10px 0 0;text-decoration:line-through;text-decoration-color:var(--pink);text-decoration-thickness:4px}
.t-myth .f p{font:700 38px/1.3 Inter;margin:10px 0 0}
.t-myth .foot{position:absolute;left:64px;right:64px;bottom:50px;text-align:center}
/* 22 quote */
.t-quote .bg{position:absolute;inset:0}.t-quote .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,15,58,.55),rgba(20,15,58,.95))}
.t-quote .qm{position:absolute;left:56px;top:190px;height:230px;overflow:hidden;font:400 300px/1 'DM Serif Display',serif;color:var(--gold)}
.t-quote .q{position:absolute;left:64px;right:64px;top:450px;font:400 66px/1.18 'DM Serif Display',serif;color:#fff}.t-quote .q .hl{color:var(--gold);font-style:italic}
.t-quote .who{position:absolute;left:64px;right:64px;bottom:120px;display:flex;gap:24px;align-items:center;color:#fff}
.t-quote .who .c{width:120px;height:120px;border-radius:50%;overflow:hidden;background:rgba(255,255,255,.12);display:grid;place-items:center;flex:none}
.t-quote .who b{display:block;font:800 34px Montserrat}.t-quote .who span{font:500 26px Inter;color:#CFC8F5}
.t-quote .src{position:absolute;left:64px;right:64px;bottom:50px}
/* 23 satellite */
.t-sat .bg{position:absolute;inset:0}.t-sat .bg img{filter:saturate(.75) contrast(1.05)}
.t-sat .vig{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,15,58,.8),rgba(20,15,58,0) 30%,rgba(20,15,58,0) 75%,rgba(20,15,58,.8))}
.t-sat .txt{position:absolute;left:64px;right:64px;top:170px;color:#fff}
.t-sat h1{font:900 64px/1.1 Montserrat;margin:10px 0 0}.t-sat h1 .hl{color:var(--cyan)}
.t-sat .pin{position:absolute;z-index:4}
.t-sat .pin .rt{width:120px;height:120px;margin:-60px 0 0 -60px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px rgba(0,0,0,.3)}
.t-sat .pin .rt::before,.t-sat .pin .rt::after{content:"";position:absolute;background:#fff}
.t-sat .pin .rt::before{left:50%;top:-24px;bottom:-24px;width:2px}.t-sat .pin .rt::after{top:50%;left:-24px;right:-24px;height:2px}
.t-sat .pin .rt{position:relative}
.t-sat .pin .lb{position:absolute;left:80px;top:-40px;max-width:380px;width:max-content;background:rgba(20,15,58,.82);color:#fff;border-left:5px solid var(--cyan);padding:10px 18px;font:600 26px Inter}.t-sat .pin .lb b{display:block;font:400 46px/1 Anton;color:var(--cyan)}
.t-sat .pin.l .lb{left:auto;right:80px;border-left:0;border-right:5px solid var(--cyan);text-align:right}
.t-sat .scale{position:absolute;right:64px;bottom:150px;text-align:right;color:#fff;font:600 22px Inter}.t-sat .scale i{display:block;width:200px;height:8px;border:2px solid #fff;border-top:0;margin-bottom:8px}
.t-sat .src{position:absolute;left:64px;right:64px;bottom:50px}
/* 24 timeline */
.t-time{padding:170px 56px 56px}
.t-time .rows{flex:1;margin-top:34px;display:flex;flex-direction:column;gap:20px}
.t-time .it{flex:1;display:grid;grid-template-columns:170px 1fr;gap:28px;align-items:center;background:#fff;border-radius:28px;padding:20px 28px;box-shadow:0 10px 26px rgba(20,15,58,.08)}
.t-time .it .d{width:150px;height:150px;border-radius:50%;background:var(--lav);display:flex;flex-direction:column;align-items:center;justify-content:center}
.t-time .it .d b{font:400 60px/1 Anton;color:var(--purple)}.t-time .it .d span{font:800 22px Inter;text-transform:uppercase;color:var(--ink)}
.t-time .it h3{font:900 40px/1.15 Montserrat;margin:0 0 6px}.t-time .it p{font:500 30px/1.35 Inter;margin:0;color:#3A3560}
/* 25 poster-cta */
.t-poster{color:#fff}.t-poster .bg{position:absolute;inset:0}.t-poster .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,15,58,.72),rgba(20,15,58,.94))}
.t-poster .in{position:absolute;left:64px;right:64px;top:170px;bottom:64px;display:flex;flex-direction:column;gap:26px}
.t-poster h1{font:900 70px/1.08 Montserrat;margin:0}.t-poster h1 .hl{color:var(--gold);font-style:normal}
.t-poster .psub{font:800 40px/1.2 Montserrat;color:var(--gold);margin:-8px 0 0}
.t-poster .nar{display:flex;gap:24px;align-items:center}
.t-poster .av{width:120px;height:120px;border-radius:50%;border:5px solid var(--gold);background:var(--purple) center/cover;display:grid;place-items:center;flex:none;overflow:hidden}
.t-poster .nar small{font:500 26px Inter;color:#DCD6FA}.t-poster .nar b{display:block;font:900 38px Montserrat}.t-poster .nar span{font:700 26px Inter;color:var(--gold)}
.t-poster .lrn{flex:1;background:#fff;color:var(--ink);border-radius:30px;padding:30px 36px;display:flex;flex-direction:column;justify-content:center;text-shadow:none}
.t-poster .lrn small{font:800 24px Inter;letter-spacing:.14em;color:var(--purple)}
.t-poster .lrn ul{list-style:none;margin:18px 0 0;padding:0;display:grid;gap:16px}
.t-poster .lrn li{display:flex;gap:16px;font:500 30px/1.3 Inter;align-items:center}.t-poster .lrn li::before{content:"✓";flex:none;width:42px;height:42px;border-radius:10px;background:var(--purple);color:#fff;display:grid;place-items:center;font:900 24px Inter}
.t-poster .bot{display:flex;gap:22px;align-items:stretch}
.t-poster .price{border:4px solid var(--gold);border-radius:28px;padding:14px 26px;background:var(--ink)}.t-poster .price small{display:block;font:800 22px Inter;letter-spacing:.14em;color:var(--gold)}.t-poster .price b{display:block;font:400 86px/1.08 Anton;margin-top:6px}
.t-poster .cta{flex:1;display:flex;align-items:center;justify-content:center;background:var(--gold);color:var(--ink);font:900 40px Montserrat;border-radius:999px;box-shadow:0 10px 0 var(--pink);text-align:center;padding:0 20px;text-shadow:none}
/* 26 trend */
.t-trend{background:#0F0B2E;color:#fff}
.t-trend .bg{position:absolute;inset:0}.t-trend .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,15,58,.55),rgba(20,15,58,.92) 60%)}
.t-trend .kick{position:absolute;left:64px;top:180px;display:flex;gap:14px;align-items:center}
.t-trend .kick .live{background:var(--pink);color:#fff;font:800 24px Inter;padding:8px 16px;border-radius:8px;letter-spacing:.1em}
.t-trend h1{position:absolute;left:64px;right:64px;top:270px;font:400 120px/1.02 Anton;text-transform:uppercase;margin:0}.t-trend h1 .hl{color:var(--gold)}
.t-trend .post{position:absolute;left:64px;right:64px;top:700px;background:#fff;color:var(--ink);border-radius:30px;padding:34px 38px;box-shadow:0 30px 60px rgba(0,0,0,.35)}
.t-trend .post .hd{display:flex;gap:16px;align-items:center;font:800 28px Inter;color:#4B4670;margin-bottom:16px}
.t-trend .post .hd i{width:56px;height:56px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font:900 26px Inter;font-style:normal}
.t-trend .post p{font:500 34px/1.4 Inter;margin:0}
.t-trend .post .mt{margin-top:18px;display:flex;gap:26px;font:700 26px Inter;color:#6B6790}
.t-trend .rel{position:absolute;left:64px;right:64px;bottom:120px;font:600 34px/1.35 Inter}.t-trend .rel .hl{color:var(--gold)}
.t-trend .src{position:absolute;left:64px;right:64px;bottom:50px}
.t-trend .fl{position:absolute;right:50px;top:150px;z-index:3}
/* 27 photo-grid */
.t-grid .ttl{position:absolute;left:64px;right:64px;top:170px}
.t-grid h1{font:900 70px/1.05 Montserrat;margin:0}.t-grid h1 .hl{color:var(--purple)}
.t-grid .g{position:absolute;left:48px;right:48px;top:440px;bottom:70px;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:18px}
.t-grid .g .c{position:relative;border-radius:24px;overflow:hidden}
.t-grid .g .c.w{grid-column:span 2}
.t-grid .g .c span{position:absolute;left:16px;bottom:16px;background:rgba(20,15,58,.82);color:#fff;font:700 26px Inter;padding:8px 16px;border-radius:12px}
/* 28 statement (Telkom cinematic) */
.t-state .bg{position:absolute;inset:0}.t-state .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.75))}
.t-state.top .sh{background:linear-gradient(0deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.7))}
.t-state .txt{position:absolute;left:64px;right:64px;bottom:100px;color:#fff}.t-state.top .txt{top:180px;bottom:auto}
.t-state h1{font:800 72px/1.1 Montserrat;margin:0}.t-state h1 .hl{font-style:italic;font-weight:700;color:#fff}
.t-state p{font:400 38px/1.3 Inter;margin:12px 0 0;color:#EDEBFF}.t-state p .hl{font-style:italic;color:#fff}
/* 29 object-hero (Telkom still-life) */
.t-objh{background:var(--paper)}
.t-objh .txt{position:absolute;right:64px;top:180px;width:560px}
.t-objh h1{font:800 66px/1.1 Montserrat;margin:0}.t-objh p{font:500 32px/1.35 Inter;margin:14px 0 0;color:#4B4670}
.t-objh .hero{position:absolute;left:40px;bottom:110px;width:720px;height:720px}
.t-objh .hero img.ph{object-fit:contain;filter:drop-shadow(0 40px 40px rgba(20,15,58,.25))}
.t-objh .chips{position:absolute;right:64px;bottom:120px;width:440px;display:flex;flex-direction:column;gap:14px}
.t-objh .chips span{background:#fff;border-radius:18px;padding:16px 20px;font:700 28px Inter;box-shadow:0 8px 20px rgba(20,15,58,.08)}
`;

/* ---------- template ---------- */
const T = {};
T['cover-photo'] = s => ({theme:'light', logo:'c', html:`<div class="t-cover-photo fx-col"><div class="top">${s.kicker ? `<p class="kick">${HL(s.kicker)}</p>` : ''}<div class="blocks c">${A(s.lines).slice(0, 3).map((l, i) => `<span class="${i === (s.hl ?? A(s.lines).length - 1) ? 'pk' : ''}" data-fit="l:1:56">${HL(l)}</span>`).join('')}</div></div>
  <div class="pic torn">${IMG(s.img, '', s.fx, s.cut)}<div class="scrim" style="height:30%"></div><i class="corner" style="left:40px;top:70px;border-right:0;border-bottom:0"></i><i class="corner" style="right:40px;top:70px;border-left:0;border-bottom:0"></i>${s.tag ? `<span class="pill tagp">${HL(s.tag)}</span>` : ''}${SRC(s.src, 1)}</div></div>`});
T['cover-full'] = s => ({theme:'photo', logo:'c', html:`<div class="t-cover-full ${s.pos === 'top' ? 'top' : ''}"><div class="bg">${IMG(s.img, '', s.fx, s.cut)}</div><div class="grad"></div><div class="txt">${s.kicker ? `<div class="k kick">${E(s.kicker)}</div>` : ''}${s.style === 'clean' ? `<div class="clean"><h1 data-fit="h:330">${HL(s.title || A(s.lines).join(' '))}</h1>${s.sub ? `<p>${HL(s.sub)}</p>` : ''}</div>` : `<div class="blocks ${s.center ? 'c' : ''}" data-fit="h:400">${A(s.lines).map((l, i) => `<span class="${i === s.hl ? 'pk' : 'bl'}" data-fit="l:1:56">${HL(l)}</span>`).join('')}</div>`}${s.src ? `<div style="margin-top:18px">${SRC(s.src)}</div>` : ''}</div></div>`});
T['news'] = s => ({theme:'photo', logo:'c', html:`<div class="t-news grain"><div class="bg">${IMG(s.img, '', s.fx, s.cut)}</div><div class="grad"></div><div class="txt">${s.kicker ? `<p class="kick">${HL(s.kicker)}</p>` : ''}<h1 data-fit="h:460">${HL(s.title)}</h1><div class="bar"></div>${s.tag ? `<span class="tag">${HL(s.tag)}</span>` : ''}</div>${s.src ? `<div class="abs" style="left:56px;right:56px;bottom:46px">${SRC(s.src)}</div>` : ''}</div>`});
T['sandwich'] = s => ({theme:s.dark ? 'dark' : 'light', logo:'c', html:`<div class="t-sand fx-col ${s.dark ? 'dark' : ''}"><div class="txt">${s.pre ? `<p class="pre">${HL(s.pre)}</p>` : ''}<h1 data-fit="h:270">${HL(s.title)}</h1>${s.post ? `<p class="post" data-fit="h:160">${HL(s.post)}</p>` : ''}</div><div class="pic torn">${IMG(s.img, '', s.fx, s.cut)}${s.src ? `<div class="scrim" style="height:30%"></div>${SRC(s.src, 1)}` : ''}</div></div>`});
T['two-photo'] = s => ({theme:'light', logo:'c', html:`<div class="t-two fx-col"><div class="txt">${s.pre ? `<p class="pre">${HL(s.pre)}</p>` : ''}<h1 data-fit="h:250">${HL(s.title)}</h1></div><div class="cards">${A(s.cards).slice(0, 2).map(c => `<div class="card">${IMG(c.img, '', c.fx, c.cut)}<div class="cap"><small>${HL(c.cap)}</small><b>${HL(c.big)}</b></div></div>`).join('')}</div>${s.src ? `<div style="margin-top:18px">${SRC(s.src)}</div>` : ''}</div>`});
T['kpi'] = s => { const t = A(s.tiles).slice(0, 3); return {theme:'light', logo:'c', html:`<div class="t-kpi fx-col"><h1 class="ttl" data-fit="l:2:${String(s.title || '').length > 24 ? 48 : 56}">${HL(s.title)}</h1>${s.body ? `<p class="body" data-fit="h:150">${HL(s.body)}</p>` : ''}
  <div class="tiles" style="grid-template-columns:repeat(${t.length || 1},1fr)">${t.map(x => `<div class="tile"><div class="ic">${V(x.img || x.obj, 170, 28)}</div><div class="lb">${HL(x.label)}</div><div class="v" data-fit="l:1:34">${HL(x.value)}</div>${x.delta ? `<span class="d ${/^[-−▼]/.test(x.delta) ? 'n' : ''}">${E(x.delta)}</span>` : ''}</div>`).join('')}</div>
  <div class="pic">${IMG(s.img, '', s.fx)}${s.src ? `<div class="scrim"></div>${SRC(s.src, 1)}` : ''}</div></div>`}; };
T['donut'] = s => { const v = Math.max(0, Math.min(100, parseFloat(String(s.pct).replace(',', '.')) || 0)); return {theme:'light', logo:'c', html:`<div class="t-donut fx-col"><div class="hd"><h1 data-fit="l:2:52">${HL(s.title)}</h1>${s.sub ? `<p class="sub">${HL(s.sub)}</p>` : ''}</div>
  <div class="mid"><div class="ring" style="background:conic-gradient(var(--purple) 0 ${v}%,#C9C2E6 ${v}% 100%)"><div class="ctr">${s.obj && !isU(s.obj) ? O(s.obj, 100) : ''}<b data-fit="l:1:34">${HL(s.center)}</b><span>${HL(s.centerLabel)}</span></div></div>
  <div class="side">${s.callLabel ? `<div class="call">${HL(s.callLabel)}<b data-fit="l:1:30">${HL(s.callValue)}</b></div>` : ''}${s.hero ? `<div class="hero">${V(s.hero, 250, 32, 'border:8px solid #fff;box-shadow:0 20px 40px rgba(20,15,58,.22)')}</div>` : ''}</div></div>${SRC(s.src)}</div>`}; };
T['icon-list'] = s => ({theme:'light', lt:'photo', logo:'r', html:`<div class="t-ilist"><div class="top"><div class="pic">${IMG(s.img, '', s.fx)}</div><div class="pan"><h2 data-fit="h:190">${HL(s.title)}</h2><p data-fit="h:220">${HL(s.body)}</p></div></div>
  <div class="lst"><h3>${HL(s.listTitle)}</h3>${s.listSub ? `<small>${HL(s.listSub)}</small>` : ''}${A(s.items).slice(0, 5).map(x => `<div class="row"><div class="ic">${V(x.img || x.obj, 110, 22)}</div><p>${HL(x.text)}</p></div>`).join('')}<div style="margin-top:auto">${SRC(s.src)}</div></div></div>`});
T['bar-rank'] = s => { const it = A(s.items).slice(0, 10), mx = Math.max(...it.map(x => parseFloat(String(x.value).replace(',', '.')) || 0), 1); return {theme:'light', logo:'c', html:`<div class="t-bar"><div class="txt"><h1 data-fit="h:160">${HL(s.title)}</h1>${s.sub ? `<p class="sub">${HL(s.sub)}</p>` : ''}</div>
  <div class="rows" style="${s.hero ? 'right:300px' : ''}">${it.map((x, i) => `<div class="r ${i === s.hl ? 'on' : ''}"><div class="l">${x.obj ? O(x.obj, 46, 'filter:none') : ''}<span>${E(x.label)}</span></div><div class="tr"><i style="width:${Math.max(18, (parseFloat(String(x.value).replace(',', '.')) || 0) / mx * 100)}%"><b>${E(x.show || x.value)}</b></i></div></div>`).join('')}</div>
  ${s.hero ? `<div class="hero">${V(s.hero, 270, 30, 'border:8px solid #fff;box-shadow:0 20px 40px rgba(20,15,58,.25)')}</div>` : ''}<div class="foot">${SRC(s.src)}</div></div>`}; };
T['table'] = s => ({theme:'light', logo:'c', html:`<div class="t-table fx-col"><div class="hd"><div><h1 data-fit="l:2:48">${HL(s.title)}</h1>${s.sub ? `<p class="sub">${HL(s.sub)}</p>` : ''}</div>${s.hero ? V(s.hero, 200, 26, 'border:8px solid #fff;box-shadow:0 16px 30px rgba(20,15,58,.2);flex:none') : ''}</div>
  <div class="tw"><table><tr>${A(s.cols).map(c => `<th>${E(c)}</th>`).join('')}</tr>${A(s.rows).slice(0, 8).map((r, i) => `<tr class="${i === s.hl ? 'on' : ''}">${A(r).map(c => `<td>${HL(c)}</td>`).join('')}</tr>`).join('')}</table></div>${SRC(s.src)}</div>`});
T['editorial'] = s => ({theme:'light', logo:'r', html:`<div class="t-edit" style="position:absolute;inset:0"><div class="txt"><h1 data-fit="h:370">${HL(s.title)}</h1><p class="by">${E(s.by || 'by Pakarify')}</p></div><div class="pic">${IMG(s.img, '', s.fx)}</div><p class="q" data-fit="h:200">${HL(s.quote)}</p></div>`});
T['matrix'] = s => ({theme:'light', logo:'r', html:`<div class="t-matrix fx-col">${s.quote ? `<div class="bub" data-fit="h:200">${HL(s.quote)}</div>` : ''}${s.label ? `<div class="lbl">${E(s.label)}</div>` : ''}
  <div class="tw"><table><tr><th></th>${A(s.cols).map(c => `<th>${E(c)}</th>`).join('')}</tr>${A(s.rows).slice(0, 5).map(r => `<tr><td class="rh">${V(r.img || r.obj, 90, 14, 'margin:0 auto 8px;display:block')}${E(r.label)}</td>${A(r.cells).map(c => `<td>${HL(c)}</td>`).join('')}</tr>`).join('')}</table></div>${SRC(s.src)}</div>`});
T['big-numbers'] = s => ({theme:'light', logo:'c', html:`<div class="t-bign fx-col"><div>${s.label ? `<span class="pill">${HL(s.label)}</span>` : ''}<div class="blocks c" style="margin-top:22px">${A(s.lines).slice(0, 2).map((l, i, a) => `<span class="${i === a.length - 1 ? 'pk' : ''}" data-fit="l:1:56">${HL(l)}</span>`).join('')}</div></div>
  <div class="card" style="grid-template-columns:repeat(${Math.min(2, A(s.stats).length) || 1},1fr)">${A(s.stats).slice(0, 2).map((x, i) => `<div><div class="big" style="color:${i ? 'var(--pink)' : 'var(--gold)'};font-size:170px">${E(x.v)}</div><p>${HL(x.label)}</p></div>`).join('')}</div>
  ${A(s.chips).length ? `<div class="chips">${A(s.chips).slice(0, 6).map(c => `<span>${E(c)}</span>`).join('')}</div>` : ''}${s.box ? `<div class="box">${s.box.obj ? O(s.box.obj, 110) : `<div class="big">${E(s.box.v)}</div>`}<p>${HL(s.box.text)}</p></div>` : ''}${SRC(s.src)}</div>`});
T['cycle'] = s => { const n = A(s.nodes).slice(0, 5), cx = 540, cy = 780, r = 450; return {theme:'light', logo:'l', html:`<div class="t-cycle" style="position:absolute;inset:0"><div class="ring"></div>${n.map((x, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n.length; return `<div class="node" style="left:${cx + r * Math.cos(a)}px;top:${cy + r * Math.sin(a)}px"><div class="c">${V(x.img || x.obj, 164, 999)}</div><b>${E(x.label)}</b></div>`; }).join('')}<div class="mid"><h2 data-fit="h:150">${HL(s.title)}</h2>${s.sub ? `<p>${HL(s.sub)}</p>` : ''}</div></div>`}; };
T['compare'] = s => { const c = A(s.cols).slice(0, 3); return {theme:'light', logo:'c', html:`<div class="t-cmp fx-col"><div class="txt"><h1 data-fit="l:2:52">${HL(s.title)}</h1>${s.sub ? `<p class="sub">${HL(s.sub)}</p>` : ''}</div><div class="cols" style="grid-template-columns:repeat(${c.length},1fr)">${c.map(x => `<div class="col"><h3>${HL(x.name)}</h3>${A(x.points).slice(0, 3).map(p => `<div class="it">${typeof p === 'object' ? `<small>${E(p.k)}</small><b>${HL(p.v)}</b>` : `<b>${HL(p)}</b>`}</div>`).join('')}${x.img ? `<div class="cimg">${IMG(x.img, '', x.fx)}</div>` : x.obj ? O(x.obj, c.length > 2 ? 140 : 170) : ''}</div>`).join('')}${c.length === 2 && s.vs !== false ? '<div class="vs">VS</div>' : ''}</div>${s.src ? `<div style="margin-top:18px;text-align:center">${SRC(s.src)}</div>` : ''}</div>`}; };
T['ribbon'] = s => ({theme:'light', lt:'photo', logo:'r', html:`<div class="t-rib fx-col"><div class="bgtop">${IMG(s.imgTop || s.img, '', s.fx)}<div class="scrim" style="height:100%;background:linear-gradient(180deg,rgba(20,15,58,.35),rgba(20,15,58,.85))"></div></div><div class="ttl"><span>${HL(s.title)}</span>${s.sub ? `<p>${HL(s.sub)}</p>` : ''}</div><div class="body" data-fit="h:330">${A(s.body).slice(0, 2).map(p => `<p>${String(E(p)).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/_([^_]+)_/g, '<em>$1</em>')}</p>`).join('')}</div><div class="pic">${IMG(s.img, '', s.fx)}${s.src ? `<div class="scrim"></div>${SRC(s.src, 1)}` : ''}</div></div>`});
T['zigzag'] = s => ({theme:'light', logo:'r', html:`<div class="t-zig"><div class="ttl"><h1 data-fit="h:190">${HL(s.title)}</h1></div>${A(s.rows).slice(0, 2).map((r, i) => `<div class="rw ${i ? 'b' : ''}" style="top:${420 + i * 440}px">${i ? `<div class="tx" data-fit="h:400"><div>${String(E(r.text)).replace(/\*([^*]+)\*/g, '<b>$1</b>')}</div></div><div class="pp">${IMG(r.img, '', r.fx)}</div>` : `<div class="pp">${IMG(r.img, '', r.fx)}</div><div class="tx" data-fit="h:400"><div>${String(E(r.text)).replace(/\*([^*]+)\*/g, '<b>$1</b>')}</div></div>`}</div>`).join('')}${s.src ? `<div class="abs" style="left:64px;right:64px;bottom:30px">${SRC(s.src)}</div>` : ''}</div>`});
T['letter'] = s => ({theme:'dark', logo:'c', html:`<div class="t-letter" style="position:absolute;inset:0"><div class="sheet"><div data-fit="h:860">${s.title ? `<h2>${HL(s.title)}</h2>` : ''}${A(s.body).map(p => `<p>${HL(p)}</p>`).join('')}</div>${s.sign ? `<div class="sg">${E(s.sign)}</div>` : ''}</div>${s.img ? `<div class="o1">${V(s.img, 260, 20, 'transform:rotate(-6deg);border:10px solid #fff;box-shadow:0 20px 40px rgba(20,15,58,.3)')}</div>` : s.obj ? `<div class="o1">${O(s.obj, 200)}</div>` : ''}${s.img2 ? `<div class="o2">${V(s.img2, 220, 20, 'transform:rotate(7deg);border:10px solid #fff;box-shadow:0 20px 40px rgba(20,15,58,.3)')}</div>` : s.obj2 ? `<div class="o2">${O(s.obj2, 160)}</div>` : ''}</div>`});
T['playful'] = s => { const f = A(s.objs).slice(0, 5), pos = [[50, 360, 170, -10], [860, 380, 170, 9], [60, 980, 180, 7], [850, 1000, 180, -8], [470, 1150, 140, 0]]; return {theme:'dark', logo:'c', html:`<div class="t-play" style="position:absolute;inset:0"><div class="ground"></div><div class="kick" data-fit="h:140">${HL(s.kicker)}</div><div class="num"><span data-fit="w:980" style="display:inline-block;white-space:nowrap">${E(s.big)}</span></div><div class="sub" data-fit="h:180">${HL(s.sub)}</div>${s.sub2 ? `<div class="sub2">${HL(s.sub2)}</div>` : ''}${f.map((o, i) => `<div class="fl" style="left:${pos[i][0]}px;top:${pos[i][1]}px;transform:rotate(${pos[i][3]}deg)">${V(o, pos[i][2], 24, 'border:8px solid #fff;box-shadow:0 18px 30px rgba(20,15,58,.3)')}</div>`).join('')}</div>`}; };
T['steps'] = s => { const st = A(s.steps).slice(0, 3); return {theme:'dark', logo:'r', html:`<div class="t-steps fx-col"><div>${s.label ? `<span class="pill">${HL(s.label)}</span>` : ''}<div class="blocks" style="margin-top:22px">${A(s.lines).slice(0, 2).map(l => `<span class="gd" data-fit="l:1:56">${HL(l)}</span>`).join('')}</div></div>
  <div class="rows">${st.map((x, i) => `<div class="st"><div class="th">${x.img ? IMG(x.img, '', x.fx) : x.obj ? O(x.obj, 130) : ''}</div><div><h3><i>${i + 1}</i>${HL(x.title)}</h3><p data-fit="h:130">${HL(x.text)}</p></div></div>`).join('')}</div>${s.close ? `<div class="close" data-fit="l:2:26">${HL(s.close)}</div>` : ''}</div>`}; };
T['myth-fact'] = s => ({theme:'light', logo:'c', html:`<div class="t-myth"><div class="ttl">${s.label ? `<span class="pill p">${E(s.label)}</span>` : ''}<div class="blocks c" style="margin-top:20px" data-fit="h:170">${A(s.lines).map((l, i) => `<span class="${i ? 'pk' : ''}" data-fit="l:1:56">${HL(l)}</span>`).join('')}</div></div>
  <div class="m">${s.imgM ? V(s.imgM, 150, 999) : '<i class="ic x">✕</i>'}<small>MITOS</small><p>${HL(s.myth)}</p></div><div class="f">${s.imgF ? V(s.imgF, 150, 999) : '<i class="ic ok">✓</i>'}<small>FAKTA</small><p data-fit="h:300">${HL(s.fact)}</p></div><div class="foot">${SRC(s.src)}</div></div>`});
T['quote'] = s => ({theme:'photo', logo:'r', html:`<div class="t-quote"><div class="bg">${IMG(s.img, '', s.fx || 'bw')}</div><div class="sh"></div><div class="qm">“</div><div class="q" data-fit="h:520">${HL(s.quote)}</div><div class="who">${s.img2 || s.obj ? `<div class="c">${V(s.img2 || s.obj, 120, 999)}</div>` : ''}<div><b>${E(s.who)}</b><span>${E(s.role)}</span></div></div>${SRC(s.src)}</div>`});
T['satellite'] = s => ({theme:'photo', logo:'r', html:`<div class="t-sat"><div class="bg">${IMG(s.img, '', s.fx)}</div><div class="vig"></div><div class="txt">${s.label ? `<span class="pill d">${HL(s.label)}</span>` : ''}<h1 data-fit="l:2:52">${HL(s.title)}</h1></div>${A(s.pins).slice(0, 3).map(p => { const x = Math.max(124, Math.min(956, +p.x || 540)), y = Math.max(450, Math.min(1150, +p.y || 800)); return `<div class="pin ${x > 556 ? 'l' : ''}" style="left:${x}px;top:${y}px"><div class="rt"></div><div class="lb"><b>${E(p.value)}</b>${E(p.label)}</div></div>`; }).join('')}${s.scale ? `<div class="scale"><i></i>${E(s.scale)}</div>` : ''}${s.src ? `<div class="abs" style="left:64px;right:64px;bottom:44px">${SRC(s.src, 1)}</div>` : ''}</div>`});
T['timeline'] = s => ({theme:'light', logo:'r', html:`<div class="t-time fx-col"><div>${s.label ? `<span class="pill">${HL(s.label)}</span>` : ''}<div class="blocks" style="margin-top:20px">${A(s.lines).slice(0, 2).map((l, i) => `<span class="${i ? 'pk' : ''}" data-fit="l:1:56">${HL(l)}</span>`).join('')}</div></div><div class="rows">${A(s.items).slice(0, 4).map(x => `<div class="it"><div class="d"><b>${E(x.big)}</b><span>${E(x.small)}</span></div><div><h3>${HL(x.title)}</h3><p>${HL(x.text)}</p></div></div>`).join('')}</div></div>`});
T['poster'] = s => ({theme:'photo', logo:'c', html:`<div class="t-poster"><div class="bg">${IMG(s.img, '', s.fx)}</div><div class="sh"></div><div class="in"><div style="display:flex;gap:16px;flex-wrap:wrap">${A(s.tags).slice(0, 2).map((t, i) => `<span class="pill ${i ? 'p' : ''}">${HL(t)}</span>`).join('')}</div>
  <h1 data-fit="l:2:56">${HL(s.title)}</h1>${s.sub ? `<p class="psub" data-fit="l:2:30">${HL(s.sub)}</p>` : ''}<div class="nar">${s.foto ? `<div class="av" style="background-image:url('${E(s.foto)}')"></div>` : s.obj ? `<div class="av">${isU(s.obj) ? V(s.obj, 112, 999) : O(s.obj, 80, 'filter:none')}</div>` : ''}<div><small>bersama</small><b data-fit="l:1:28">${E(s.name)}</b><span>${E(s.role)}</span></div></div>
  <div class="lrn"><small>${E(s.learnTitle || 'KAMU AKAN BELAJAR')}</small><ul>${A(s.learn).slice(0, 4).map(l => `<li data-fit="l:1:24">${HL(l)}</li>`).join('')}</ul></div>
  <div class="bot"><div class="price"><small>${E(s.when)}</small><b>${E(s.price)}</b></div><div class="cta">${E(s.cta)}</div></div></div></div>`});
T['trend'] = s => ({theme:'dark', logo:'r', html:`<div class="t-trend" style="position:absolute;inset:0"><div class="bg">${IMG(s.img, '', s.fx)}</div><div class="sh"></div><div class="kick"><span class="live">LAGI RAMAI</span><span class="k" style="color:#CFC8F5">${E(s.platform)}</span></div>${s.img2 ? `<div class="fl">${V(s.img2, 240, 26, 'transform:rotate(6deg);border:8px solid #fff;box-shadow:0 20px 40px rgba(0,0,0,.4)')}</div>` : s.obj ? `<div class="fl">${O(s.obj, 180)}</div>` : ''}
  <h1 data-fit="h:400">${HL(s.title)}</h1><div class="post"><div class="hd"><i>${E((s.platform || 'T')[0])}</i>${E(s.handle || 'Topik yang sedang dibahas')}</div><p data-fit="h:260">${HL(s.gist)}</p>${s.metric ? `<div class="mt">${A(s.metric).map(m => `<span>${E(m)}</span>`).join('')}</div>` : ''}</div>
  <div class="rel" data-fit="h:150">${HL(s.relate)}</div>${SRC(s.src)}</div>`});
T['photo-grid'] = s => { const c = A(s.photos).slice(0, 5); return {theme:'light', logo:'r', html:`<div class="t-grid"><div class="ttl">${s.label ? `<span class="pill">${E(s.label)}</span>` : ''}<h1 style="margin-top:18px" data-fit="h:180">${HL(s.title)}</h1></div><div class="g">${c.map((p, i) => `<div class="c ${(c.length === 3 && i === 0) || (c.length === 5 && i === 0) ? 'w' : ''}">${IMG(p.img, '', p.fx, p.cut)}${p.cap ? `<span>${E(p.cap)}</span>` : ''}</div>`).join('')}</div>${s.src ? `<div class="abs" style="left:64px;right:64px;bottom:24px">${SRC(s.src)}</div>` : ''}</div>`}; };
T['statement'] = s => ({theme:'photo', logo:'r', html:`<div class="t-state ${s.pos === 'top' ? 'top' : ''}"><div class="bg">${IMG(s.img, '', s.fx)}</div><div class="sh"></div><div class="txt"><h1 data-fit="h:330">${HL(s.title)}</h1>${s.sub ? `<p>${HL(s.sub)}</p>` : ''}</div></div>`});
T['object-hero'] = s => ({theme:'light', logo:'l', html:`<div class="t-objh" style="position:absolute;inset:0"><div class="txt"><h1 data-fit="h:380">${HL(s.title)}</h1>${s.sub ? `<p>${HL(s.sub)}</p>` : ''}</div><div class="hero">${isU(s.hero) ? IMG(s.hero, s.cut ? '' : 'object-fit:cover;border-radius:36px', '', s.cut) : O(s.hero || s.obj, 600, 'margin:60px')}</div>${A(s.chips).length ? `<div class="chips">${A(s.chips).slice(0, 4).map(c => `<span>${HL(c)}</span>`).join('')}</div>` : ''}${s.src ? `<div class="abs" style="left:64px;right:64px;bottom:40px">${SRC(s.src)}</div>` : ''}</div>`});

const DOC = `BATAS TEKS (sama dengan linter website; lebih dari ini akan diberi peringatan): title ≤ 32 karakter (kpi ≤ 24); lines maks 3 baris, tiap baris ≤ 16 karakter dan tanpa *; src ≤ 50 karakter; close ≤ 8 kata; teks kartu/langkah ≤ 15 kata; sub/body/post ≤ 22 kata; learn maks 4 butir, tiap butir ≤ 35 karakter; jangan pakai kata "arsip"; satu foto tidak boleh dipakai dua kali; minimal 4 template berbeda, tidak berurutan sama, slide terakhir poster.\nTEMPLATE (isi "t" + field; *kata* = sorotan; img/hero/foto = URL FOTO ASLI (utamakan selalu); obj = emoji 3D, MAKSIMAL 2 emoji per postingan dan hanya bila tidak ada foto yang pas; fx = "bw"|"dim"|"blur"|"warm"; cut:true = hapus latar (sangat jarang); src = sumber)
- cover-photo {kicker, lines[≤3 baris, ±18 huruf/baris], hl(index baris pink), img, tag, src}  → GoodStats: judul berblok + foto tepi sobek
- cover-full {img, lines[] | title+sub+style:"clean", kicker, pos:"top"|"bottom", hl, center}  → foto penuh + judul
- news {img, kicker, title (≤5 kata, kapital otomatis, *kata* emas), tag, src}  → Ternak Uang: headline raksasa di atas foto
- sandwich {pre, title (≤4 kata, kapital), post, img, dark, src}  → kalimat kecil · HEADLINE · kalimat kecil + foto bawah
- two-photo {pre, title (≤3 kata), cards:[{img,cap,big}×2], src}  → dua kartu foto dengan pita angka
- kpi {body (≤30 kata), title, tiles:[{img (foto), label, value, delta}×3], img (foto bawah), src}
- donut {title, sub, pct(0–100), center, centerLabel, callLabel, callValue, hero (foto), src}
- icon-list {img, title, body (≤30 kata), listTitle, listSub, items:[{img (foto kecil), text}≤4], src}
- bar-rank {title, sub, items:[{label,value,show}≤8], hl(index), hero (foto), src}
- table {title, sub, cols[≤4], rows[[...]]≤8, hl, hero (foto), src}
- editorial {title (serif, *kata* ungu, ≤12 kata), by, img, quote (≤35 kata)}  → HumanStats: majalah krem
- matrix {quote, label, cols[≤3], rows:[{img (foto kecil), label, cells[]}]≤4, src}
- big-numbers {label, lines[≤2], stats:[{v,label}×2], chips[≤6], box:{v,text}, src}
- cycle {title (≤10 kata), sub, nodes:[{img (foto bulat), label}×3–4]}  → Telkom: lingkaran siklus
- compare {title, sub, cols:[{name, points:[{k,v}]≤3, img}×2–3], vs, src}
- ribbon {imgTop, title (≤20 huruf), sub, body:["paragraf ≤30 kata, **tebal**, _miring_"]≤2, img, src}  → Kemendikdasmen: pita judul
- zigzag {title (≤8 kata), rows:[{img, text ≤30 kata}×2], src}
- letter {title, body:[paragraf]≤3, sign, img, img2}  → GCC: pernyataan di kertas + 2 foto polaroid
- playful {kicker, big (angka/kata ≤4 karakter), sub, sub2, objs:[URL foto ≤4]}  → GCC: angka 3D + foto melayang
- steps {label, lines[≤2], steps:[{img,title,text ≤18 kata}×3], close}
- myth-fact {label, lines[≤2], myth (≤18 kata), fact (≤28 kata), imgM, imgF, src}
- quote {img, quote (≤28 kata), who (peran/lembaga, BUKAN nama orang kecuali kutipan nyata bersumber), role, img2, src}
- satellite (hanya bila citranya sezaman dengan data) {img (citra satelit), label, title (≤8 kata), pins:[{x,y,value,label}≤3] (px di kanvas 1080×1350, area aman y 450–1150), scale, src}
- timeline {label, lines[≤2], items:[{big,small,title,text ≤14 kata}≤4]}
- poster {img, tags[2], title (*kata* emas), sub (subjudul kelas, emas), name, role, foto (hanya jika ada) atau obj (ikon pengganti foto, bukan inisial), learnTitle, learn[≤4], when, price, cta}
- trend {img, platform, handle, title (≤7 kata), gist (ringkasan diskusi dengan kata-katamu, BUKAN kutipan palsu), metric[], relate, img2, src}
- photo-grid {label, title, photos:[{img,cap}×3–5], src}  → visual heavy
- statement {img, title (*kata* miring), sub, pos}  → Telkom: foto sinematik + kalimat
- object-hero {title, sub, hero (URL foto/PNG objek; cut:true bila latarnya perlu dibuang), chips[≤3], src}  → Telkom: still-life
- html {html:"<section class=\\"s\\">…</section>"}  → FREESTYLE (kelas CSS di atas boleh dipakai)`;

/* ---------- auto-fit teks (dijalankan di iframe sebelum capture) ---------- */
const FIT_JS = `(function(){document.querySelectorAll('[data-fit]').forEach(function(el){var m=el.getAttribute('data-fit').split(':'),lim=+m[1],k=0;var fs=parseFloat(getComputedStyle(el).fontSize)||40;var kids=el.querySelectorAll('*');
if(m[0]==='l'){var mn=+m[2]||30;var cs=getComputedStyle(el);function nl(){var c=getComputedStyle(el),lh=parseFloat(c.lineHeight)||fs*1.15,pd=parseFloat(c.paddingTop)+parseFloat(c.paddingBottom);var h=(el.getClientRects().length>1?el.getClientRects().length*lh:el.getBoundingClientRect().height-pd);return Math.round(h/lh)}
while(nl()>lim&&fs>mn&&k<40){k++;fs*=0.95;el.style.fontSize=fs+'px'}return}
function over(){return m[0]==='h'?el.scrollHeight>lim+2:el.scrollWidth>lim+2}
while(over()&&k<40){k++;fs*=0.94;el.style.fontSize=fs+'px';kids.forEach(function(c){var f=parseFloat(getComputedStyle(c).fontSize);if(f>16)c.style.fontSize=(f*0.94)+'px'})}})})();`;

function render(slide, ctx) {
  const s = slide || {}; const reel = ctx.reel;
  if (s.t === 'html' || (!s.t && s.html)) return {html:s.html || '', theme:s.theme || 'light', raw:true};
  const fn = T[s.t]; if (!fn) return {html:`<div style="padding:200px 64px;font:700 40px Inter">Template "${E(s.t)}" tidak dikenal</div>`, theme:'light'};
  const r = fn(s), lt = r.lt || r.theme; const logo = s.logo === 'none' ? '' : `<img class="logo ${s.logo || r.logo || ''}" src="${ctx.base}assets/logo/${lt === 'light' ? 'logo-black' : 'logo-white'}.png" alt="">`;
  return {html:`<section class="s ${reel ? 'reel' : ''} ${r.theme === 'dark' ? 'dark' : r.theme === 'photo' ? 'photo' : ''}">${logo}${r.html}</section>`, theme:r.theme};
}
window.PKT = {CSS, DOC, FIT_JS, render, loadEmoji, emojiUrl, names:Object.keys(T)};
})();
