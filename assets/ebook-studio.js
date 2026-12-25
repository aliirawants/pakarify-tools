/* ==========================================================================
   Ebook Kelas (#ebook) — pembuat ebook pendamping kelas, gaya "Ebook Pakarify"
   (acuan visual: QGIS Essentials Vol 2). Pola kerjanya mengikuti TOR Otomatis:
   pilih kelas → salin prompt / tempel hasil (atau pakai contoh) → edit langsung di
   preview → Simpan (Sheet "Ops Aset", Jenis = "Ebook Data", Catatan = JSON) → Unduh PDF.
   Ukuran halaman sama dengan ebook lama: 220 × 287 mm.
   ========================================================================== */
(function () {
'use strict';
if (typeof S === 'undefined' || typeof $ === 'undefined') return;

// Dua jenis dokumen: Ebook lengkap (30–40 halaman) dan Modul Dasar pra-kelas (8–12 halaman, langkah teknis persiapan)
let MODE = (typeof store !== 'undefined' && store.get('pkt-ebook-mode', 'ebook')) || 'ebook';
const JENIS_MODE = {ebook:'Ebook Data', modul:'Modul Data'};
const jenisNow = () => JENIS_MODE[MODE] || 'Ebook Data';
const MAXCELL = 48000;
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
const DRAFT = k => (MODE === 'modul' ? 'pkt-modul-' : 'pkt-ebook-') + k;
const clone = o => JSON.parse(JSON.stringify(o));
let EB = null;          // {id, cid, d, fromDraft, contoh}

/* ---------------- gaya ---------------- */
const F = 'assets/fonts/poppins/poppins-latin-';
const CSS = `
${[[400,'normal'],[500,'normal'],[600,'normal'],[700,'normal'],[800,'normal'],[700,'italic'],[800,'italic']].map(([w, s]) => `@font-face{font-family:'PkPoppins';src:url(${F}${w}-${s}.woff2) format('woff2');font-weight:${w};font-style:${s};font-display:block}`).join('\n')}
.ebbar{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:16px 18px;margin-bottom:18px}
.ebbar .ebst{grid-column:1/-1;font-size:12.5px;color:var(--ink3)}
.ebbar .ebst b{color:var(--ink2)}
.ebbar .ebtools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding-top:12px;border-top:1px solid var(--line,#e3e6f0)}.ebbar .ebtools>*{flex:none}
@media (max-width:700px){.ebbar{grid-template-columns:1fr}}
.ebscroll{overflow-x:auto;padding-bottom:24px}
.ebpages{display:flex;flex-direction:column;align-items:center;gap:22px;min-width:220mm}
.ebp{width:220mm;height:287mm;flex:none;position:relative;overflow:hidden;background:#fff;box-shadow:0 10px 30px rgba(11,26,51,.14);font-family:'PkPoppins','Poppins',sans-serif;color:#202125;font-size:10.5pt;line-height:1.6;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.ebp *{box-sizing:border-box}
.ebp p{margin:0}
.ebp [contenteditable]{outline:none;border-radius:3px;transition:background .12s,box-shadow .12s;cursor:text}
.ebp [contenteditable]:hover{box-shadow:0 0 0 1px rgba(218,171,66,.55)}
.ebp [contenteditable]:focus{box-shadow:0 0 0 2px #daab42;background:rgba(218,171,66,.10)}
.ebp [contenteditable]:empty:before{content:attr(data-ph);opacity:.45}
.ebp.eb-over{box-shadow:0 0 0 3px #e5484d,0 10px 30px rgba(11,26,51,.14)}
/* kontrol (tidak ikut tercetak) */
.ebctl,.ebpctl{position:absolute;z-index:5;display:flex;gap:3px;opacity:0;transition:opacity .15s;font-family:var(--f,'Poppins'),sans-serif}
.ebctl{top:-3.2mm;right:0}
.eb-blk:hover>.ebctl,.ebp:hover>.ebpctl,.ebctl:focus-within,.ebpctl:focus-within{opacity:1}
.ebpctl{top:5mm;right:5mm}
.ebctl button,.ebpctl button{height:24px;min-width:24px;border-radius:7px;border:1px solid #D3DDEC;background:#fff;color:#47587A;font-size:12px;font-weight:700;line-height:1;padding:0 7px;cursor:pointer;box-shadow:0 2px 6px rgba(11,26,51,.12)}
.ebctl button:hover,.ebpctl button:hover{color:#10016f;border-color:#daab42}
.ebctl button.del:hover,.ebpctl button.del:hover{color:#c0262d;border-color:#e5484d}
.eb-hint{border:1.5px dashed #c9c5e3;border-radius:2mm;padding:6mm;text-align:center;color:#8a87a8;font-size:10pt}
.eb-brk{border-top:1.5px dashed #daab42;color:#b08a2e;font-size:8pt;text-align:center;padding-top:1mm;letter-spacing:.12em}
/* cover */
.eb-cover{background:#0a0640;color:#fff}
.eb-cover .bg,.eb-cover .bg>*{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover}
.eb-cover .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,4,34,.6) 0%,rgba(6,4,34,0) 26%,rgba(6,4,34,0) 42%,rgba(6,4,34,.82) 72%,rgba(6,4,34,.96) 100%)}
.eb-cover .kick{position:absolute;left:16mm;top:14mm;font-style:italic;font-weight:800;font-size:15pt;letter-spacing:.03em}
.eb-cover .kick:after{content:'';display:block;width:16mm;height:1.2mm;background:#daab42;margin-top:2mm;border-radius:1mm}
.eb-cover .logo{position:absolute;right:15mm;top:12mm;height:15mm}
.eb-cover .tit{position:absolute;left:16mm;right:16mm;bottom:27mm}
.eb-cover .copy{position:absolute;left:50%;bottom:13mm;transform:translateX(-50%);white-space:nowrap}
.eb-cover.merek{background:#050b15}
.eb-cover.penuh .bg>img{object-fit:cover}
body.eb-cap .ebctl,body.eb-cap .ebpctl,body.eb-cap .eb-brk,body.eb-cap .eb-hint{display:none!important}body.eb-cap [contenteditable]{box-shadow:none!important;outline:0!important}body.eb-cap .ebp{box-shadow:none!important}
.tb-st{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tb-st>div{border:1px solid var(--line,#e3e6f0);border-radius:14px;padding:12px 14px;font-size:13px;display:grid;gap:4px;align-content:start}
.tb-st b{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3)}.tb-st strong{font-size:14px}.tb-st .ok{color:#1F9D6B}.tb-st .wr{color:#8A6A00}
.tb-pv{margin-top:12px;border:1px solid var(--line,#e3e6f0);border-radius:14px;overflow:hidden;height:52vh;background:#f6f7fb}.tb-pv iframe{width:100%;height:100%;border:0;display:block}
.tb-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.ebcv-drop{border:2px dashed var(--line2,#cfd3e6);border-radius:14px;padding:14px;display:grid;grid-template-columns:120px 1fr;gap:14px;align-items:center;background:var(--bg3,#f6f7fb);outline:none;cursor:text}
.ebcv-drop:focus,.ebcv-drop.on{border-color:var(--acc,#3b5bfd);background:#eef2ff}
.ebcv-drop .pv{width:120px;aspect-ratio:220/287;border-radius:8px;background:#10016f center/cover no-repeat;box-shadow:0 4px 14px rgba(16,1,111,.18);display:grid;place-items:center;color:#fff;font-size:11px;text-align:center;padding:6px}
.ebcv-drop b{display:block;font-size:14px;margin-bottom:4px}.ebcv-drop p{margin:0;font-size:12.5px;color:var(--ink3)}
.ebcv-mode{display:grid;gap:8px;margin-top:12px}.ebcv-mode label{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line,#e3e6f0);border-radius:12px;padding:10px 12px;cursor:pointer;font-size:13px}
.ebcv-mode label:has(input:checked){border-color:var(--acc,#3b5bfd);background:#f3f5ff}.ebcv-mode small{display:block;color:var(--ink3);font-size:12px;margin-top:2px}
.eb-cover.merek .bg{bottom:auto;height:auto}
.eb-cover.merek .bg>img{position:static;height:auto;object-fit:initial}
.eb-cover.merek .shade{background:linear-gradient(180deg,rgba(5,11,21,0) 0%,rgba(5,11,21,0) 50%,rgba(5,11,21,.75) 61%,#050b15 68.6%,#050b15 100%)}
.eb-cover.merek h1{font-size:34pt}
.eb-cover h1{font-size:38pt;line-height:1.04;font-weight:800;text-transform:uppercase;margin:0 0 4mm;letter-spacing:-.01em}
.eb-cover h1:after{content:'';display:block;width:22mm;height:1.3mm;background:#daab42;margin-top:4.5mm;border-radius:1mm}
.eb-cover .sub{font-size:13.5pt;font-weight:500;line-height:1.4;margin:0 0 6mm;max-width:165mm;color:rgba(255,255,255,.93)}
.eb-cover .by{font-size:10pt;color:#daab42;font-weight:600;margin-bottom:7mm}
.eb-cover .by b{color:#fff;font-weight:700}
.eb-pill{display:inline-block;border:1.4px solid rgba(255,255,255,.85);border-radius:999px;padding:1.5mm 6mm;font-size:8.5pt;font-weight:700;letter-spacing:.18em;color:#fff;text-transform:uppercase}
/* kutipan */
.eb-quote{background:#202125;color:#fff}
.eb-quote .q{position:absolute;left:20mm;right:20mm;top:40mm}
.eb-quote .qm{display:block;font-size:96pt;line-height:.7;height:22mm;color:#daab42;font-weight:800}
.eb-quote .qm.end{text-align:right;height:auto;margin-top:6mm}
.eb-quote .qt{font-size:23pt;line-height:1.4;font-weight:400}
.eb-quote .qt b{font-weight:800;color:#daab42}
.eb-quote .who{position:absolute;left:0;bottom:30mm;background:#10016f;padding:7mm 14mm 7mm 20mm;min-width:100mm;max-width:130mm;border-radius:0 3mm 3mm 0}
.eb-quote .who b{display:block;font-size:14pt;font-weight:700;line-height:1.3}
.eb-quote .who span{display:block;font-size:10pt;color:#daab42;margin-top:1mm}
.eb-quote .qph{position:absolute;right:0;bottom:0;width:80mm;height:118mm;object-fit:cover}
.eb-quote.has-ph .qph{top:42mm;bottom:auto;width:82mm;height:121mm;object-position:50% 20%;box-shadow:0 2mm 8mm rgba(0,0,0,.35)}
.eb-quote.has-ph .q{right:96mm}
.eb-quote.has-ph .qt{font-size:19pt}
.eb-quote.long .qt{font-size:17pt;line-height:1.45}
.eb-quote.has-ph.long .qt{font-size:16pt}
.eb-quote .wm{position:absolute;right:16mm;bottom:16mm;height:11mm;opacity:.9}
/* pendahuluan & halaman navy */
.eb-navy{background:#10016f;color:#fff}
.eb-tag{display:inline-block;background:#daab42;color:#10016f;font-weight:800;font-size:13pt;line-height:1.35;padding:1.6mm 5mm;border-radius:1.6mm;letter-spacing:.04em}
.eb-intro .in{position:absolute;left:20mm;right:20mm;top:30mm}
.eb-intro .tag{text-transform:uppercase}
.eb-intro .par{position:relative;margin-top:7mm}
.eb-intro .par p{font-size:12pt;line-height:1.78;text-align:justify}
.eb-intro .par p b{color:#daab42;font-weight:700}
.eb-intro .close{margin-top:9mm;font-size:12pt;text-transform:none;letter-spacing:0}
.eb-intro .logo,.eb-back .logo{position:absolute;right:16mm;top:13mm;height:11mm}
.eb-copy{position:absolute;left:50%;bottom:15mm;transform:translateX(-50%);white-space:nowrap}
.eb-deco{position:absolute;right:-30mm;bottom:-30mm;width:120mm;height:120mm;border-radius:50%;border:1.2mm solid rgba(218,171,66,.35)}
.eb-deco:after{content:'';position:absolute;inset:12mm;border-radius:50%;border:.6mm solid rgba(255,255,255,.14)}
/* daftar isi */
.eb-toc .in{position:absolute;left:22mm;right:22mm;top:30mm}
.eb-toc .tag2{display:inline-block;background:#10016f;color:#fff;font-weight:800;font-size:13pt;padding:1.6mm 5mm;border-radius:1.6mm;letter-spacing:.04em;text-transform:uppercase}
.eb-toc ol{list-style:none;margin:10mm 0 0;padding:0}
.eb-toc li{display:flex;align-items:baseline;gap:4mm;padding:3.6mm 0;border-bottom:.3mm solid #e6e4f2}
.eb-toc li i{font-style:normal;flex:none;width:27mm;white-space:nowrap;font-weight:800;color:#daab42;font-size:10pt;letter-spacing:.06em}
.eb-toc li span{flex:1;font-weight:600;color:#10016f;font-size:11.5pt;line-height:1.35}
.eb-toc li b{flex:none;font-weight:700;color:#10016f;font-size:11pt}
/* pembatas bagian */
.eb-div .dl{position:absolute;left:50%;top:46mm;transform:translateX(-50%);width:104mm}
.eb-div .dn{position:absolute;left:0;right:0;top:146mm;text-align:center;font-size:44pt;font-weight:800;line-height:1}
.eb-div .dt{position:absolute;left:24mm;right:24mm;top:176mm;text-align:center}
.eb-div .dt .eb-tag{font-size:16.5pt;padding:3mm 7mm;border-radius:2mm}
.eb-div .dr{position:absolute;left:32mm;right:32mm;top:226mm;text-align:center;font-size:11pt;line-height:1.6;color:rgba(255,255,255,.86)}
.eb-div .ln{position:absolute;left:16mm;right:16mm;bottom:16mm;height:.5mm;background:linear-gradient(90deg,#daab42 0 22%,rgba(255,255,255,.2) 22% 100%)}
/* halaman isi */
.eb-con .hd{position:absolute;left:20mm;right:20mm;top:10mm;display:flex;justify-content:space-between;gap:6mm;font-size:7.3pt;color:#8a87a8;letter-spacing:.1em;text-transform:uppercase;border-bottom:.3mm solid #e6e4f2;padding-bottom:2mm;white-space:nowrap;overflow:hidden}
.eb-con .hd span:last-child{overflow:hidden;text-overflow:ellipsis}
.eb-con .bd{position:absolute;left:20mm;right:20mm;top:21mm;bottom:22mm;overflow:hidden}
.eb-con .ft{position:absolute;left:20mm;right:20mm;bottom:9mm;display:flex;justify-content:space-between;align-items:center}
.eb-con .ft img{height:7.5mm}
.eb-con .ft b{font-size:9pt;color:#10016f;font-weight:700}
.eb-blk{position:relative;margin:0 0 4.2mm}
.eb-label{display:inline-block;background:#2d1c97;color:#fff;font-weight:700;font-size:12pt;line-height:1.4;padding:1.4mm 4.5mm;border-radius:1.5mm;margin-top:1.5mm}
.eb-blk.k-label{margin-bottom:3.2mm}
.eb-h{font-size:16pt;font-weight:800;color:#10016f;line-height:1.28;display:block}
.eb-pp{text-align:justify;display:block}
.eb-pp b,.eb-li b,.eb-call b{color:#10016f;font-weight:700}
.eb-ul,.eb-ol{list-style:none;margin:0;padding:0}
.eb-ul li,.eb-ol li{position:relative;padding-left:9mm;margin-bottom:2.2mm}
.eb-ul li:before{content:'';position:absolute;left:1.5mm;top:2.1mm;width:2.4mm;height:2.4mm;background:#daab42;border-radius:.5mm;transform:rotate(45deg)}
.eb-ol{counter-reset:ebn}
.eb-ol li{counter-increment:ebn;padding-left:10mm;min-height:6.5mm}
.eb-ol li:before{content:counter(ebn);position:absolute;left:0;top:.2mm;width:6.5mm;height:6.5mm;background:#10016f;color:#fff;font-weight:700;font-size:9pt;display:grid;place-items:center;border-radius:1mm;line-height:1}
.eb-li{display:block}
.eb-call{background:#f3f1fb;border-left:2mm solid #daab42;padding:3.8mm 5mm 4.2mm;border-radius:0 2mm 2mm 0}
.eb-call .k{display:inline-block;background:#10016f;color:#fff;font-size:8.3pt;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:.9mm 3mm;border-radius:1mm;margin-bottom:2mm}
.eb-call.v-tips .k{background:#2d1c97}
.eb-call.v-warn{background:#fdf1f0;border-left-color:#d9483b}
.eb-call.v-warn .k{background:#b3261e}
.eb-call .x{display:block}
.eb-code{border-radius:2mm;overflow:hidden;background:#202125}
.eb-code .cap{display:flex;gap:2mm;align-items:center;background:#2b2c31;padding:1.6mm 4.5mm;font-size:7.8pt;color:#c8c6d6;letter-spacing:.04em}
.eb-code .cap i{font-style:normal;font-weight:800;color:#daab42;letter-spacing:.12em}
.eb-code .cap span{flex:1}
.eb-code pre{margin:0;padding:3.6mm 4.5mm 4mm;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:8.1pt;line-height:1.55;color:#ecebf5;white-space:pre-wrap;word-break:break-word;tab-size:2}
.eb-code pre .c{color:#8f8ca8;font-style:italic}
.eb-code pre .s{color:#f2c46b}
.eb-fig{margin:0}
.eb-fig .box{margin:0 auto;background:#f1f0f7;border-radius:2mm;overflow:hidden;display:grid;place-items:center;position:relative}
.eb-fig .box img{width:100%;height:100%;object-fit:contain;display:block}
.eb-fig .box .eb-ph{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4mm;color:#8a87a8;font-size:9pt;text-align:center;padding:4mm 10mm;line-height:1.45;position:static;height:auto;transform:none;white-space:normal}
.eb-fig .box .eb-ph svg{width:9mm;height:9mm;opacity:.5}
.eb-fig .box .eb-ph b{display:block;color:#10016f;font-size:10pt;font-weight:700}
.eb-fig .box .eb-ph i{display:block;font-style:normal;max-width:120mm}
.eb-fig .box[data-ebslot]{cursor:copy;outline:none;transition:box-shadow .15s,background .15s}
.eb-fig .box[data-ebslot]:focus,.eb-fig .box[data-ebslot].on{box-shadow:0 0 0 .6mm #3b5bfd inset;background:#eef2ff}
.eb-phb{display:flex;gap:2mm;margin-top:1.4mm;flex-wrap:wrap;justify-content:center}
.eb-phb button{font:700 8.4pt 'PkPoppins','Poppins',sans-serif;border:.3mm solid #c7c3e0;background:#fff;color:#2d1c97;border-radius:1.6mm;padding:1.4mm 3.2mm;cursor:pointer}
.eb-phb button:first-child{background:#10016f;border-color:#10016f;color:#fff}
.eb-fig .box.eb-up:after{content:'Mengunggah…';position:absolute;inset:0;display:grid;place-items:center;background:rgba(255,255,255,.75);color:#10016f;font-weight:700;font-size:10pt}
body.eb-cap .eb-phb{display:none!important}
/* tautan */
.eb-a{color:#2d1c97;font-weight:700}
.eb-u{font-family:'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace;font-size:.84em;color:#2d1c97;background:#efedf9;padding:0 1.2mm;border-radius:1mm;word-break:break-all;white-space:normal}
.eb-con .eb-li .eb-u,.eb-con .eb-pp .eb-u{line-height:1.7}
/* blok visual: alur */
.eb-alurw .eb-vt{display:block;font-weight:800;color:#10016f;font-size:10.5pt;margin-bottom:2.4mm}
.eb-alur{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));row-gap:4mm}
.eb-alur .eb-st{position:relative;background:#f3f1fb;border:.3mm solid #e3e0f3;border-radius:2.2mm;padding:3.4mm 2.6mm 3.6mm;margin-right:6mm;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1.2mm}
.eb-alur .eb-st:last-child{margin-right:0}
.eb-alur .eb-st:not(:last-child):after{content:'';position:absolute;right:-4.6mm;top:50%;border-left:2.8mm solid #daab42;border-top:2.2mm solid transparent;border-bottom:2.2mm solid transparent;transform:translateY(-50%)}
.eb-alur .eb-no{width:7mm;height:7mm;border-radius:50%;background:#10016f;color:#fff;font-weight:700;font-size:9pt;display:grid;place-items:center;flex:none}
.eb-alur .eb-n{display:block;font-weight:700;color:#10016f;font-size:9.4pt;line-height:1.3}
.eb-alur .eb-x{display:block;font-size:8.2pt;color:#55546a;line-height:1.4}
/* blok visual: daftar cek */
.eb-cek{border:.4mm solid #e3e0f3;border-radius:2.2mm;padding:3.6mm 5mm 2.4mm;background:#fff}
.eb-cek .eb-vt{display:block;font-weight:800;color:#10016f;font-size:10.5pt;margin-bottom:2.4mm}
.eb-cek ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;column-gap:7mm}
.eb-cek.one ul{grid-template-columns:1fr}
.eb-cek li{position:relative;padding-left:7.5mm;margin-bottom:2.2mm;font-size:9.8pt;line-height:1.5}
.eb-cek li:before{content:'';position:absolute;left:0;top:1mm;width:4.2mm;height:4.2mm;border:.5mm solid #10016f;border-radius:1mm;background:#fff}
.eb-cek li b{color:#10016f}
/* blok visual: kartu */
.eb-kartu{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4mm}
.eb-kartu .eb-kc{background:#f8f7fc;border:.3mm solid #e6e4f2;border-top:1.4mm solid #10016f;border-radius:2mm;padding:3.4mm 4mm 3.8mm}
.eb-kartu .eb-kc:nth-child(3n+2){border-top-color:#daab42}.eb-kartu .eb-kc:nth-child(3n+3){border-top-color:#2d1c97}
.eb-kartu .eb-ktg{display:block;font-size:7.6pt;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#8a87a8;margin-bottom:.8mm}
.eb-kartu .eb-n{display:block;font-weight:800;color:#10016f;font-size:10.4pt;line-height:1.3;margin-bottom:1.4mm}
.eb-kartu .eb-x{display:block;font-size:9pt;line-height:1.5;color:#3a3950}
.eb-kartu .eb-x b{color:#10016f}
/* blok visual: denah tampilan aplikasi */
.eb-uiw{margin:0}
.eb-ui{border:.4mm solid #d9d6ea;border-radius:2.4mm;overflow:hidden;background:#fff}
.eb-ui .eb-bar{display:flex;align-items:center;gap:1.4mm;background:#efedf7;padding:1.8mm 3mm;border-bottom:.3mm solid #dedbee}
.eb-ui .eb-bar i{width:2.2mm;height:2.2mm;border-radius:50%;background:#c9c5de;display:block;flex:none}
.eb-ui .eb-bar span{margin-left:2mm;font-size:8pt;color:#55546a;font-weight:700}
.eb-ui .eb-rw{display:flex;gap:2mm;padding:2mm 2mm 0}.eb-ui .eb-rw:last-child{padding-bottom:2mm}
.eb-ui .eb-pn{position:relative;flex:var(--w,1) 1 0;min-width:0;min-height:var(--h,17mm);background:#f6f5fb;border:.35mm dashed #c7c3e0;border-radius:1.4mm;display:flex;align-items:center;justify-content:center;padding:2mm 2mm 2mm 7.5mm;font-size:8.6pt;font-weight:700;color:#10016f;text-align:center;line-height:1.3}
.eb-ui .eb-pn>b,.eb-uiw .eb-lg b.eb-no{position:absolute;left:1.6mm;top:1.6mm;width:4.8mm;height:4.8mm;border-radius:50%;background:#daab42;color:#10016f;font-size:7.4pt;font-weight:800;display:grid;place-items:center;line-height:1}
.eb-uiw .eb-lg{list-style:none;margin:2.8mm 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;column-gap:6mm}
.eb-uiw .eb-lg li{position:relative;padding-left:7mm;margin-bottom:1.6mm;font-size:8.8pt;line-height:1.45}
.eb-uiw .eb-lg b.eb-no{left:0;top:.2mm}
.eb-uiw .eb-lg .eb-nm{font-weight:700;color:#10016f;margin-right:1mm}
.eb-uiw figcaption{display:block;font-size:8.5pt;color:#6b6a80;text-align:center;margin-top:2mm;font-style:italic}
.eb-blk.eb-cont{margin-top:0}
body.eb-cap .ebp [contenteditable]:empty:before{content:none}
.eb-blk:not(:hover) .opt:empty:not(:focus){display:none}
body.eb-cap .eb-fig .box .eb-ph i,body.eb-cap .opt:empty{display:none}
/* catatan tim (tidak ikut PDF) */
.ebpm{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}.ebpm button{border:1.5px solid var(--line2,#cfd3e6);background:#fff;border-radius:10px;padding:8px 12px;font-weight:700;font-size:13px;cursor:pointer;color:var(--ink,#1c2333)}
.ebpm button[aria-pressed="true"]{background:var(--blue-d,#1d4ed8);border-color:var(--blue-d,#1d4ed8);color:#fff}
.ebtim{margin:0;padding-left:18px;display:grid;gap:6px;font-size:13px}.ebtim small{color:var(--ink3);display:block}
.ebst [data-ebgbr],.ebst [data-ebtim]{border:0;background:none;color:var(--blue-d,#1d4ed8);font-weight:700;cursor:pointer;padding:0;font:inherit;text-decoration:underline}
.eb-fig figcaption{display:block;font-size:8.5pt;color:#6b6a80;text-align:center;margin-top:2mm;font-style:italic}
.eb-tbl{width:100%;border-collapse:collapse;font-size:9.4pt;line-height:1.45}
.eb-tbl th{background:#10016f;color:#fff;text-align:left;padding:2mm 3mm;font-weight:700}
.eb-tbl td{padding:2mm 3mm;border-bottom:.3mm solid #e6e4f2;vertical-align:top}
.eb-tbl tr:nth-child(odd) td{background:#f8f7fc}
/* daftar pustaka */
.eb-pus .ttl{display:inline-block;background:#10016f;color:#fff;font-weight:700;font-size:14pt;padding:1.6mm 5mm;border-radius:1.5mm;margin-bottom:5mm}
.eb-pus .it{position:relative;padding-left:9mm;margin:0 0 2.2mm;font-size:8.2pt;line-height:1.45;color:#3a3950}
.eb-pus .it .n{position:absolute;left:0;top:0;font-weight:700;color:#10016f}
.eb-pus .it .t{display:block;word-break:break-word}
.eb-pus .it .t b{color:#10016f;font-weight:700}
/* penutup */
.eb-back .in{position:absolute;left:24mm;right:24mm;top:96mm;text-align:center}
.eb-back .bl{width:72mm;margin:0 auto 12mm;display:block}
.eb-back h2{font-size:22pt;line-height:1.25;font-weight:800;margin:0 0 6mm}
.eb-back p{font-size:11.5pt;line-height:1.7;color:rgba(255,255,255,.88)}
.eb-back .cta{margin-top:9mm}
/* modal kecil */
.ebkinds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ebkinds button{text-align:left;border:1.5px solid var(--line2);background:#fff;border-radius:12px;padding:10px 12px;font-weight:700;font-size:13px;color:var(--ink);cursor:pointer}
.ebkinds button small{display:block;font-weight:500;color:var(--ink3);font-size:11.5px;margin-top:2px}
.ebkinds button:hover{border-color:var(--blue-m,#5C93F0);color:var(--blue-d,#1d4ed8)}
.ebchk{display:flex;flex-direction:column;gap:8px;margin-top:6px}
.ebchk label{display:flex;gap:8px;align-items:center;font-weight:600;font-size:13px}
@media print{
  body.print-ebook{background:#fff!important}
  body.print-ebook>:not(main),body.print-ebook main>:not(#v-ebook),body.print-ebook #v-ebook .vhead,body.print-ebook .ebbar{display:none!important}
  body.print-ebook #v-ebook,body.print-ebook #v-ebook .wrap,body.print-ebook .ebscroll{padding:0!important;margin:0!important;max-width:none!important;width:auto!important;overflow:visible!important;background:none!important}
  body.print-ebook #ebPages{gap:0;min-width:0;display:block}
  body.print-ebook .ebp{box-shadow:none!important;break-after:page;page-break-after:always;margin:0}
  body.print-ebook .ebctl,body.print-ebook .ebpctl,body.print-ebook .eb-brk,body.print-ebook .eb-hint{display:none!important}
  body.print-ebook [contenteditable]{box-shadow:none!important}
  body.print-ebook .eb-phb,body.print-ebook .eb-fig .box .eb-ph i,body.print-ebook .opt:empty{display:none}
  body.print-ebook .ebp [contenteditable]:empty:before{content:none}
}`;
if (!document.getElementById('ebCss')) { const st = document.createElement('style'); st.id = 'ebCss'; st.textContent = CSS; document.head.appendChild(st); }

/* ---------------- util ---------------- */
// alamat tampil pendek tanpa https:// dan parameter bahasa, supaya tidak memenuhi baris
const shortUrl = u => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/([?&]|&amp;)hl=[\w-]+/g, '').replace(/\?$/, '').replace(/\/$/, '');
const md = s => esc(s || '')
  .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, t, u) => `<span class="eb-a">${t}</span> <span class="eb-u">${shortUrl(u)}</span>`)
  .replace(/(^|[\s(])(https?:\/\/[^\s<)]*[^\s<).,;:!?])/g, (_, p, u) => `${p}<span class="eb-u">${shortUrl(u)}</span>`)
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const plain = s => String(s || '').replace(/\*\*/g, '');
function hl(src) {   // pewarnaan sederhana: komentar dan string
  const e = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  return String(src || '').split('\n').map(line => {
    let out = '', i = 0, q = null, start = 0;
    for (; i < line.length; i++) {
      const ch = line[i];
      if (q) { if (ch === '\\') { i++; continue; } if (ch === q) { out += `<span class="s">${e(line.slice(start, i + 1))}</span>`; q = null; start = i + 1; } continue; }
      if (ch === "'" || ch === '"' || ch === '`') { out += e(line.slice(start, i)); q = ch; start = i; continue; }
      if ((ch === '/' && line[i + 1] === '/') || (ch === '#' && /^\s*$/.test(line.slice(0, i)))) { out += e(line.slice(start, i)) + `<span class="c">${e(line.slice(i))}</span>`; start = line.length; break; }
    }
    if (start < line.length) out += q ? `<span class="s">${e(line.slice(start))}</span>` : e(line.slice(start));
    return out;
  }).join('\n');
}
const FMT = {md, code:hl};
function getP(path) { return path.split('.').reduce((o, k) => (o == null ? o : o[k]), EB.d); }
function setP(path, v) {
  const ks = path.split('.'); let o = EB.d;
  for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
  const k = ks[ks.length - 1]; if (String(o[k] ?? '') === v) return false; o[k] = v; return true;
}
const ed = (path, val, tag = 'span', cls = '', o = {}) => `<${tag} class="${cls}" contenteditable="plaintext-only" spellcheck="false" data-ep="${path}"${o.fmt ? ` data-fmt="${o.fmt}"` : ''}${o.line ? ' data-line="1"' : ''}${o.li ? ' data-li="1"' : ''}${o.ph ? ` data-ph="${esc(o.ph)}"` : ''}>${o.fmt ? FMT[o.fmt](val) : esc(val ?? '')}</${tag}>`;
const btn = (attrs, label, title, cls = '') => `<button type="button" ${attrs} title="${esc(title)}"${cls ? ` class="${cls}"` : ''}>${label}</button>`;
function driveImg(u) {
  u = String(u || '').trim(); if (!u) return '';
  const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/) || u.match(/docs\.google\.com\/uc\?.*id=([\w-]{20,})/);
  return m ? `https://lh3.googleusercontent.com/d/${m[1]}=w1800` : u;
}
const imgSrc = u => { const s = driveImg(u); return /^(https?:|data:image\/|assets\/)/i.test(s) ? s : ''; };
function slug(s) { return plain(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'ebook'; }

/* ---------------- data ---------------- */
const rows = () => (S.opsAset || []).filter(r => r.jenis === jenisNow());
const rowOfClass = cid => rows().find(r => r.kelas === cid);
const parse = s => { try { const o = JSON.parse(s || ''); return o && typeof o === 'object' ? o : null; } catch (_) { return null; } };
function splitJudul(j) {
  const t = String(j || '').replace(/^Masterclass\s*/i, '').trim();
  const i = t.indexOf(':'); return i > 0 ? [t.slice(0, i).trim(), t.slice(i + 1).trim()] : [t, ''];
}
function contohFor(c) {
  const all = window.EBOOK_CONTOH || {};
  return Object.values(all).find(x => c && (x.kelasId === c.id || (x.cocok && x.cocok.test(c.judul || ''))));
}
function base(c) {
  const [j, s] = splitJudul(c ? c.judul : 'Judul Ebook');
  const tor = c && typeof torOfClass === 'function' ? torOfClass(c) : null;
  const mod = tor && Array.isArray(tor.modul) && tor.modul.length ? tor.modul : null;
  if (MODE === 'modul') {
    const tools = String(c ? c.judul : '').replace(/^Masterclass\s*/i, '').split(/[:\-–]/)[0].trim() || 'tools kelas';
    const kb = [['Kenali ' + tools + ' sebelum kelas', 'Apa yang akan kamu pakai dan kenapa.'], ['Instal dan daftar akun', 'Langkah instal atau daftar akun sampai berhasil masuk.'],
      ['Kenali tampilan utama', 'Bagian layar yang dipakai selama praktik.'], ['Siapkan file latihan', 'Unduh dan buka data latihan kelas.'],
      ['Cek kesiapan sebelum kelas', 'Daftar periksa supaya praktik lancar.'], ['Kalau ada kendala', 'Masalah yang paling sering muncul dan solusinya.']];
    return {judul:j || 'Modul Dasar', subjudul:'Panduan persiapan sebelum kelas: instal, akun, dan file latihan', kicker:'MODUL DASAR PAKARIFY', tahun:String(new Date().getFullYear()),
      narsum:(c && c.pembicara) || '', cover:'', quote:null,
      pendahuluan:{label:'Sebelum kelas dimulai', par:['Modul ini membantumu menyiapkan semua yang dibutuhkan sebelum kelas live, supaya waktu di kelas dipakai untuk praktik, bukan untuk instal.'], penutup:'Sampai jumpa di kelas!'},
      toc:true, bab:kb.map(([jj, rr]) => ({judul:jj, ringkas:rr, blok:[{t:'label', x:'Langkah'}, {t:'ol', items:['Tulis langkah pertama di sini.']}]})),
      pustaka:{judul:'Sumber', items:['Tulis dokumentasi resmi yang dipakai, satu sumber per butir.']},
      penutup:{judul:'Kamu siap ikut kelas!', par:'Kalau masih ada kendala, tanyakan di grup WhatsApp kelas sebelum kelas dimulai.', cta:'Materi lengkap ada di LMS Pakarify'}};
  }
  const bab = mod ? mod.map(m => ({judul:m.judul || 'Judul bagian', ringkas:'', blok:[].concat(...(m.sub || []).map(x => [
      {t:'label', x:x.judul || 'Sub-topik'}, {t:'p', x:x.isi || 'Tulis penjelasan di sini.'}, ...(x.output ? [{t:'call', k:'Output', x:x.output}] : [])]))}))
    : [1, 2, 3].map(n => ({judul:'Judul bagian ' + n, ringkas:'', blok:[{t:'label', x:'Label topik'}, {t:'p', x:'Tulis penjelasan di sini. Pakai **dua bintang** untuk menebalkan kata.'}]}));
  return {
    judul:j || 'Judul Ebook', subjudul:s || (tor && tor.subjudul) || '', kicker:'EBOOK PAKARIFY', tahun:String(new Date().getFullYear()),
    narsum:(c && c.pembicara) || '', cover:'',
    quote:{teks:'Tulis kutipan pembuka di sini, dengan **kata penting** ditebalkan.', nama:'Nama', peran:'Peran', img:''},
    pendahuluan:{label:'Pendahuluan', par:(tor && tor.pendahuluan && tor.pendahuluan.length ? tor.pendahuluan.slice(0, 3) : ['Tulis paragraf pendahuluan di sini.']), penutup:'Selamat belajar dan semoga bermanfaat!'},
    toc:true, bab,
    pustaka:{judul:'Daftar Pustaka', items:['Tulis sumber gambar dan bacaan di sini, satu sumber per butir. Sertakan pembuat, judul, tautan, dan lisensinya.']},
    penutup:{judul:'Terima kasih sudah belajar bersama Pakarify', par:'Teruskan latihanmu dan terapkan di pekerjaanmu.', cta:'Ikuti kelas Pakarify lainnya di pakarify.com'}
  };
}
const KINDS = [
  ['label', 'Label', 'Tag biru, mis. "Apa itu GEE?"'], ['h', 'Judul kecil', 'Subjudul di dalam bagian'],
  ['p', 'Paragraf', 'Teks biasa, **tebal** didukung'], ['ul', 'Daftar poin', 'Butir dengan penanda emas'],
  ['ol', 'Langkah bernomor', 'Nomor dalam kotak navy'], ['call', 'Kotak catatan', 'Rekomendasi / Tips / Perhatian'],
  ['code', 'Kode / script', 'Untuk GEE, Python, SQL'], ['img', 'Gambar', 'Link Drive atau dari perangkat'],
  ['tbl', 'Tabel', 'Baris pertama jadi judul kolom'], ['alur', 'Visual · Alur', 'Tahapan berpanah, mis. Akun → Project → API'],
  ['cek', 'Visual · Daftar cek', 'Kotak centang kesiapan peserta'], ['kartu', 'Visual · Kartu', '2–4 kartu berdampingan untuk perbandingan'],
  ['ui', 'Visual · Denah tampilan', 'Peta tampilan aplikasi bernomor + keterangan'], ['br', 'Pindah halaman', 'Blok sesudahnya mulai di halaman baru']
];
function tpl(t) {
  return clone({label:{t, x:'Label baru'}, h:{t, x:'Judul kecil'}, p:{t, x:'Tulis paragraf di sini.'}, ul:{t, items:['Poin pertama', 'Poin kedua']},
    ol:{t, items:['Langkah pertama', 'Langkah kedua']}, call:{t, k:'Rekomendasi Pakarify', x:'Isi catatan.'}, code:{t, cap:'Script', x:'// tulis kode di sini'},
    img:{t, src:'', cap:'Gambar'}, tbl:{t, rows:[['Kolom 1', 'Kolom 2'], ['', '']]}, br:{t},
    alur:{t, judul:'', items:[{n:'Tahap 1', x:'Keterangan singkat'}, {n:'Tahap 2', x:'Keterangan singkat'}, {n:'Tahap 3', x:'Keterangan singkat'}]},
    cek:{t, judul:'Cek kesiapan', items:['Butir pertama', 'Butir kedua']},
    kartu:{t, items:[{n:'Pilihan A', x:'Penjelasan singkat'}, {n:'Pilihan B', x:'Penjelasan singkat'}]},
    ui:{t, judul:'Nama aplikasi', baris:[[{n:'Panel kiri', x:'Fungsinya', w:1}, {n:'Area kerja', x:'Fungsinya', w:2}], [{n:'Panel bawah', x:'Fungsinya', w:3}]], cap:'Peta tampilan aplikasi'}}[t] || {t:'p', x:''});
}
function cleanBlock(b) {
  const t = String(b && (b.t || b.type) || 'p').toLowerCase(), s = v => String(v ?? '');
  const items = v => (Array.isArray(v) ? v : s(v).split('\n')).map(s).filter(x => x.trim());
  const objs = v => (Array.isArray(v) ? v : s(v).split('\n')).map(q => {
    if (q && typeof q === 'object') return {n:s(q.n ?? q.judul ?? q.nama ?? q.label), x:s(q.x ?? q.ket ?? q.teks ?? q.isi ?? ''), ...(q.tag ? {tag:s(q.tag)} : {})};
    const m = s(q).match(/^(.+?)\s*(?:\||:|—| - )\s*(.+)$/); return m ? {n:m[1], x:m[2]} : {n:s(q), x:''};
  }).filter(q => (q.n + q.x).trim());
  switch (t) {
    case 'label': case 'h': case 'p': return {t, x:s(b.x ?? b.text ?? b.teks)};
    case 'ul': return {t, items:items(b.items ?? b.butir)};
    case 'ol': return {t, items:items(b.items ?? b.butir), ...(+b.mulai > 1 ? {mulai:Math.round(+b.mulai)} : {})};
    case 'alur': return {t, judul:s(b.judul ?? ''), items:objs(b.items ?? b.langkah ?? b.tahap)};
    case 'kartu': return {t, items:objs(b.items ?? b.kartu)};
    case 'cek': return {t, judul:s(b.judul ?? 'Cek kesiapan'), items:items(b.items ?? b.butir)};
    case 'ui': return {t, judul:s(b.judul ?? b.app ?? ''), cap:s(b.cap ?? b.caption ?? ''),
      baris:(Array.isArray(b.baris) ? b.baris : []).map(r => (Array.isArray(r) ? r : [r]).map(q => q && typeof q === 'object' ? {n:s(q.n ?? q.nama ?? q.label), x:s(q.x ?? q.ket ?? q.fungsi ?? ''), w:Math.max(1, Math.min(4, Math.round(+q.w) || 1))} : {n:s(q), x:'', w:1})).filter(r => r.length)};
    case 'call': return {t, k:s(b.k ?? b.kind ?? b.judul ?? 'Catatan Pakarify'), x:s(b.x ?? b.text ?? b.teks)};
    case 'code': return {t, cap:s(b.cap ?? b.caption ?? 'Script'), x:s(b.x ?? b.code ?? b.kode)};
    case 'img': return {t, src:s(b.src ?? b.url), cap:s(b.cap ?? b.caption ?? ''), ...(b.prompt || b.prompt_gambar ? {prompt:s(b.prompt ?? b.prompt_gambar)} : {}), ...(b.w ? {w:+b.w || 100} : {}), ...(b.ar ? {ar:+b.ar} : {})};
    case 'tbl': return {t, rows:(Array.isArray(b.rows) ? b.rows : []).map(r => (Array.isArray(r) ? r : [r]).map(s))};
    case 'br': return {t};
    default: return {t:'p', x:s(b.x ?? b.text ?? '')};
  }
}
function cleanDoc(o, keep) {
  const d = keep ? clone(keep) : base(null), s = v => String(v ?? '');
  ['judul', 'subjudul', 'kicker', 'tahun', 'cover'].forEach(k => { if (o[k] != null && s(o[k]).trim()) d[k] = s(o[k]); });
  if (o.narsum != null) d.narsum = s(o.narsum).trim();
  if (o.coverMerek != null) d.coverMerek = !!o.coverMerek;
  if (o.coverPenuh != null) d.coverPenuh = !!o.coverPenuh;
  if (o.terbit && typeof o.terbit === 'object') d.terbit = o.terbit;   // status draft/terbit ke LMS
  if (o.quote === null) d.quote = null;
  else if (o.quote && typeof o.quote === 'object') d.quote = {teks:s(o.quote.teks), nama:s(o.quote.nama), peran:s(o.quote.peran), img:s(o.quote.img || (d.quote && d.quote.img) || '')};
  if (o.pendahuluan) { const p = o.pendahuluan; d.pendahuluan = {label:s(p.label || 'Pendahuluan'), par:(Array.isArray(p.par) ? p.par : [p.par || p]).map(s).filter(x => x.trim()), penutup:s(p.penutup ?? 'Selamat belajar dan semoga bermanfaat!')}; }
  if (o.toc != null) d.toc = !!o.toc;
  { const T = o.catatan_tim ?? o.tim; if (T != null) d.tim = (Array.isArray(T) ? T : s(T).split('\n')).map(x => s(x).trim()).filter(Boolean); }
  if (Array.isArray(o.bab)) d.bab = o.bab.map(b => ({judul:s(b.judul), ringkas:s(b.ringkas), blok:(Array.isArray(b.blok) ? b.blok : []).map(cleanBlock)}));
  if (o.pustaka === null) d.pustaka = null;
  else if (o.pustaka) { const P = Array.isArray(o.pustaka) ? {items:o.pustaka} : o.pustaka; d.pustaka = {judul:s(P.judul || 'Daftar Pustaka'), items:(Array.isArray(P.items) ? P.items : s(P.items).split('\n')).map(s).filter(x => x.trim())}; }
  if (o.penutup === null) d.penutup = null;
  else if (o.penutup && typeof o.penutup === 'object') d.penutup = {judul:s(o.penutup.judul), par:s(o.penutup.par), cta:s(o.penutup.cta)};
  return d;
}

/* ---------------- aturan rapi (otomatis saat tempel hasil + tombol Rapikan) ---------------- */
// Kalimat untuk tim/narasumber tidak boleh tampil ke peserta: dipindah ke d.tim (tidak ikut PDF).
const TIM_RE = /(perlu (di)?konfirmasi|konfirmasi(kan)? (ke |dengan |kepada )?(narasumber|penyelenggara|tim)|(cek|tanyakan|pastikan|diskusikan) (ulang |dulu )?(ke|dengan|bersama|kepada) (narasumber|penyelenggara|tim pakarify)|menunggu konfirmasi|belum dikonfirmasi|\bTODO\b|\[cek\])/i;
function pisahTim(txt) {
  const keep = [], cat = [];
  String(txt || '').split(/(?<=[.!?])\s+(?=[A-Z\[*"(])/).forEach(x => (TIM_RE.test(x) ? cat : keep).push(x));
  return [keep.join(' ').trim(), cat.join(' ').trim()];
}
function rapikan(d) {
  const log = {tim:0, judul:0, nomor:0, lanjut:0, kosong:0};
  d.tim = Array.isArray(d.tim) ? d.tim : [];
  const catat = (x, b) => { if (x && !d.tim.includes(x)) { d.tim.push((b ? `[${plain(b.judul).slice(0, 40)}] ` : '') + x); log.tim++; } };
  const bersihItem = x => String(x).replace(/^\s*(?:\d{1,2}[.)]|[-•*–])\s+/, m => { log.nomor++; return ''; });
  (d.bab || []).forEach(b => {
    const out = [];
    b.blok.forEach(k => {
      if (k.t === 'p' || k.t === 'call') { const [a, c] = pisahTim(k.x); if (c) { catat(c, b); k.x = a; } if (!k.x.trim()) { log.kosong++; return; } }
      if (k.t === 'ol' || k.t === 'ul' || k.t === 'cek') {
        k.items = k.items.map(bersihItem).map(x => { const [a, c] = pisahTim(x); if (c) catat(c, b); return a; }).filter(x => x.trim());
        if (!k.items.length) { log.kosong++; return; }
      }
      const prev = out[out.length - 1];
      if (k.t === 'ol' && prev && prev.t === 'ol') {
        // dua daftar langkah berurutan: kalimat tebal di butir pertama jadi judul tugas, kalau tidak ada nomornya dilanjutkan
        const m = String(k.items[0]).match(/^\*\*(.+?)\*\*[.:]?\s*([\s\S]*)$/);
        if (m) { out.push({t:'h', x:m[1].replace(/[.:]\s*$/, '')}); if (m[2].trim()) k.items[0] = m[2].trim(); else k.items.shift(); log.judul++; }
        else { k.mulai = (+prev.mulai || 1) + prev.items.length; log.lanjut++; }
      }
      out.push(k);
    });
    b.blok = out;
  });
  const n = log.tim + log.judul + log.nomor + log.lanjut + log.kosong;
  const ringkas = [log.tim && `${log.tim} catatan untuk tim dipindah dari isi`, log.judul && `${log.judul} judul tugas ditambahkan`, log.lanjut && `${log.lanjut} daftar langkah dilanjutkan nomornya`, log.nomor && `${log.nomor} nomor ganda dibersihkan`, log.kosong && `${log.kosong} blok kosong dihapus`].filter(Boolean).join(', ');
  return {n, ringkas};
}
// Prompt gambar untuk ChatGPT (fitur buat gambar), dari keterangan slot + konteks kelas.
function promptGambar(k) {
  const cap = plain(k.cap || '').replace(/^gambar\s*[\d.]+\s*/i, '').trim() || 'ilustrasi pendukung materi';
  const layar = /tangkapan layar|screenshot|tampilan|code editor|halaman|menu|panel|dashboard/i.test(cap);
  return `Buatkan 1 gambar untuk modul kelas online Pakarify.

Kelas: ${plain(EB.d.judul)}
Isi gambar: ${cap}
${k.prompt ? `Detail: ${plain(k.prompt)}\n` : ''}
Gaya:
- ${layar ? 'Mockup layar aplikasi yang disederhanakan, tampak lurus dari depan (bukan foto layar miring), hanya menampilkan bagian yang disebut di atas. Beri penanda nomor bulat dan panah ke bagian penting.' : 'Ilustrasi flat yang bersih dan informatif, mudah dipahami pemula.'}
- Latar putih atau abu sangat muda, warna utama navy #10016F, ungu #2D1C97, aksen emas #DAAB42.
- Teks di dalam gambar sedikit saja, pendek, berbahasa Indonesia, dan ejaannya benar.
- Tanpa logo merek asli, tanpa watermark, tanpa tanda tangan.
- Format landscape 16:9, resolusi tinggi.`;
}
async function pasangGambar(id, file) {
  const [i, j] = String(id).split('.').map(Number), k = EB && EB.d.bab[i] && EB.d.bab[i].blok[j];
  if (!k || !file) return;
  if (!/^image\//.test(file.type)) return toast('Itu bukan gambar', 'err');
  const box = $(`#ebPages [data-ebslot="${id}"]`); if (box) box.classList.add('eb-up');
  let v = '';
  try {
    if (EB.cid && typeof opsUpload === 'function' && typeof LMSX !== 'undefined' && LMSX.pass) {
      const ext = (file.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
      const nama = `${MODE === 'modul' ? 'Modul' : 'Ebook'} ${plain(EB.d.judul).slice(0, 40)} - ${plain(k.cap || 'Gambar').slice(0, 60)}.${ext}`.replace(/[\\/:*?"<>|]/g, ' ');
      const h = await opsUpload(EB.cid, 'Ebook', [new File([file], nama, {type:file.type})], m => toast(m, 'info'));
      v = h[0].url;
    } else v = await shrink(file);
  } catch (err) { if (box) box.classList.remove('eb-up'); return toast('Gambar gagal diunggah: ' + (err.message || err), 'err'); }
  k.src = v; delete k.ar; draft(); renderEbook();
  toast(v.startsWith('data:') ? 'Gambar terpasang, tapi hanya tersimpan di browser ini (hubungkan LMS supaya tersimpan ke Drive).' : 'Gambar terpasang dan tersimpan di Drive. Tekan "Simpan".', v.startsWith('data:') ? 'info' : 'ok');
}
document.addEventListener('paste', e => {
  const a = document.activeElement, box = a && a.closest && a.closest('#ebPages [data-ebslot]'); if (!box || !EB) return;
  const it = [...((e.clipboardData || {}).items || [])].find(x => /^image\//.test(x.type));
  e.preventDefault();
  if (!it) return toast('Clipboard belum berisi gambar. Salin gambarnya dulu (klik kanan → Copy image, atau Win+Shift+S), lalu Ctrl+V di kotak ini.', 'info');
  pasangGambar(box.dataset.ebslot, it.getAsFile());
});
document.addEventListener('dragover', e => { const box = e.target.closest && e.target.closest('#ebPages [data-ebslot]'); if (box) { e.preventDefault(); box.classList.add('on'); } });
document.addEventListener('dragleave', e => { const box = e.target.closest && e.target.closest('#ebPages [data-ebslot]'); if (box) box.classList.remove('on'); });
document.addEventListener('drop', e => { const box = e.target.closest && e.target.closest('#ebPages [data-ebslot]'); if (!box) return; e.preventDefault(); box.classList.remove('on'); const f = [...(e.dataTransfer.files || [])].find(x => /^image\//.test(x.type)); if (f) pasangGambar(box.dataset.ebslot, f); else toast('Tarik file gambar (PNG/JPG).', 'info'); });
function openGambarSemua() {
  const L = []; EB.d.bab.forEach((b, i) => b.blok.forEach((k, j) => { if (k.t === 'img' && !imgSrc(k.src)) L.push({id:`${i}.${j}`, k}); }));
  if (!L.length) return toast('Semua slot gambar sudah terisi.', 'ok');
  openModal(`<div class="mh"><div><h3>Prompt gambar (${L.length} slot kosong)</h3><p>Salin satu prompt → tempel di ChatGPT → salin gambar hasilnya (klik kanan → Copy image) → klik slotnya di halaman lalu Ctrl+V. Untuk tampilan aplikasi asli (mis. Code Editor), tangkapan layar asli lebih akurat: Win+Shift+S lalu Ctrl+V di slot.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="ebtim" style="padding:0;display:grid;gap:8px">${L.map(({id, k}) => `<div style="border:1px solid var(--line,#e3e6f0);border-radius:12px;padding:10px 12px;display:flex;gap:10px;align-items:center"><div style="flex:1;min-width:0;font-size:13px"><b>${esc(plain(k.cap) || 'Gambar')}</b></div><button class="btn sec sm" data-igp2="${id}">Salin prompt</button><button class="btn ghost sm" data-igto="${id}">Ke slot</button></div>`).join('')}</div></div>
    <div class="mf"><button class="btn pri" data-mclose>Selesai</button></div>`);
  $$('[data-igp2]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.igp2.split('.').map(Number); copyTxt(promptGambar(EB.d.bab[i].blok[j])); b.textContent = 'Tersalin ✓'; });
  $$('[data-igto]').forEach(b => b.onclick = () => { closeModal(); const box = $(`#ebPages [data-ebslot="${b.dataset.igto}"]`); if (box) { box.scrollIntoView({block:'center', behavior:'smooth'}); setTimeout(() => box.focus(), 350); } });
}
const imgRefs = d => (d.bab || []).flatMap(b => b.blok.filter(k => k.t === 'img' && k.src).map(k => k.src));
function openTim() {
  const L = (EB && EB.d.tim) || [];
  openModal(`<div class="mh"><div><h3>Catatan untuk tim</h3><p>Hal yang masih perlu dicek bersama narasumber. Tidak tampil di modul dan tidak ikut PDF.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb">${L.length ? `<ol class="ebtim">${L.map(x => `<li>${md(x)}</li>`).join('')}</ol>` : '<p class="muted">Belum ada catatan.</p>'}</div>
    <div class="mf">${L.length ? '<button class="btn ghost" id="ebTimDel" style="margin-right:auto">Kosongkan</button><button class="btn sec" id="ebTimCopy">Salin</button>' : ''}<button class="btn pri" data-mclose>Tutup</button></div>`);
  const c = $('#ebTimCopy'); if (c) c.onclick = () => copyTxt(L.map((x, i) => `${i + 1}. ${plain(x)}`).join('\n'));
  const del = $('#ebTimDel'); if (del) del.onclick = () => { if (!confirm('Kosongkan semua catatan tim?')) return; EB.d.tim = []; draft(); closeModal(); renderEbook(); };
}

/* ---------------- tampilan ---------------- */
const LOGO_W = 'assets/logo/logo-white.png', LOGO_L = 'assets/logo/logo-for-light.png';
function coverArt() {   // ilustrasi bawaan bila belum ada foto cover
  let rings = '';
  for (let i = 0; i < 16; i++) { const r = 18 + i * 9; rings += `<ellipse cx="162" cy="96" rx="${r * 1.15}" ry="${r}" fill="none" stroke="${i % 4 === 0 ? '#daab42' : '#ffffff'}" stroke-opacity="${i % 4 === 0 ? .32 : .07 + (i % 3) * .025}" stroke-width="${i % 4 === 0 ? .7 : .45}"/>`; }
  let dots = ''; for (let y = 12; y < 287; y += 7) for (let x = 8; x < 220; x += 7) if ((x * 7 + y * 3) % 5 === 0) dots += `<circle cx="${x}" cy="${y}" r=".35" fill="#fff" fill-opacity=".18"/>`;
  return `<svg viewBox="0 0 220 287" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="ebg" cx="72%" cy="32%" r="80%"><stop offset="0" stop-color="#2d1c97"/><stop offset=".55" stop-color="#10016f"/><stop offset="1" stop-color="#05032a"/></radialGradient><linearGradient id="ebs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#daab42" stop-opacity=".9"/><stop offset="1" stop-color="#daab42" stop-opacity="0"/></linearGradient></defs><rect width="220" height="287" fill="url(#ebg)"/>${dots}${rings}<path d="M-10 170 C 50 140, 120 210, 230 150" fill="none" stroke="url(#ebs)" stroke-width="1.2"/><path d="M-10 182 C 60 156, 130 222, 230 164" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".6"/><circle cx="162" cy="96" r="5" fill="#daab42"/><circle cx="162" cy="96" r="11" fill="none" stroke="#daab42" stroke-opacity=".6" stroke-width=".6"/></svg>`;
}
function pageCover(d) {
  const src = imgSrc(d.cover);
  const ctl = `<div class="ebpctl">${btn('data-ebpg="cover"', 'Tempel cover', 'Tempel atau ganti cover')}${btn('data-ebpg="set"', 'Pengaturan', 'Pengaturan ebook')}</div>`;
  // cover jadi (dari desainer): gambar penuh satu halaman, tanpa teks tambahan
  if (src && d.coverPenuh) return `<div class="ebp eb-cover penuh"><div class="bg"><img src="${esc(src)}" alt="Cover" crossorigin="anonymous" referrerpolicy="no-referrer"></div>${ctl}</div>`;
  const mk = !!(src && d.coverMerek);
  return `<div class="ebp eb-cover${mk ? ' merek' : ''}"><div class="bg">${src ? `<img src="${esc(src)}" alt="" crossorigin="anonymous" referrerpolicy="no-referrer" onerror="this.replaceWith(document.createRange().createContextualFragment(window.ebCoverArt()))">` : coverArt()}</div><div class="shade"></div>
    ${mk ? '' : `${ed('kicker', d.kicker, 'div', 'kick', {line:1, ph:'EBOOK PAKARIFY'})}<img class="logo" src="${LOGO_W}" alt="Pakarify">`}
    <div class="tit">${ed('judul', d.judul, 'h1', '', {line:1, ph:'Judul ebook'})}${ed('subjudul', d.subjudul, 'p', 'sub', {ph:'Subjudul ebook'})}
    ${d.narsum ? `<div class="by">Bersama ${ed('narsum', d.narsum, 'b', '', {line:1})}</div>` : ''}</div><span class="eb-pill copy">Copyright ${ed('tahun', d.tahun, 'span', '', {line:1})}</span>
    ${ctl}</div>`;
}
function pageQuote(d) {
  const q = d.quote, src = imgSrc(q.img);
  const cls = (src ? ' has-ph' : '') + (plain(q.teks).length > 200 ? ' long' : '');
  return `<div class="ebp eb-quote${cls}">${src ? `<img class="qph" src="${esc(src)}" alt="" referrerpolicy="no-referrer">` : `<img class="wm" src="${LOGO_W}" alt="">`}
    <div class="q"><span class="qm">“</span>${ed('quote.teks', q.teks, 'p', 'qt', {fmt:'md', ph:'Tulis kutipan'})}<span class="qm end">”</span></div>
    <div class="who">${ed('quote.nama', q.nama, 'b', '', {line:1, ph:'Nama'})}${ed('quote.peran', q.peran, 'span', '', {line:1, ph:'Peran'})}</div>
    <div class="ebpctl">${btn('data-ebpg="qimg"', 'Foto', 'Foto di kanan bawah')}${btn('data-ebpg="noquote"', 'Hapus halaman', 'Sembunyikan halaman kutipan', 'del')}</div></div>`;
}
function pageIntro(d) {
  const p = d.pendahuluan;
  const par = (p.par.length ? p.par : ['']).map((x, i) => `<div class="par eb-blk">${ed('pendahuluan.par.' + i, x, 'p', '', {fmt:'md', ph:'Paragraf'})}<div class="ebctl">${btn(`data-ebpar="add" data-i="${i}"`, '+', 'Tambah paragraf di bawahnya')}${p.par.length > 1 ? btn(`data-ebpar="del" data-i="${i}"`, '×', 'Hapus paragraf', 'del') : ''}</div></div>`).join('');
  return `<div class="ebp eb-navy eb-intro"><img class="logo" src="${LOGO_W}" alt=""><span class="eb-deco"></span>
    <div class="in">${ed('pendahuluan.label', p.label, 'span', 'eb-tag tag', {line:1})}${par}${ed('pendahuluan.penutup', p.penutup, 'div', 'eb-tag close', {line:1, ph:'Kalimat penutup'})}</div>
    <span class="eb-pill eb-copy">Copyright ${esc(d.tahun)}</span></div>`;
}
function pageToc(d) {
  return `<div class="ebp eb-toc"><div class="in"><span class="tag2">Daftar Isi</span><ol>${d.bab.map((b, i) => `<li><i>BAGIAN ${ROMAN[i] || i + 1}</i><span>${esc(plain(b.judul))}</span><b data-tocn="${i}"></b></li>`).join('')}${d.pustaka ? `<li><i>LAMPIRAN</i><span>${esc(plain(d.pustaka.judul))}</span><b data-tocn="p"></b></li>` : ''}</ol></div>
    <div class="ebpctl">${btn('data-ebpg="notoc"', 'Hapus halaman', 'Sembunyikan daftar isi', 'del')}</div></div>`;
}
function pageDivider(b, i, n) {
  return `<div class="ebp eb-navy eb-div"><img class="dl" src="${LOGO_W}" alt="Pakarify"><div class="dn">Bagian ${ROMAN[i] || i + 1}</div>
    <div class="dt">${ed(`bab.${i}.judul`, b.judul, 'span', 'eb-tag', {line:1, ph:'Judul bagian'})}</div>${ed(`bab.${i}.ringkas`, b.ringkas, 'p', 'dr', {ph:'Ringkasan singkat bagian ini (opsional)'})}<span class="ln"></span>
    <div class="ebpctl">${btn(`data-ebbab="blk" data-i="${i}"`, '+ Blok', 'Tambah blok di akhir bagian ini')}${btn(`data-ebbab="add" data-i="${i}"`, '+ Bagian', 'Tambah bagian baru sesudah ini')}${i > 0 ? btn(`data-ebbab="up" data-i="${i}"`, '↑', 'Naikkan bagian') : ''}${i < n - 1 ? btn(`data-ebbab="down" data-i="${i}"`, '↓', 'Turunkan bagian') : ''}${n > 1 ? btn(`data-ebbab="del" data-i="${i}"`, '×', 'Hapus bagian', 'del') : ''}</div></div>`;
}
function pageContent(d, b, i) {
  return `<div class="ebp eb-con"><div class="hd"><span>Bagian ${ROMAN[i] || i + 1}</span><span>${esc(plain(b.judul))}</span></div><div class="bd"></div><div class="ft"><img src="${LOGO_L}" alt="Pakarify"><b data-pgn></b></div></div>`;
}
function pagePus(d) {
  return `<div class="ebp eb-con eb-pus"><div class="hd"><span>Lampiran</span><span>${esc(plain(d.pustaka.judul))}</span></div><div class="bd"></div><div class="ft"><img src="${LOGO_L}" alt="Pakarify"><b data-pgn></b></div>
    <div class="ebpctl">${btn('data-ebpg="nopus"', 'Hapus halaman', 'Sembunyikan daftar pustaka', 'del')}</div></div>`;
}
function pusItem(x, n, len) {
  return `<div class="eb-blk it"><span class="n">${n + 1}.</span>${ed('pustaka.items.' + n, x, 'span', 't', {fmt:'md', li:1, ph:'Sumber'})}<div class="ebctl">${btn(`data-ebpus="add" data-i="${n}"`, '+', 'Tambah sumber di bawahnya')}${len > 1 ? btn(`data-ebpus="del" data-i="${n}"`, '×', 'Hapus sumber', 'del') : ''}</div></div>`;
}
function pageBack(d) {
  const p = d.penutup;
  return `<div class="ebp eb-navy eb-back"><span class="eb-deco"></span><div class="in"><img class="bl" src="${LOGO_W}" alt="Pakarify">${ed('penutup.judul', p.judul, 'h2', '', {line:1, ph:'Judul penutup'})}${ed('penutup.par', p.par, 'p', '', {fmt:'md', ph:'Pesan penutup'})}
    <div class="cta">${ed('penutup.cta', p.cta, 'span', 'eb-tag', {line:1, ph:'Ajakan'})}</div></div><span class="eb-pill eb-copy">Copyright ${esc(d.tahun)} · Pakarify</span>
    <div class="ebpctl">${btn('data-ebpg="noback"', 'Hapus halaman', 'Sembunyikan halaman penutup', 'del')}</div></div>`;
}
function blockHTML(k, i, j) {
  const P = `bab.${i}.blok.${j}`, id = `${i}.${j}`;
  let h = '', extra = '';
  switch (k.t) {
    case 'label': h = ed(P + '.x', k.x, 'span', 'eb-label', {line:1, ph:'Label'}); break;
    case 'h': h = ed(P + '.x', k.x, 'h3', 'eb-h', {line:1, ph:'Judul kecil'}); break;
    case 'p': h = ed(P + '.x', k.x, 'p', 'eb-pp', {fmt:'md', ph:'Paragraf'}); break;
    case 'ul': case 'ol': h = `<${k.t} class="eb-${k.t}"${k.t === 'ol' && +k.mulai > 1 ? ` style="counter-reset:ebn ${+k.mulai - 1}"` : ''}>${(k.items.length ? k.items : ['']).map((x, n) => `<li>${ed(`${P}.items.${n}`, x, 'span', 'eb-li', {fmt:'md', li:1, ph:'Butir'})}</li>`).join('')}</${k.t}>`; break;
    case 'call': { const v = /perhatian|peringatan|awas|penting/i.test(k.k) ? 'v-warn' : /tips/i.test(k.k) ? 'v-tips' : ''; h = `<div class="eb-call ${v}">${ed(P + '.k', k.k, 'span', 'k', {line:1, ph:'Jenis catatan'})}${ed(P + '.x', k.x, 'span', 'x', {fmt:'md', ph:'Isi catatan'})}</div>`; break; }
    case 'code': h = `<div class="eb-code"><div class="cap"><i>KODE</i>${ed(P + '.cap', k.cap, 'span', '', {line:1, ph:'Keterangan'})}</div>${ed(P + '.x', k.x, 'pre', '', {fmt:'code', ph:'// kode'})}</div>`; break;
    case 'img': {
      const src = imgSrc(k.src), w = Math.max(30, Math.min(100, +k.w || 100)), ar = src ? (+k.ar || 1.6) : (+k.ar || 2.2);   // slot kosong lebih pendek supaya halaman tidak bolong
      const wmm = Math.min(180 * w / 100, 200 * ar);   // tinggi gambar maks. ±200 mm (infografis hampir satu halaman)
      h = `<figure class="eb-fig"><div class="box"${src ? '' : ` tabindex="0" data-ebslot="${id}"`} style="width:${wmm.toFixed(1)}mm;aspect-ratio:${ar}">${src ? `<img src="${esc(src)}" alt="" referrerpolicy="no-referrer" data-ebimg="${id}">` : `<div class="eb-ph"><svg viewBox="0 0 24 24" fill="none" stroke="#8a87a8" stroke-width="1.6"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/></svg><b>Gambar menyusul</b><i>Klik kotak ini lalu Ctrl+V untuk menempel gambar, atau tarik file ke sini.</i><span class="eb-phb"><button type="button" data-ebact="igp" data-eb="${id}">Salin prompt gambar</button><button type="button" data-ebact="img" data-eb="${id}">Pilih file / link</button></span></div>`}</div>${ed(P + '.cap', k.cap, 'figcaption', '', {line:1, ph:'Keterangan gambar'})}</figure>`;
      extra = btn(`data-ebact="img" data-eb="${id}"`, 'Gambar', 'Pilih gambar') + btn(`data-ebact="igp" data-eb="${id}"`, 'Prompt', 'Salin prompt gambar untuk ChatGPT') + btn(`data-ebact="w" data-eb="${id}"`, w + '%', 'Ubah lebar gambar'); break;
    }
    case 'tbl': {
      const R = k.rows.length ? k.rows : [['']], nc = Math.max(...R.map(r => r.length));
      h = `<table class="eb-tbl">${R.map((r, ri) => `<tr>${Array.from({length:nc}, (_, ci) => { const tag = ri === 0 ? 'th' : 'td'; return `<${tag}>${ed(`${P}.rows.${ri}.${ci}`, r[ci] ?? '', 'span', '', {line:1, ph:'·'})}</${tag}>`; }).join('')}</tr>`).join('')}</table>`;
      extra = btn(`data-ebact="row+" data-eb="${id}"`, '+ baris', 'Tambah baris') + btn(`data-ebact="col+" data-eb="${id}"`, '+ kolom', 'Tambah kolom') + (R.length > 2 ? btn(`data-ebact="row-" data-eb="${id}"`, '− baris', 'Hapus baris terakhir') : '') + (nc > 1 ? btn(`data-ebact="col-" data-eb="${id}"`, '− kolom', 'Hapus kolom terakhir') : ''); break;
    }
    case 'alur': {
      const L = k.items.length ? k.items : [{n:'', x:''}], n = L.length;
      h = `<div class="eb-alurw">${ed(P + '.judul', k.judul, 'span', 'eb-vt opt', {line:1, ph:'Judul alur (opsional)'})}<div class="eb-alur" style="--n:${n <= 5 ? n : 4}">${L.map((it, m) => `<div class="eb-st"><span class="eb-no">${m + 1}</span>${ed(`${P}.items.${m}.n`, it.n, 'span', 'eb-n', {line:1, ph:'Tahap'})}${ed(`${P}.items.${m}.x`, it.x, 'span', 'eb-x opt', {fmt:'md', ph:'Keterangan'})}</div>`).join('')}</div></div>`;
      extra = btn(`data-ebact="it+" data-eb="${id}"`, '+ tahap', 'Tambah tahap') + (n > 2 ? btn(`data-ebact="it-" data-eb="${id}"`, '− tahap', 'Hapus tahap terakhir') : ''); break;
    }
    case 'cek': {
      const L = k.items.length ? k.items : [''], one = L.some(x => plain(x).length > 52);
      h = `<div class="eb-cek${one ? ' one' : ''}">${ed(P + '.judul', k.judul, 'span', 'eb-vt opt', {line:1, ph:'Judul daftar cek'})}<ul>${L.map((x, n) => `<li>${ed(`${P}.items.${n}`, x, 'span', 'eb-li', {fmt:'md', li:1, ph:'Butir'})}</li>`).join('')}</ul></div>`; break;
    }
    case 'kartu': {
      const L = k.items.length ? k.items : [{n:'', x:''}], n = L.length;
      h = `<div class="eb-kartu" style="--n:${n <= 3 ? n : n === 4 ? 2 : 3}">${L.map((it, m) => `<div class="eb-kc">${it.tag ? ed(`${P}.items.${m}.tag`, it.tag, 'span', 'eb-ktg opt', {line:1, ph:'Label'}) : ''}${ed(`${P}.items.${m}.n`, it.n, 'span', 'eb-n', {line:1, ph:'Judul kartu'})}${ed(`${P}.items.${m}.x`, it.x, 'span', 'eb-x', {fmt:'md', ph:'Penjelasan'})}</div>`).join('')}</div>`;
      extra = btn(`data-ebact="it+" data-eb="${id}"`, '+ kartu', 'Tambah kartu') + (n > 1 ? btn(`data-ebact="it-" data-eb="${id}"`, '− kartu', 'Hapus kartu terakhir') : ''); break;
    }
    case 'ui': {
      const Rw = k.baris.length ? k.baris : [[{n:'', x:'', w:1}]]; let no = 0, no2 = 0;
      const rowsH = Rw.map((r, ri) => `<div class="eb-rw">${r.map((q, c) => `<div class="eb-pn" style="--w:${q.w || 1};--h:${r.length === 1 ? (Rw.length === 1 ? '34mm' : '22mm') : '18mm'}"><b>${++no}</b>${ed(`${P}.baris.${ri}.${c}.n`, q.n, 'span', '', {line:1, ph:'Nama panel'})}</div>`).join('')}</div>`).join('');
      const leg = Rw.map((r, ri) => r.map((q, c) => `<li><b class="eb-no">${++no2}</b><span class="eb-nm">${esc(plain(q.n))}</span>${ed(`${P}.baris.${ri}.${c}.x`, q.x, 'span', 'opt', {fmt:'md', ph:'Fungsi panel ini'})}</li>`).join('')).join('');
      h = `<figure class="eb-uiw"><div class="eb-ui"><div class="eb-bar"><i></i><i></i><i></i>${ed(P + '.judul', k.judul, 'span', '', {line:1, ph:'Nama aplikasi / halaman'})}</div>${rowsH}</div><ol class="eb-lg">${leg}</ol>${ed(P + '.cap', k.cap, 'figcaption', 'opt', {line:1, ph:'Keterangan gambar'})}</figure>`;
      extra = btn(`data-ebact="pn+" data-eb="${id}"`, '+ panel', 'Tambah panel di baris terakhir') + btn(`data-ebact="rw+" data-eb="${id}"`, '+ baris', 'Tambah baris panel') + (no > 1 ? btn(`data-ebact="pn-" data-eb="${id}"`, '− panel', 'Hapus panel terakhir') : '') + btn(`data-ebact="pnw" data-eb="${id}"`, 'Lebar', 'Ubah lebar panel terakhir (1–4)'); break;
    }
    case 'br': h = `<div class="eb-brk">PINDAH HALAMAN</div>`; break;
  }
  const n = EB.d.bab[i].blok.length;
  return `<div class="eb-blk k-${k.t}"${k.t === 'label' || k.t === 'h' ? ' data-keep="1"' : ''}>${h}<div class="ebctl">${extra}${j > 0 ? btn(`data-ebact="up" data-eb="${id}"`, '↑', 'Naikkan') : ''}${j < n - 1 ? btn(`data-ebact="down" data-eb="${id}"`, '↓', 'Turunkan') : ''}${btn(`data-ebact="add" data-eb="${id}"`, '+', 'Tambah blok di bawahnya')}${btn(`data-ebact="del" data-eb="${id}"`, '×', 'Hapus blok', 'del')}</div></div>`;
}
window.ebCoverArt = coverArt;

let fontsOk = false;
function renderEbook() {
  const host = $('#ebPages'), view = $('#v-ebook'); if (!host || !view || view.hidden) return;
  const sel = $('#ebCls'), saved = new Set(rows().map(r => r.kelas));
  const general = rows().filter(r => !r.kelas);
  const cur = EB ? (EB.cid ? 'c:' + EB.cid : 'r:' + EB.id) : '';
  sel.innerHTML = '<option value="">Pilih kelas dari Database Kelas…</option>' + ordered().map((c, i) => `<option value="c:${c.id}">${i + 1}. ${esc(String(c.judul || '').replace(/^Masterclass\s*/i, ''))}${saved.has(c.id) ? '  ✓ Ebook' : ''}</option>`).join('')
    + (general.length ? `<optgroup label="Ebook tanpa kelas">${general.map(r => `<option value="r:${r.id}">${esc(r.label || 'Ebook')}</option>`).join('')}</optgroup>` : '')
    + (EB && !EB.cid && !general.some(r => r.id === EB.id) ? `<option value="r:${EB.id}">${esc(plain(EB.d.judul))} (belum disimpan)</option>` : '')
    + '<option value="new">+ Ebook baru tanpa kelas</option>';
  sel.value = cur;
  const mb = $('#ebMode'); if (mb) mb.innerHTML = [['ebook', 'Ebook lengkap · 30–40 hal'], ['modul', 'Modul Dasar · 8–12 hal']].map(([k, l]) => `<button type="button" data-ebmode2="${k}" aria-pressed="${MODE === k}">${l}</button>`).join('');
  const h1 = $('#v-ebook .vhead h1'); if (h1) h1.innerHTML = MODE === 'modul' ? 'Modul Dasar <em>Kelas</em>' : 'Ebook <em>Kelas</em>';
  $$('#v-ebook [data-need]').forEach(b => b.disabled = !EB);
  if (!EB) { host.innerHTML = `<div class="card empty" style="width:220mm;max-width:100%"><h4>Pilih kelas dulu</h4><p>Ebook terhubung ke kelasnya, jadi bisa dibuka dan diedit lagi kapan saja. Kerangka awal diambil dari modul TOR kelas itu kalau sudah ada.</p></div>`; $('#ebSt').innerHTML = ''; return; }
  const d = EB.d, frag = [];
  host.innerHTML = '';
  const add = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); const el = t.content.firstElementChild; host.appendChild(el); return el; };
  add(pageCover(d));
  if (d.quote) add(pageQuote(d));
  if (d.pendahuluan) add(pageIntro(d));
  const toc = d.toc && d.bab.length ? add(pageToc(d)) : null;
  const starts = [], over = [];
  d.bab.forEach((b, i) => {
    starts[i] = host.children.length + 1;
    add(pageDivider(b, i, d.bab.length));
    let body, page;
    const newPage = () => { page = add(pageContent(d, b, i)); body = page.querySelector('.bd'); };
    newPage();
    if (!b.blok.length) { body.innerHTML = `<div class="eb-hint">Bagian ini masih kosong. Arahkan kursor ke halaman pembatas di atas lalu klik "+ Blok".</div>`; return; }
    b.blok.forEach((k, j) => {
      const t = document.createElement('template'); t.innerHTML = blockHTML(k, i, j).trim(); let el = t.content.firstElementChild;
      body.appendChild(el);
      if (k.t === 'br') { if (j < b.blok.length - 1) newPage(); return; }
      const ov = () => body.scrollHeight > body.clientHeight + 1;
      if (ov() && body.children.length > 1) fitImage(body, el);
      // daftar langkah, daftar cek, dan tabel boleh terpotong ke halaman berikutnya (nomor berlanjut) supaya tidak ada blok yang terlempar sendirian
      while (ov() && /^(ol|ul|cek|tbl)$/.test(k.t)) { const rest = splitBlock(el, k, ov); if (!rest) break; newPage(); body.appendChild(rest); el = rest; }
      if (ov() && body.children.length > 1) {
        const mv = [el]; let prev = el.previousElementSibling;
        while (prev && prev.dataset.keep && body.children.length > mv.length + 1) { mv.unshift(prev); prev = prev.previousElementSibling; }
        newPage(); mv.forEach(m => body.appendChild(m));
      }
      if (body.scrollHeight > body.clientHeight + 1) { page.classList.add('eb-over'); over.push(page); }
    });
  });
  let pusStart = 0;
  if (d.pustaka) {
    pusStart = host.children.length + 1;
    let page = add(pagePus(d)), body = page.querySelector('.bd');
    body.innerHTML = `<span class="ttl" contenteditable="plaintext-only" spellcheck="false" data-ep="pustaka.judul" data-line="1">${esc(d.pustaka.judul)}</span>`;
    const L = d.pustaka.items.length ? d.pustaka.items : [''];
    L.forEach((x, n) => {
      const t = document.createElement('template'); t.innerHTML = pusItem(x, n, L.length).trim(); const el = t.content.firstElementChild;
      body.appendChild(el);
      if (body.scrollHeight > body.clientHeight + 1 && body.children.length > 1) { page = add(pagePus(d)); body = page.querySelector('.bd'); body.appendChild(el); }
    });
  }
  if (d.penutup) add(pageBack(d));
  const pages = [...host.children], sparse = [];
  pages.forEach((p, n) => { const b = p.querySelector('[data-pgn]'); if (b) b.textContent = 'Page ' + (n + 1); });
  // halaman yang bawahnya masih banyak kosong
  pages.forEach((p, n) => { const bd = p.querySelector('.bd'); if (!bd || !bd.children.length) return; const r = bd.getBoundingClientRect(); if (!r.height) return; let bot = r.top; [...bd.children].forEach(c => { bot = Math.max(bot, c.getBoundingClientRect().bottom); }); const f = (bot - r.top) / r.height; p.dataset.fill = f.toFixed(2); if (f < .72) sparse.push(n + 1); });
  if (toc) { d.bab.forEach((_, i) => { const b = toc.querySelector(`[data-tocn="${i}"]`); if (b) b.textContent = starts[i]; }); const bp = toc.querySelector('[data-tocn="p"]'); if (bp) bp.textContent = pusStart; }
  // gambar: simpan rasio aslinya supaya tinggi halaman bisa dihitung tepat
  $$('img[data-ebimg]', host).forEach(im => { const fix = () => { const [i, j] = im.dataset.ebimg.split('.').map(Number), k = EB.d.bab[i] && EB.d.bab[i].blok[j]; if (!k || !im.naturalWidth) return; const ar = +(im.naturalWidth / im.naturalHeight).toFixed(3); if (Math.abs((+k.ar || 0) - ar) > .01) { k.ar = ar; draft(); queue(); } }; im.complete ? fix() : im.addEventListener('load', fix, {once:true}); });
  status(pages.length, over.map(p => pages.indexOf(p) + 1), sparse);
}
let qT = 0; function queue() { clearTimeout(qT); qT = setTimeout(() => { const a = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.ep; if (a) return queue(); renderEbook(); }, 120); }
// Pecah blok daftar/tabel: butir yang tidak muat dipindah ke salinan blok (tanpa tombol) untuk halaman berikutnya.
function splitBlock(el, k, ov) {
  const tbl = k.t === 'tbl', list = tbl ? el.querySelector('table') : el.querySelector(k.t === 'cek' ? '.eb-cek ul' : 'ol,ul');
  if (!list) return null;
  const items = tbl ? [...list.querySelectorAll('tr')].slice(1) : [...list.children], min = tbl ? 1 : 2;
  if (items.length < min + 1) return null;
  const moved = [];
  while (ov() && items.length - moved.length > min) { const it = items[items.length - 1 - moved.length]; moved.unshift(it); it.remove(); }
  if (ov() || !moved.length) { moved.forEach(it => (tbl ? list.querySelector('tbody') || list : list).appendChild(it)); return null; }
  const el2 = el.cloneNode(true), c = el2.querySelector('.ebctl'); if (c) c.remove();
  el2.classList.add('eb-cont'); el2.removeAttribute('data-keep');
  const t2 = el2.querySelector('.eb-cek .eb-vt'); if (t2) t2.remove();
  const l2 = tbl ? el2.querySelector('table') : el2.querySelector(k.t === 'cek' ? '.eb-cek ul' : 'ol,ul');
  if (tbl) { const rows = [...l2.querySelectorAll('tr')]; rows.slice(1).forEach(r => r.remove()); const host = rows[0].parentNode; moved.forEach(r => host.appendChild(r)); }
  else { l2.innerHTML = ''; moved.forEach(li => l2.appendChild(li)); }
  if (k.t === 'ol') { const prevStart = (parseInt((list.style.counterReset || '').split(' ')[1], 10) || 0); l2.style.counterReset = 'ebn ' + (prevStart + items.length - moved.length); }
  return el2;
}
// Kalau blok tidak muat, kecilkan gambar (blok itu sendiri atau gambar tepat di atasnya) sampai 60% supaya halaman tidak bolong.
function fitImage(body, el) {
  let fig = el.classList.contains('k-img') ? el : null;
  if (!fig) { let p = el.previousElementSibling; while (p && p.dataset.keep) p = p.previousElementSibling; if (p && p.classList.contains('k-img')) fig = p; }
  const box = fig && fig.querySelector('.box'); if (!box) return;
  const ex = body.scrollHeight - body.clientHeight + 3, h = box.offsetHeight, w = box.offsetWidth;
  const minF = box.querySelector('.eb-ph') ? .4 : .6;   // slot kosong boleh mengecil lebih jauh
  if (!h || h - ex < h * minF) return;
  const old = box.style.width; box.style.width = (w * (h - ex) / h).toFixed(1) + 'px';
  if (body.scrollHeight > body.clientHeight + 1) box.style.width = old;
}
function status(nPages, over, sparse) {
  const st = $('#ebSt'); if (!st || !EB) return;
  const c = EB.cid ? S.classes.find(x => x.id === EB.cid) : null, row = EB.cid ? rowOfClass(EB.cid) : rows().find(r => r.id === EB.id);
  const size = JSON.stringify(EB.d).length;
  const parts = [`<b>${nPages || '…'} halaman</b>`];
  if (EB.contoh) parts.push('Ini isi contoh. Cek dulu bersama narasumber sebelum dibagikan.');
  parts.push(EB.fromDraft ? 'Ada perubahan yang baru tersimpan di browser ini. Tekan "Simpan" supaya tersimpan ke Sheet.' : row ? (isLive() ? 'Sudah tersimpan di Sheet (Ops Aset).' : 'Tersimpan di browser ini (mode contoh, belum terhubung ke Sheet).') : 'Belum disimpan.');
  if (size > MAXCELL * .85) parts.push(`Ukuran data ${size.toLocaleString('id')} karakter, mendekati batas satu sel Sheet (±${MAXCELL.toLocaleString('id')}).`);
  if (sparse && sparse.length) parts.push(`<span style="color:#9a6b00">Halaman ${sparse.join(', ')} masih menyisakan ruang kosong di bawah. Tambah gambar atau penjelasan, atau perbesar gambarnya.</span>`);
  if (over && over.length) parts.push(`<span style="color:#c0262d">Ada blok yang terlalu panjang untuk satu halaman (halaman ${over.join(', ')}). Pecah jadi dua blok.</span>`);
  if (c && !c.torData && !EB.contoh && !row) parts.push('Kelas ini belum punya TOR Data, jadi kerangka masih umum.');
  const bocor = EB.d.bab.reduce((n, b) => n + b.blok.filter(k => TIM_RE.test([k.x, ...(k.items || [])].map(v => typeof v === 'string' ? v : '').join(' '))).length, 0);
  if (bocor) parts.push(`<span style="color:#c0262d">${bocor} blok masih berisi catatan untuk tim (mis. "perlu konfirmasi narasumber"). Klik "Rapikan" supaya dipindah dari isi.</span>`);
  const kosong = EB.d.bab.reduce((n, b) => n + b.blok.filter(k => k.t === 'img' && !imgSrc(k.src)).length, 0);
  if (kosong) parts.push(`<button type="button" data-ebgbr>${kosong} slot gambar kosong · salin prompt gambar</button>`);
  if ((EB.d.tim || []).length) parts.push(`<button type="button" data-ebtim>Catatan tim (${EB.d.tim.length})</button> tidak ikut PDF`);
  st.innerHTML = parts.join(' · ');
}
function draft() { if (!EB) return; store.set(DRAFT(EB.cid || EB.id), {id:EB.id, cid:EB.cid, contoh:!!EB.contoh, d:EB.d}); EB.fromDraft = true; }

/* ---------------- buka / simpan ---------------- */
function openEbook(val) {
  if (!val) { EB = null; return renderEbook(); }
  if (val === 'new') { const id = uid('eb'); EB = {id, cid:'', d:base(null), fromDraft:true}; draft(); return renderEbook(); }
  if (val.startsWith('r:')) {
    const id = val.slice(2), row = rows().find(r => r.id === id), dr = store.get(DRAFT(id), null);
    const d = (dr && dr.d) || parse(row && row.catatan); if (!d) { EB = null; return renderEbook(); }
    EB = {id, cid:'', d:cleanDoc(d, base(null)), fromDraft:!!dr, contoh:!!(dr && dr.contoh)}; return renderEbook();
  }
  const cid = val.slice(2), c = S.classes.find(x => x.id === cid); if (!c) { EB = null; return renderEbook(); }
  const row = rowOfClass(cid), dr = store.get(DRAFT(cid), null), saved = parse(row && row.catatan);
  if (dr && dr.d) EB = {id:(row && row.id) || dr.id || 'eb-' + cid, cid, d:cleanDoc(dr.d, base(c)), fromDraft:true, contoh:!!dr.contoh};
  else if (saved) EB = {id:row.id, cid, d:cleanDoc(saved, base(c)), fromDraft:false};
  else if (MODE === 'modul') EB = {id:'md-' + cid, cid, d:base(c), fromDraft:false};
  else { const cx = contohFor(c); EB = {id:'eb-' + cid, cid, d:cx ? cleanDoc(clone(cx.d), base(c)) : base(c), fromDraft:false, contoh:!!cx}; }
  renderEbook();
}
async function saveEbook() {
  if (!EB) return toast('Pilih kelas dulu', 'err');
  document.activeElement && document.activeElement.blur && document.activeElement.blur();
  const d = clone(EB.d); let local = 0;
  const strip = o => { if (o && typeof o.src === 'string' && o.src.startsWith('data:')) { o.src = ''; local++; } };
  if (d.cover && d.cover.startsWith('data:')) { d.cover = ''; local++; }
  if (d.quote && d.quote.img && d.quote.img.startsWith('data:')) { d.quote.img = ''; local++; }
  d.bab.forEach(b => b.blok.forEach(strip));
  const cat = JSON.stringify(d);
  if (cat.length > MAXCELL) return toast(`Ebook terlalu besar untuk satu sel Sheet (${cat.length.toLocaleString('id')} karakter, batas ±${MAXCELL.toLocaleString('id')}). Unduh JSON sebagai cadangan, atau ringkas beberapa blok.`, 'err');
  const old = rows().find(r => r.id === EB.id);
  const row = {id:EB.id, kelas:EB.cid || '', jenis:jenisNow(), label:plain([d.judul, d.subjudul].filter(Boolean).join(': ')).slice(0, 140), link:(old && old.link) || '', status:(old && old.status) || 'Draft', catatan:cat, paket:'', rekaman:'', dibuat:(old && old.dibuat) || new Date().toISOString()};
  const i = S.opsAset.findIndex(r => r.id === row.id); if (i < 0) S.opsAset.push(row); else S.opsAset[i] = row;
  try {
    await api.save('opsAset', row);
    if (!local) { store.set(DRAFT(EB.cid || EB.id), null); EB.fromDraft = false; }
    EB.contoh = false; renderEbook();
    toast(local ? `Ebook disimpan ke Sheet. ${local} gambar dari perangkat tidak ikut (terlalu besar), pakai link Google Drive supaya ikut tersimpan.` : (isLive() ? 'Ebook disimpan ke Sheet (Ops Aset)' : 'Ebook disimpan (mode contoh, hanya di browser ini)'), local ? 'info' : 'ok');
  } catch (e) { toast('Gagal menyimpan ebook: ' + e.message, 'err'); }
}
function pdfEbook() {
  if (!EB) return toast('Pilih kelas dulu', 'err');
  document.activeElement && document.activeElement.blur && document.activeElement.blur();
  renderEbook();
  const title = document.title; document.title = `Ebook Pakarify ${plain(EB.d.judul)}${EB.d.subjudul ? ' ' + plain(EB.d.subjudul) : ''}`.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
  const pg = document.createElement('style'); pg.id = 'ebPage'; pg.textContent = '@media print{@page{size:220mm 287mm;margin:0}}'; document.head.appendChild(pg);
  document.body.classList.add('print-ebook');
  const done = () => { document.body.classList.remove('print-ebook'); pg.remove(); document.title = title; removeEventListener('afterprint', done); };
  addEventListener('afterprint', done);
  setTimeout(() => print(), 80);
}

/* ---------------- prompt ChatGPT / Claude ---------------- */
// Aturan dan jenis blok yang sama untuk semua prompt, supaya hasil GPT langsung rapi dan punya visual.
const BLOK_SPEC = `JENIS BLOK (pakai persis nilai "t" ini)
Teks:
- {"t":"label","x":"Topik singkat"} → tag pembuka bagian, maks 6 kata
- {"t":"h","x":"Judul tugas"} → judul kecil, wajib sebelum tiap daftar langkah baru
- {"t":"p","x":"Paragraf"}
- {"t":"ol","items":["Langkah","..."]} → langkah bernomor
- {"t":"ul","items":["Butir","..."]}
- {"t":"call","k":"Tips | Perhatian | Catatan Pakarify","x":"Isi singkat"}
- {"t":"tbl","rows":[["Kolom","Kolom"],["isi","isi"]]} → baris pertama = judul kolom
- {"t":"code","cap":"Keterangan","x":"kode"}
- {"t":"img","cap":"Gambar X.Y ...","prompt":"Deskripsi detail isi gambar: elemen apa saja yang tampil, label, dan penanda yang perlu ada"} → slot gambar; tim membuat gambarnya dari "prompt" ini
Visual (langsung tergambar di modul, tanpa desain tambahan):
- {"t":"alur","judul":"opsional","items":[{"n":"Nama tahap","x":"Keterangan maks 8 kata"}]} → diagram alur berpanah, 3–5 tahap
- {"t":"cek","judul":"Cek kesiapan","items":["Butir yang bisa dicentang"]} → daftar centang, 4–8 butir
- {"t":"kartu","items":[{"tag":"opsional","n":"Judul","x":"Penjelasan 12–30 kata"}]} → 2–4 kartu berdampingan untuk membandingkan pilihan atau konsep
- {"t":"ui","judul":"Nama aplikasi/halaman","baris":[[{"n":"Nama panel","x":"Fungsinya, maks 14 kata","w":1},{"n":"Panel lain","x":"...","w":2}],[{"n":"Panel bawah","x":"...","w":3}]],"cap":"Gambar X.Y Denah tampilan ..."} → denah tampilan aplikasi bernomor + keterangan, 1–3 baris, total 3–7 panel, w = lebar relatif 1–4 sesuai posisi asli di layar`;
const ATURAN_RAPI = `ATURAN TATA LETAK (wajib, supaya halaman rapi)
1. Tiap bagian dibuka blok label, lalu paragraf pengantar.
2. Satu blok ol = satu tugas, 3–7 langkah. Tugas berikutnya WAJIB diawali blok h. Jangan pernah ada dua ol berurutan.
3. Satu langkah = satu aksi, maks 30 kata, tanpa nomor atau tanda di depan teks.
4. Tiap bagian wajib punya minimal satu blok visual (alur, cek, kartu, ui, atau tbl). Pakai alur untuk urutan besar, ui untuk mengenalkan tampilan aplikasi, kartu untuk perbandingan, cek untuk daftar kesiapan.
5. call maks 45 kata dan maks 2 per bagian, letakkan tepat sesudah langkah yang dibahas. Jangan menaruh dua call berurutan.
6. img maks 1 per bagian, letakkan sesudah langkah yang dirujuk. Isi "prompt" dengan deskripsi detail gambar (elemen, label, penanda) supaya tim bisa langsung membuatnya.
7. Tautan ditulis [Nama halaman](https://alamat-lengkap). Jangan menempel URL mentah di tengah kalimat. Hanya tautan resmi yang kamu yakin benar.
8. Isi hanya untuk peserta. Hal yang masih perlu dicek narasumber atau tim (dataset, lokasi studi kasus, skema akun, versi, berkas latihan) JANGAN ditulis di isi. Masukkan ke "catatan_tim".
9. Paragraf maks 80 kata. Tanpa emoji. Tebal hanya dengan **dua bintang**, tanpa markdown lain.`;
function dataKelas() {
  const c = EB.cid ? S.classes.find(x => x.id === EB.cid) : null, d = EB.d;
  const tor = c && typeof torOfClass === 'function' ? torOfClass(c) : null;
  const mod = tor && Array.isArray(tor.modul) && tor.modul.length ? tor.modul.map((m, i) => `${i + 1}. ${m.judul}${(m.sub || []).length ? '\n' + m.sub.map(x => `   - ${x.judul}`).join('\n') : ''}`).join('\n') : '';
  return `DATA KELAS
- Judul: ${plain(d.judul)}${d.subjudul && MODE !== 'modul' ? ': ' + plain(d.subjudul) : ''}
${c ? `- Kategori: ${c.kategori || '-'}\n- Narasumber: ${c.pembicara || d.narsum || '-'}\n- Jumlah sesi: ${c.sesi || 1}\n` : ''}${mod ? `- Modul TOR:\n${mod}\n` : ''}`;
}
const FORMAT_JSON = modul => `FORMAT JAWABAN
Balas HANYA dengan satu blok kode berlabel pakarify-ebook berisi JSON valid (tanpa komentar):
\`\`\`pakarify-ebook
{"subjudul":"...",${modul ? '' : '\n "quote":{"teks":"kutipan dengan **kata penting**","nama":"Pepatah","peran":"keterangan singkat"},'}
 "pendahuluan":{"label":"${modul ? 'Sebelum kelas dimulai' : 'Pendahuluan'}","par":["paragraf 1","paragraf 2"],"penutup":"${modul ? 'Sampai jumpa di kelas!' : 'Selamat belajar dan semoga bermanfaat!'}"},
 "bab":[{"judul":"...","ringkas":"1 kalimat","blok":[{"t":"label","x":"..."},{"t":"p","x":"..."},{"t":"alur","items":[{"n":"...","x":"..."}]},{"t":"h","x":"..."},{"t":"ol","items":["..."]},{"t":"call","k":"Tips","x":"..."}]}],
 "pustaka":{"judul":"${modul ? 'Sumber' : 'Daftar Pustaka'}","items":["Pembuat. Judul. Situs, tahun. Tautan."]},
 "penutup":{"judul":"${modul ? 'Kamu siap ikut kelas!' : 'Terima kasih sudah belajar bersama Pakarify'}","par":"...","cta":"${modul ? 'Materi lengkap ada di LMS Pakarify' : 'Ikuti kelas Pakarify lainnya di pakarify.com'}"},
 "catatan_tim":["Hal yang perlu dicek narasumber/tim, satu per butir"]}
\`\`\``;
function promptModul() {
  const d = EB.d;
  return `Kamu menyusun MODUL DASAR PRA-KELAS untuk kelas online Pakarify. Modul ini BUKAN ebook lengkap: isinya hanya langkah teknis persiapan supaya peserta siap praktik saat kelas live (instal tools, daftar akun, kenal tampilan, siapkan file latihan, cek kesiapan, solusi kendala umum). Panjang target 8 sampai 12 halaman. Gunakan web search untuk memastikan link unduhan, versi, syarat sistem (Windows/Mac), dan alur daftar akun masih berlaku.

${dataKelas()}- Kerangka bagian:
${d.bab.map((b, i) => `${i + 1}. ${plain(b.judul)}`).join('\n')}

ISI
- Bahasa Indonesia bersahabat, kalimat pendek, sapa pembaca dengan "kamu".
- 4 sampai 7 bagian, tiap bagian 4 sampai 8 blok. Paragraf pengantar tiap bagian 25–50 kata.
- Bagian yang mengenalkan aplikasi wajib memakai blok ui (denah tampilan) sesuai tampilan asli aplikasinya.
- Bagian terakhir: masalah umum + solusi dalam tbl 2 kolom (Masalah, Solusi), lalu blok cek "Cek kesiapan sebelum kelas".
- Jangan mengarang URL, statistik, atau kutipan.

${ATURAN_RAPI}

${BLOK_SPEC}

${FORMAT_JSON(true)}`;
}
// Prompt "rapikan": isi yang sudah ada dikirim ke GPT untuk disusun ulang mengikuti aturan, gambar yang sudah dipasang ditandai #g1, #g2, …
function promptRapi() {
  const refs = imgRefs(EB.d), d = clone(EB.d);
  d.bab.forEach(b => b.blok.forEach(k => { if (k.t === 'img' && k.src) k.src = '#g' + (refs.indexOf(k.src) + 1); }));
  const isi = {subjudul:d.subjudul, ...(MODE === 'modul' ? {} : {quote:d.quote}), pendahuluan:d.pendahuluan, bab:d.bab, pustaka:d.pustaka, penutup:d.penutup, catatan_tim:d.tim || []};
  return `Kamu merapikan ${MODE === 'modul' ? 'MODUL DASAR PRA-KELAS' : 'EBOOK PENDAMPING KELAS'} Pakarify yang sudah ada. Susun ulang isinya mengikuti aturan tata letak di bawah dan tambahkan blok visual yang sesuai. Pertahankan fakta, langkah, kode, dan tautan yang sudah benar. Jangan menambah fakta baru tanpa mengecek sumber resmi (web search). Blok img yang punya "src" seperti "#g1" adalah gambar yang sudah dipasang: pertahankan src itu persis dan letakkan di dekat langkah yang sama.

${dataKelas()}
${ATURAN_RAPI}

${BLOK_SPEC}

ISI SEKARANG (JSON)
\`\`\`json
${JSON.stringify(isi)}
\`\`\`

${FORMAT_JSON(MODE === 'modul')}`;
}
function promptEbook() {
  if (MODE === 'modul') return promptModul();
  const c = EB.cid ? S.classes.find(x => x.id === EB.cid) : null, d = EB.d;
  const tor = c && typeof torOfClass === 'function' ? torOfClass(c) : null;
  const mod = tor && Array.isArray(tor.modul) && tor.modul.length ? tor.modul.map((m, i) => `${i + 1}. ${m.judul}${(m.sub || []).length ? '\n' + m.sub.map(s => `   - ${s.judul}`).join('\n') : ''}`).join('\n') : '';
  const kerangka = d.bab.map((b, i) => `${i + 1}. ${plain(b.judul)}`).join('\n');
  return `Kamu adalah penulis ebook pendamping kelas online Pakarify, platform upskilling di bawah ekosistem Hcelerate. Ebook ini dibagikan ke peserta sebagai materi belajar mandiri sesudah kelas.

DATA KELAS
- Judul: ${plain(d.judul)}${d.subjudul ? ': ' + plain(d.subjudul) : ''}
${c ? `- Kategori: ${c.kategori || '-'}\n- Narasumber: ${c.pembicara || d.narsum || '-'}\n- Jumlah sesi: ${c.sesi || 1}\n` : ''}${mod ? `- Modul TOR:\n${mod}\n` : ''}- Kerangka bagian yang diinginkan:
${kerangka}

TUGAS
Tulis isi ebook mengikuti kerangka bagian di atas (boleh dirapikan judulnya, jumlah bagian tetap). Gunakan web search bila perlu untuk memastikan istilah, nama dataset, dan langkah tool masih berlaku.

ATURAN ISI
- Bahasa Indonesia yang jelas dan bersahabat, kalimat pendek, sapa pembaca dengan "kamu". Tanpa emoji.
- Tiap bagian 5 sampai 9 blok. Buka dengan blok label (pertanyaan atau topik singkat, maks 6 kata), lalu paragraf 40 sampai 80 kata.
- Pakai **dua bintang** untuk menebalkan istilah penting. Jangan pakai markdown lain.
- Tiap bagian punya minimal satu kotak catatan (call) dengan k salah satu dari: "Rekomendasi Pakarify", "Catatan Pakarify", "Tips", "Perhatian".
- Bila topik memakai kode (mis. Google Earth Engine, Python, SQL), sertakan potongan kode yang benar dan bisa dijalankan, maks 20 baris per blok code, dengan komentar singkat berbahasa Indonesia.
- Langkah praktik pakai blok ol. Perbandingan atau parameter pakai blok tbl (baris pertama = judul kolom).
- Gambar cukup berupa slot: {"t":"img","cap":"Gambar X.Y ..."} dengan keterangan yang menjelaskan tangkapan layar apa yang perlu dipasang.
- Tiap bagian minimal satu blok visual (alur, kartu, cek, ui, atau tbl) sesuai daftar JENIS BLOK di bawah.
- Jangan mengarang kutipan tokoh, statistik, nama orang, atau URL. Untuk kutipan pembuka, pakai pepatah umum (nama: "Pepatah") bila tidak yakin sumbernya.
- Daftar pustaka hanya berisi sumber yang benar-benar ada dan kamu yakin tautannya benar. Kalau ragu, tulis judul dan penerbitnya saja tanpa tautan.
- Angka hasil analisis atau ambang batas ditulis sebagai acuan atau indikatif, sebutkan sumbernya bila ada.

${ATURAN_RAPI}

${BLOK_SPEC}

${FORMAT_JSON(false)}`;
}
async function copyTxt(txt, box) {
  try { await navigator.clipboard.writeText(txt); toast('Prompt disalin. Tempel di ChatGPT atau Claude.'); }
  catch (_) { if (box) { const r = document.createRange(); r.selectNodeContents(box); getSelection().removeAllRanges(); getSelection().addRange(r); } toast('Teks sudah dipilih. Tekan Ctrl/Cmd + C.', 'info'); }
}
function openPrompt() {
  if (!EB) return toast('Pilih kelas dulu', 'err');
  const ada = EB.d.bab.some(b => b.blok.length > 2), nama = MODE === 'modul' ? 'modul' : 'ebook';
  openModal(`<div class="mh"><div><h3>Prompt isi ${nama}</h3><p>Salin, tempel di ChatGPT (web search aktif) atau Claude, lalu tempel jawabannya lewat "Tempel hasil". Aturan tata letak dan blok visual sudah ada di dalam prompt.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb">${ada ? `<div class="ebpm"><button type="button" data-pm="rapi">Rapikan isi sekarang</button><button type="button" data-pm="baru">Tulis baru dari kerangka</button></div>` : ''}<p class="muted" id="ebPInfo" style="font-size:12.5px;margin:0 0 8px"></p><div class="promptbox" id="ebPBox"></div></div>
    <div class="mf"><button class="btn sec" data-mclose>Tutup</button><button class="btn sec" id="ebPToPaste">Sudah, tempel hasil</button><button class="btn pri" id="ebPCopy">Salin prompt</button></div>`);
  let t = '';
  const set = m => {
    t = m === 'rapi' ? promptRapi() : promptEbook(); $('#ebPBox').textContent = t;
    $('#ebPInfo').textContent = m === 'rapi' ? `Isi ${nama} sekarang ikut dikirim. GPT menyusun ulang mengikuti aturan rapi dan menambah visual (alur, kartu, daftar cek, denah tampilan). Gambar yang sudah dipasang tetap.` : `GPT menulis isi baru dari kerangka bagian di preview, lengkap dengan visual.`;
    $$('[data-pm]').forEach(x => x.setAttribute('aria-pressed', x.dataset.pm === m));
  };
  $$('[data-pm]').forEach(x => x.onclick = () => set(x.dataset.pm));
  set(ada ? 'rapi' : 'baru');
  $('#ebPCopy').onclick = () => copyTxt(t, $('#ebPBox'));
  $('#ebPToPaste').onclick = () => { closeModal(); setTimeout(openPaste, 10); };
}
function parseEb(txt) {
  const f = txt.match(/```(?:pakarify-ebook|json)?\s*([\s\S]*?)```/i), body = f ? f[1] : txt;
  const a = body.indexOf('{'), b = body.lastIndexOf('}'); if (a < 0 || b < a) return null;
  try { return JSON.parse(body.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1')); } catch (_) { return null; }
}
function openPaste() {
  if (!EB) return toast('Pilih kelas dulu', 'err');
  openModal(`<div class="mh"><div><h3>Tempel hasil · Ebook</h3><p>Tempel seluruh jawaban (blok pakarify-ebook). Kutipan, pendahuluan, isi bagian, daftar pustaka, dan penutup akan diganti; judul, cover, dan narasumber tetap.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="fld"><label for="ebIn">Jawaban ChatGPT / Claude</label><textarea id="ebIn" style="min-height:220px" placeholder="Tempel di sini…"></textarea></div><div class="parse wait" id="ebOut">Menunggu teks…</div></div>
    <div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="ebGo" disabled>Masukkan ke ebook</button></div>`);
  let o = null;
  $('#ebIn').addEventListener('input', e => {
    o = parseEb(e.target.value); const out = $('#ebOut');
    if (!o || !Array.isArray(o.bab)) { o = null; out.className = 'parse bad'; out.textContent = 'Format belum terbaca. Salin seluruh blok kode, termasuk tanda { dan }.'; $('#ebGo').disabled = true; return; }
    const nb = o.bab.reduce((s, b) => s + ((b && b.blok) || []).length, 0);
    out.className = 'parse ok'; out.textContent = `Terbaca: ${o.bab.length} bagian · ${nb} blok${o.pendahuluan ? ' · pendahuluan' : ''}${o.quote ? ' · kutipan' : ''}.`; $('#ebGo').disabled = false;
  });
  $('#ebGo').onclick = () => {
    const keep = {judul:EB.d.judul, kicker:EB.d.kicker, tahun:EB.d.tahun, narsum:EB.d.narsum, cover:EB.d.cover, coverMerek:EB.d.coverMerek, coverPenuh:EB.d.coverPenuh, qimg:EB.d.quote && EB.d.quote.img};
    const refs = imgRefs(EB.d);
    (o.bab || []).forEach(b => ((b && b.blok) || []).forEach(k => { const m = k && typeof k.src === 'string' && k.src.match(/^#g(\d+)$/); if (m) k.src = refs[+m[1] - 1] || ''; }));
    const next = cleanDoc({...o, judul:undefined, kicker:undefined, tahun:undefined, narsum:undefined, cover:undefined, tim:undefined, catatan_tim:o.catatan_tim || []}, EB.d);
    Object.assign(next, {judul:keep.judul, kicker:keep.kicker, tahun:keep.tahun, narsum:keep.narsum, cover:keep.cover, coverMerek:keep.coverMerek, coverPenuh:keep.coverPenuh}); if (next.quote && keep.qimg && !next.quote.img) next.quote.img = keep.qimg;
    const r = rapikan(next);
    EB.d = next; EB.contoh = false; closeModal(); draft(); renderEbook(); toast(`Isi masuk dan dirapikan${r.n ? ` (${r.ringkas})` : ''}.${(next.tim || []).length ? ` Ada ${next.tim.length} catatan untuk tim.` : ''} Cek dan edit langsung di preview.`);
  };
}

/* ---------------- modal gambar / pengaturan / contoh / JSON ---------------- */
function shrink(file) {
  return new Promise((ok, no) => {
    const r = new FileReader(); r.onerror = no;
    r.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => { const s = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL('image/jpeg', .84)); }; im.src = r.result; };
    r.readAsDataURL(file);
  });
}
function openImage(cur, onSet, title) {
  openModal(`<div class="mh"><div><h3>${esc(title || 'Gambar')}</h3><p>Tempel link gambar. Link Google Drive bisa langsung dipakai, asal aksesnya "Siapa saja yang memiliki link". Gambar dari perangkat hanya tersimpan di browser ini, tidak ikut ke Sheet.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="fld"><label for="ebImgU">Link gambar</label><input id="ebImgU" placeholder="https://drive.google.com/file/d/…" value="${esc(String(cur || '').startsWith('data:') ? '' : cur || '')}"></div>
    <div class="fld" style="margin-top:10px"><label for="ebImgF">Atau pilih dari perangkat</label><input id="ebImgF" type="file" accept="image/*"></div></div>
    <div class="mf">${cur ? '<button class="btn ghost" id="ebImgDel">Hapus gambar</button>' : ''}${typeof pilihFoto === 'function' ? '<button class="btn ghost" id="ebImgNs" style="margin-right:auto">Pilih foto narasumber</button>' : ''}<button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="ebImgGo">Pakai</button></div>`);
  const ns = $('#ebImgNs'); if (ns) ns.onclick = () => { closeModal(); pilihFoto((EB && EB.d && EB.d.narsum) || (EB && EB.d && EB.d.quote && EB.d.quote.nama) || '', url => onSet(url)); };
  $('#ebImgGo').onclick = async () => {
    const f = $('#ebImgF').files[0]; let v = $('#ebImgU').value.trim();
    if (f) { try { v = await shrink(f); } catch (_) { return toast('Gambar tidak bisa dibaca', 'err'); } }
    if (v && !imgSrc(v)) return toast('Link harus diawali https://', 'err');
    closeModal(); onSet(v);
  };
  const del = $('#ebImgDel'); if (del) del.onclick = () => { closeModal(); onSet(''); };
}
/* ----- Tempel cover: gambar dari clipboard (Ctrl+V), file, atau link → Drive Pakarify → cover ebook (+ cover di LMS) ----- */
function ebookLmsRow() {   // ebook LMS yang tersambung ke kelas ini (Operasional → E-book)
  if (typeof asetRow !== 'function' || !EB || !EB.cid) return null;
  const r = asetRow(EB.cid, 'ebook'), m = r && String(r.link || '').match(/#\/ebook\/([^/?#]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}
function openCover() {
  const d = EB.d, cur = String(d.cover || ''), lmsId = MODE === 'ebook' ? ebookLmsRow() : null, terhubung = typeof LMSX !== 'undefined' && !!LMSX.pass;
  const mode = d.coverPenuh ? 'penuh' : d.coverMerek ? 'merek' : 'foto';
  let file = null;
  openModal(`<div class="mh"><div><h3>Tempel cover ebook</h3><p>Salin gambar cover (dari Canva, Figma, atau screenshot), klik kotak di bawah, lalu tekan <b>Ctrl+V</b>. Bisa juga pilih file atau tempel link.${terhubung ? ' Gambar otomatis disimpan ke Drive Pakarify supaya ikut tersimpan.' : ' <b>Hubungkan LMS dulu</b> (Operasional → LMS) supaya gambar dari perangkat ikut tersimpan ke Drive; tanpa itu hanya tersimpan di browser ini.'}</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="ebcv-drop" id="ebCvDrop" tabindex="0"><div class="pv" id="ebCvPv" style="${imgSrc(cur) ? `background-image:url('${esc(imgSrc(cur))}')` : ''}">${imgSrc(cur) ? '' : 'Belum ada cover'}</div><div><b>Klik di sini lalu Ctrl+V</b><p>Atau seret file gambar ke kotak ini. Rasio ideal 220 × 287 (sedikit lebih tinggi dari A4 tegak). JPG/PNG.</p>
      <label class="btn sec sm" style="cursor:pointer;margin-top:10px">Pilih file<input type="file" id="ebCvF" accept="image/*" hidden></label></div></div>
    <div class="fld" style="margin-top:12px"><label for="ebCvU">Atau link gambar</label><input id="ebCvU" placeholder="https://drive.google.com/file/d/… (akses: siapa saja yang punya link)" value="${esc(cur.startsWith('data:') ? '' : cur)}"></div>
    <div class="ebcv-mode" role="radiogroup">
      <label><input type="radio" name="ebCvM" value="penuh" ${mode === 'penuh' ? 'checked' : ''}><span><b>Cover jadi</b><small>Gambar sudah berisi judul, logo, dan semuanya. Tampil penuh satu halaman, tanpa teks tambahan.</small></span></label>
      <label><input type="radio" name="ebCvM" value="merek" ${mode === 'merek' ? 'checked' : ''}><span><b>Gambar berlogo di atas</b><small>Gambar sudah memuat label & logo Pakarify. Judul dan subjudul ebook ditulis di bawahnya.</small></span></label>
      <label><input type="radio" name="ebCvM" value="foto" ${mode === 'foto' ? 'checked' : ''}><span><b>Foto latar</b><small>Foto biasa sebagai latar. Label, logo, judul, dan nama narasumber ditambahkan otomatis.</small></span></label>
    </div>
    ${lmsId ? `<div class="ebchk" style="margin-top:12px"><label><input type="checkbox" id="ebCvLms" checked> Pasang juga sebagai cover ebook ini di LMS peserta (halaman Ebook)</label></div>` : ''}
    <p class="muted" id="ebCvO" style="font-size:12.5px;margin-top:8px"></p></div>
    <div class="mf">${cur ? '<button class="btn ghost" id="ebCvDel" style="margin-right:auto">Hapus cover</button>' : ''}<button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="ebCvGo">Pakai cover</button></div>`);
  const drop = $('#ebCvDrop'), pv = $('#ebCvPv'), info = t => { const o = $('#ebCvO'); if (o) o.textContent = t; };
  const ambil = f => { if (!f || !/^image\//.test(f.type)) return toast('Itu bukan gambar', 'err'); file = f; pv.textContent = ''; pv.style.backgroundImage = `url('${URL.createObjectURL(f)}')`; $('#ebCvU').value = ''; info(`${f.name || 'Gambar dari clipboard'} · ${Math.round(f.size / 1024)} KB siap dipakai`); };
  const onPaste = e => { if (!$('#ebCvDrop')) return document.removeEventListener('paste', onPaste); const it = [...(e.clipboardData || {}).items || []].find(x => /^image\//.test(x.type)); if (it) { e.preventDefault(); ambil(it.getAsFile()); } };
  document.addEventListener('paste', onPaste); setTimeout(() => drop.focus(), 50);
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('on'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('on'));
  drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('on'); ambil(e.dataTransfer.files[0]); });
  $('#ebCvF').onchange = e => ambil(e.target.files[0]);
  const del = $('#ebCvDel'); if (del) del.onclick = () => { document.removeEventListener('paste', onPaste); d.cover = ''; d.coverPenuh = false; closeModal(); draft(); renderEbook(); };
  $('#ebCvGo').onclick = async () => {
    const m = (document.querySelector('input[name="ebCvM"]:checked') || {}).value || 'foto', go = $('#ebCvGo');
    let v = $('#ebCvU').value.trim();
    if (!file && !v) return toast('Tempel, pilih, atau isi link gambar cover dulu', 'err');
    go.disabled = true;
    try {
      if (file) {
        if (terhubung && typeof opsUpload === 'function' && EB.cid) {
          const nama = `Cover ${plain(d.judul || 'Ebook').slice(0, 60)}.${(file.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`;
          const h = await opsUpload(EB.cid, 'Ebook', [new File([file], nama, {type:file.type})], info);
          v = h[0].url;
        } else v = await shrink(file);
      }
      if (v && !imgSrc(v)) { go.disabled = false; return toast('Link harus diawali https://', 'err'); }
      d.cover = v; d.coverPenuh = m === 'penuh'; d.coverMerek = m === 'merek';
      const keLms = $('#ebCvLms') && $('#ebCvLms').checked && !v.startsWith('data:');
      document.removeEventListener('paste', onPaste); closeModal(); draft(); renderEbook();
      if (keLms) {
        try {
          if (!LMSX.tbl['LMS Ebook']) await lmsTbl('LMS Ebook');
          const row = LMSX.tbl['LMS Ebook'].rows.find(x => String(x['Ebook ID']) === lmsId);
          if (!row) throw new Error('Ebook di LMS tidak ditemukan');
          const coverUrl = driveImg(v).replace(/=w\d+$/, '=w1000');
          await lmsCall('adm_simpan', {tab:'LMS Ebook', row:{'Cover URL':coverUrl}, _r:row._r, _kunci:row['Ebook ID']});
          row['Cover URL'] = coverUrl;
          toast('Cover terpasang di ebook & LMS. Klik Simpan supaya ebook ikut tersimpan.', 'ok');
        } catch (er) { toast('Cover terpasang di ebook, tapi gagal dipasang di LMS: ' + er.message, 'err'); }
      } else toast(v.startsWith('data:') ? 'Cover terpasang (hanya di browser ini). Hubungkan LMS supaya tersimpan ke Drive.' : 'Cover terpasang. Klik Simpan supaya ikut tersimpan.', v.startsWith('data:') ? 'info' : 'ok');
    } catch (er) { go.disabled = false; info(er.message); toast(er.message, 'err'); }
  };
}
/* ----- Terbitkan ke LMS: draft PDF (otomatis / upload sendiri) → pratinjau → publish ke LMS Ebook + item kelas ----- */
const PDF_LIB = ['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
function muatPdfLib() {
  return Promise.all(PDF_LIB.map(u => new Promise((ok, no) => {
    if (document.querySelector(`script[src="${u}"]`)) return (u.includes('jspdf') ? window.jspdf : window.html2canvas) ? ok() : setTimeout(ok, 600);
    const sc = document.createElement('script'); sc.src = u; sc.onload = ok; sc.onerror = () => no(new Error('Pembuat PDF gagal dimuat. Cek koneksi, atau upload PDF hasil "Unduh PDF".')); document.head.appendChild(sc);
  })));
}
async function buatPdf(info) {
  await muatPdfLib(); document.activeElement && document.activeElement.blur && document.activeElement.blur(); renderEbook();
  await (document.fonts && document.fonts.ready);
  const pages = $$('#ebPages .ebp'); if (!pages.length) throw new Error('Halaman ebook kosong');
  const pdf = new window.jspdf.jsPDF({unit:'mm', format:[220, 287], orientation:'portrait', compress:true});
  document.body.classList.add('eb-cap');
  try {
    for (let i = 0; i < pages.length; i++) {
      info(`Membuat PDF · halaman ${i + 1}/${pages.length}…`);
      const cv = await window.html2canvas(pages[i], {scale:1.7, useCORS:true, backgroundColor:'#ffffff', logging:false, imageTimeout:15000});
      if (i) pdf.addPage([220, 287], 'portrait');
      pdf.addImage(cv.toDataURL('image/jpeg', 0.86), 'JPEG', 0, 0, 220, 287, undefined, 'FAST');
    }
  } finally { document.body.classList.remove('eb-cap'); }
  return {blob:pdf.output('blob'), halaman:pages.length};
}
window.ebBuatPdf = buatPdf;
const tglPendek = iso => { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('id-ID', {day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'}); };
function openTerbit() {
  const d = EB.d, T = d.terbit = d.terbit || {}, terhubung = typeof LMSX !== 'undefined' && !!LMSX.pass;
  const jenisItem = MODE === 'modul' ? 'modul' : 'ebook', namaJenis = MODE === 'modul' ? 'Modul Dasar' : 'Ebook';
  const dr = T.draft, lv = T.live, baruDraft = dr && (!lv || dr.at > lv.at);
  openModal(`<div class="mh"><div><h3>Terbitkan ${namaJenis} ke LMS</h3><p>Buat draft PDF dulu, cek di pratinjau, lalu terbitkan. Draft bisa diganti kapan saja (buat ulang dari editor atau upload PDF terbaru) tanpa mengubah versi yang sudah dibaca peserta.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb">${!EB.cid ? '<p class="msg warn">Pilih kelas dulu supaya ebook bisa dipasang ke kelasnya.</p>' : !terhubung ? '<p class="msg warn">Hubungkan LMS dulu (Operasional → LMS → masukkan passcode), lalu buka lagi.</p>' : ''}
      <div class="tb-st"><div><b>Draft</b>${dr ? `<strong class="${baruDraft ? 'wr' : ''}">${baruDraft ? 'Siap diterbitkan' : 'Sama dengan versi terbit'}</strong><span>${esc(dr.sumber === 'upload' ? 'PDF diupload' : 'PDF dari editor')} · ${dr.halaman ? dr.halaman + ' hal · ' : ''}${esc(tglPendek(dr.at))}</span>` : '<strong>Belum ada draft</strong><span>Buat dari editor atau upload PDF.</span>'}</div>
        <div><b>Di LMS peserta</b>${lv ? `<strong class="ok">Terbit</strong><span>${esc(tglPendek(lv.at))}${lv.kelas && lv.kelas.length > 1 ? ` · dipakai ${lv.kelas.length} kelas` : ''}</span>` : '<strong>Belum terbit</strong><span>Peserta belum bisa membaca.</span>'}</div></div>
      <div class="tb-acts"><button class="btn sec sm" id="tbBuat" ${!EB.cid || !terhubung ? 'disabled' : ''}>${dr ? 'Buat ulang draft dari editor' : 'Buat draft PDF dari editor'}</button><label class="btn sec sm" style="cursor:pointer${!EB.cid || !terhubung ? ';opacity:.5;pointer-events:none' : ''}">Upload PDF terbaru<input type="file" id="tbUp" accept="application/pdf" hidden></label>${dr ? `<a class="btn ghost sm" href="https://drive.google.com/file/d/${esc(dr.id)}/view" target="_blank" rel="noopener">Buka draft di Drive ↗</a>` : ''}</div>
      <p class="muted" id="tbO" style="font-size:12.5px;margin-top:8px">PDF dari editor berupa gambar per halaman (teks tidak bisa diblok). Untuk teks yang bisa diblok, klik "Unduh PDF", simpan sebagai PDF, lalu "Upload PDF terbaru".</p>
      ${dr ? `<div class="tb-pv"><iframe src="https://drive.google.com/file/d/${esc(dr.id)}/preview" title="Pratinjau draft" allow="autoplay"></iframe></div>` : ''}</div>
    <div class="mf"><button class="btn sec" data-mclose>Tutup</button><button class="btn pri" id="tbGo" ${dr && baruDraft && terhubung ? '' : 'disabled'}>${lv ? 'Terbitkan versi baru' : 'Terbitkan ke LMS'}</button></div>`);
  const info = t => { const o = $('#tbO'); if (o) o.textContent = t; };
  const simpanDraft = async (blob, halaman, sumber) => {
    const nama = `${namaJenis} ${plain(d.judul || 'Pakarify').slice(0, 70)} (draft ${new Date().toISOString().slice(0, 10)}).pdf`.replace(/[\\/:*?"<>|]/g, ' ');
    const h = await opsUpload(EB.cid, MODE === 'modul' ? 'Modul' : 'Ebook', [new File([blob], nama, {type:'application/pdf'})], info);
    T.draft = {id:h[0].id, url:h[0].url, halaman:halaman || '', at:new Date().toISOString(), sumber};
    draft(); await saveEbook(); openTerbit(); toast('Draft tersimpan. Cek pratinjaunya, lalu terbitkan.', 'ok');
  };
  const bb = $('#tbBuat'); if (bb) bb.onclick = async () => { bb.disabled = true; try { const r = await buatPdf(info); info(`PDF ${r.halaman} halaman · ${(r.blob.size / 1e6).toFixed(1)} MB. Mengunggah ke Drive…`); await simpanDraft(r.blob, r.halaman, 'editor'); } catch (er) { bb.disabled = false; info(er.message); toast(er.message, 'err'); } };
  const up = $('#tbUp'); if (up) up.onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) return toast('Pilih file PDF', 'err'); try { await simpanDraft(f, '', 'upload'); } catch (er) { info(er.message); toast(er.message, 'err'); } };
  $('#tbGo').onclick = async () => {
    const go = $('#tbGo'); go.disabled = true; info('Menerbitkan ke LMS…');
    try {
      const c = S.classes.find(x => x.id === EB.cid), t = await lmsTbl('LMS Ebook', true);
      let row = lv && lv.ebookId ? t.rows.find(x => String(x['Ebook ID']) === String(lv.ebookId)) : null;
      const kelas = String((row && row['Kelas ID']) || '').split(',').map(x => x.trim()).filter(Boolean); if (!kelas.includes(EB.cid)) kelas.push(EB.cid);
      const cover = String(d.cover || '').startsWith('data:') ? '' : (imgSrc(d.cover) ? driveImg(d.cover).replace(/=w\d+$/, '=w1000') : '');
      const data = {'Judul':plain(d.judul || namaJenis) + (MODE === 'modul' ? ' · Modul Dasar' : ''), 'Deskripsi':plain(d.subjudul || ''), 'Link PDF':T.draft.url, 'Halaman':T.draft.halaman || (row && row['Halaman']) || '', 'Kategori':MODE === 'modul' ? 'Modul Dasar' : (typeof kelasKat === 'function' && c ? kelasKat(c) : 'Ebook'), 'Akses':(row && row['Akses']) || 'Kelas', 'Kelas ID':kelas.join(','), 'Aktif':'Ya'};
      if (cover) data['Cover URL'] = cover;
      const sv = await lmsCall('adm_simpan', {tab:'LMS Ebook', row:data, _r:row ? row._r : undefined, _kunci:row ? row['Ebook ID'] : undefined});
      await lmsTbl('LMS Ebook', true);
      const id = (row && row['Ebook ID']) || sv.id || ((LMSX.tbl['LMS Ebook'].rows.find(x => x['Link PDF'] === T.draft.url) || {})['Ebook ID']);
      if (!id) throw new Error('Ebook tersimpan, tapi ID-nya tidak terbaca. Muat ulang lalu pilih di Operasional.');
      // pasang ke item kelas (Operasional → E-book / Modul Dasar)
      await saveAset(EB.cid, jenisItem, {link:EB_URL(id), status:'Ada', label:(MODE === 'modul' ? 'Modul Dasar · ' : 'E-book · ') + plain(d.judul || '').slice(0, 90)});
      T.live = {ebookId:id, url:T.draft.url, at:new Date().toISOString(), kelas};
      draft(); await saveEbook(); closeModal(); renderEbook();
      toast(`${namaJenis} terbit di LMS dan terpasang di kelas ini. Bisa dipakai kelas lain dari Operasional → ${MODE === 'modul' ? 'Modul Dasar' : 'E-book'}.`, 'ok');
    } catch (er) { go.disabled = false; info(er.message); toast(er.message, 'err'); }
  };
}
function openSettings() {
  const d = EB.d;
  openModal(`<div class="mh"><div><h3>Pengaturan ebook</h3><p>Teks di halaman bisa langsung diklik dan diedit. Di sini untuk bagian yang tidak terlihat di preview.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="fld"><label for="ebsN">Nama narasumber di cover (kosongkan untuk menyembunyikan)</label><input id="ebsN" value="${esc(d.narsum || '')}"></div>
    <div class="ebchk"><label><input type="checkbox" id="ebsM" ${d.coverMerek ? 'checked' : ''}> Gambar cover sudah memuat label dan logo Pakarify (gambar tampil utuh di atas, tanpa label dan logo tambahan)</label></div>
    <div class="ebchk"><label><input type="checkbox" id="ebsQ" ${d.quote ? 'checked' : ''}> Halaman kutipan pembuka</label><label><input type="checkbox" id="ebsI" ${d.pendahuluan ? 'checked' : ''}> Halaman pendahuluan</label><label><input type="checkbox" id="ebsT" ${d.toc ? 'checked' : ''}> Daftar isi otomatis</label><label><input type="checkbox" id="ebsP" ${d.pustaka ? 'checked' : ''}> Daftar pustaka</label><label><input type="checkbox" id="ebsB" ${d.penutup ? 'checked' : ''}> Halaman penutup</label></div></div>
    <div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="ebsGo">Pakai</button></div>`);
  $('#ebsGo').onclick = () => {
    const b = base(null);
    d.narsum = $('#ebsN').value.trim(); d.coverMerek = $('#ebsM').checked; if (d.coverMerek) d.coverPenuh = false;
    d.quote = $('#ebsQ').checked ? (d.quote || EB._quote || b.quote) : (EB._quote = d.quote, null);
    d.pendahuluan = $('#ebsI').checked ? (d.pendahuluan || EB._intro || b.pendahuluan) : (EB._intro = d.pendahuluan, null);
    d.toc = $('#ebsT').checked;
    d.pustaka = $('#ebsP').checked ? (d.pustaka || EB._pus || b.pustaka) : (EB._pus = d.pustaka, null);
    d.penutup = $('#ebsB').checked ? (d.penutup || EB._back || b.penutup) : (EB._back = d.penutup, null);
    closeModal(); draft(); renderEbook();
  };
}
function openContoh() {
  if (!EB) return toast('Pilih kelas dulu', 'err');
  const all = Object.entries(window.EBOOK_CONTOH || {});
  openModal(`<div class="mh"><div><h3>Pakai contoh isi</h3><p>Isi ebook sekarang akan diganti dengan contoh. Judul dan cover ikut contoh, dan bisa diedit lagi.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="ebkinds">${all.map(([k, x]) => `<button type="button" data-ebcx="${esc(k)}">${esc(x.nama)}<small>${x.d.bab.length} bagian</small></button>`).join('')}<button type="button" data-ebcx="">Kerangka dari TOR kelas<small>Mulai dari modul TOR (kalau ada)</small></button></div></div>
    <div class="mf"><button class="btn sec" data-mclose>Batal</button></div>`);
}
function exportJson() {
  if (!EB) return;
  const blob = new Blob([JSON.stringify({pakarifyEbook:1, kelas:EB.cid || '', d:EB.d}, null, 2)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `ebook-${slug(EB.d.judul)}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function importJson() {
  if (!EB) return toast('Pilih kelas dulu', 'err');
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const o = parse(r.result); const d = o && (o.d || o); if (!d || !Array.isArray(d.bab)) return toast('File JSON bukan ebook Pakarify', 'err'); EB.d = cleanDoc(d, base(null)); EB.contoh = false; draft(); renderEbook(); toast('Ebook dari file JSON dibuka'); }; r.readAsText(f); };
  inp.click();
}
function openKinds(i, j) {
  openModal(`<div class="mh"><div><h3>Tambah blok</h3><p>Pilih jenis blok. Semua teksnya bisa langsung diedit di halaman.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="ebkinds">${KINDS.map(([k, l, s]) => `<button type="button" data-ebkind="${k}" data-i="${i}" data-j="${j}">${l}<small>${esc(s)}</small></button>`).join('')}</div></div>`);
}

/* ---------------- event ---------------- */
function focusPath(p) { setTimeout(() => { const el = $(`#ebPages [data-ep="${p}"]`); if (el) { el.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }, 0); }
document.addEventListener('click', e => {
  const t = e.target.closest('#ebRapiBtn,[data-ebtim],[data-ebgbr],#ebTerbitBtn,#ebCoverBtn,#ebPromptBtn,#ebPasteBtn,#ebSaveBtn,#ebPdfBtn,#ebContohBtn,#ebSetBtn,#ebJsonOut,#ebJsonIn,[data-ebact],[data-ebbab],[data-ebpar],[data-ebpus],[data-ebpg],[data-ebkind],[data-ebcx]');
  if (!t) return;
  switch (t.id) {
    case 'ebCoverBtn': return EB ? openCover() : toast('Pilih kelas dulu', 'err');
    case 'ebTerbitBtn': return EB ? openTerbit() : toast('Pilih kelas dulu', 'err');
    case 'ebPromptBtn': return openPrompt();
    case 'ebRapiBtn': { if (!EB) return toast('Pilih kelas dulu', 'err'); const r = rapikan(EB.d); if (r.n) { draft(); renderEbook(); } return toast(r.n ? `Dirapikan: ${r.ringkas}.` : 'Sudah rapi. Untuk menambah visual, pakai Salin prompt → "Rapikan isi sekarang".', r.n ? 'ok' : 'info'); }
    case 'ebPasteBtn': return openPaste();
    case 'ebSaveBtn': return saveEbook();
    case 'ebPdfBtn': return pdfEbook();
    case 'ebContohBtn': return openContoh();
    case 'ebSetBtn': return EB ? openSettings() : toast('Pilih kelas dulu', 'err');
    case 'ebJsonOut': return exportJson();
    case 'ebJsonIn': return importJson();
  }
  if (!EB) return;
  if (t.hasAttribute('data-ebtim')) return openTim();
  if (t.hasAttribute('data-ebgbr')) return openGambarSemua();
  const d = EB.d;
  if (t.dataset.ebcx != null) {
    const x = t.dataset.ebcx ? (window.EBOOK_CONTOH || {})[t.dataset.ebcx] : null, c = EB.cid ? S.classes.find(z => z.id === EB.cid) : null;
    EB.d = x ? cleanDoc(clone(x.d), base(c)) : base(c); EB.contoh = !!x; closeModal(); draft(); renderEbook(); return toast(x ? 'Contoh dimuat. Cek dulu bersama narasumber sebelum dibagikan.' : 'Kerangka dari TOR dimuat');
  }
  if (t.dataset.ebkind) { const i = +t.dataset.i, j = +t.dataset.j; d.bab[i].blok.splice(j + 1, 0, tpl(t.dataset.ebkind)); closeModal(); draft(); renderEbook(); const k = d.bab[i].blok[j + 1]; if (k.t !== 'br' && k.t !== 'img') focusPath(`bab.${i}.blok.${j + 1}.${k.t === 'ul' || k.t === 'ol' || k.t === 'cek' ? 'items.0' : k.t === 'alur' || k.t === 'kartu' ? 'items.0.n' : k.t === 'ui' ? 'judul' : k.t === 'tbl' ? 'rows.0.0' : 'x'}`); return; }
  if (t.dataset.ebpar) { const i = +t.dataset.i, P = d.pendahuluan.par; if (t.dataset.ebpar === 'add') { P.splice(i + 1, 0, ''); draft(); renderEbook(); focusPath('pendahuluan.par.' + (i + 1)); } else { P.splice(i, 1); draft(); renderEbook(); } return; }
  if (t.dataset.ebpus) { const i = +t.dataset.i, P = d.pustaka.items; if (t.dataset.ebpus === 'add') { P.splice(i + 1, 0, ''); draft(); renderEbook(); focusPath('pustaka.items.' + (i + 1)); } else { P.splice(i, 1); draft(); renderEbook(); } return; }
  if (t.dataset.ebpg) {
    const a = t.dataset.ebpg;
    if (a === 'cover') return openCover();
    if (a === 'qimg') return openImage(d.quote && d.quote.img, v => { d.quote.img = v; draft(); renderEbook(); }, 'Foto halaman kutipan');
    if (a === 'set') return openSettings();
    if (a === 'noquote') { EB._quote = d.quote; d.quote = null; }
    if (a === 'notoc') d.toc = false;
    if (a === 'noback') { EB._back = d.penutup; d.penutup = null; }
    if (a === 'nopus') { EB._pus = d.pustaka; d.pustaka = null; }
    draft(); renderEbook(); return toast('Halaman disembunyikan. Tampilkan lagi lewat Pengaturan.', 'info');
  }
  if (t.dataset.ebbab) {
    const i = +t.dataset.i, a = t.dataset.ebbab, B = d.bab;
    if (a === 'blk') return openKinds(i, B[i].blok.length - 1);
    if (a === 'add') { B.splice(i + 1, 0, {judul:'Judul bagian baru', ringkas:'', blok:[{t:'label', x:'Label topik'}, {t:'p', x:'Tulis penjelasan di sini.'}]}); draft(); renderEbook(); return focusPath(`bab.${i + 1}.judul`); }
    if (a === 'up' && i > 0) [B[i - 1], B[i]] = [B[i], B[i - 1]];
    if (a === 'down' && i < B.length - 1) [B[i + 1], B[i]] = [B[i], B[i + 1]];
    if (a === 'del') { if (!confirm(`Hapus Bagian ${ROMAN[i] || i + 1} "${plain(B[i].judul)}" beserta isinya?`)) return; B.splice(i, 1); }
    draft(); renderEbook(); return;
  }
  if (t.dataset.ebact) {
    const [i, j] = t.dataset.eb.split('.').map(Number), L = d.bab[i].blok, k = L[j], a = t.dataset.ebact;
    if (a === 'add') return openKinds(i, j);
    if (a === 'img') return openImage(k.src, v => { k.src = v; delete k.ar; draft(); renderEbook(); }, 'Gambar');
    if (a === 'igp') { copyTxt(promptGambar(k)).then(() => toast('Prompt gambar disalin. Tempel di ChatGPT, salin gambarnya, lalu klik slot ini dan Ctrl+V.', 'ok')); const box = $(`#ebPages [data-ebslot="${t.dataset.eb}"]`); if (box) box.focus(); return; }
    if (a === 'w') { const ws = [100, 75, 50]; k.w = ws[(ws.indexOf(+k.w || 100) + 1) % ws.length]; }
    if (a === 'up' && j > 0) [L[j - 1], L[j]] = [L[j], L[j - 1]];
    if (a === 'down' && j < L.length - 1) [L[j + 1], L[j]] = [L[j], L[j + 1]];
    if (a === 'del') L.splice(j, 1);
    if (a === 'row+') { const nc = Math.max(1, ...k.rows.map(r => r.length)); k.rows.push(Array(nc).fill('')); }
    if (a === 'row-' && k.rows.length > 1) k.rows.pop();
    if (a === 'col+') k.rows.forEach((r, n) => r.push(n ? '' : 'Kolom'));
    if (a === 'col-') k.rows.forEach(r => r.length > 1 && r.pop());
    if (a === 'it+') k.items.push(k.t === 'kartu' ? {n:'Judul kartu', x:'Penjelasan singkat'} : {n:'Tahap baru', x:''});
    if (a === 'it-' && k.items.length > 1) k.items.pop();
    if (a === 'pn+') { if (!k.baris.length) k.baris.push([]); k.baris[k.baris.length - 1].push({n:'Panel', x:'', w:1}); }
    if (a === 'rw+') k.baris.push([{n:'Panel', x:'', w:1}]);
    if (a === 'pn-') { const r = k.baris[k.baris.length - 1]; if (r) { r.pop(); if (!r.length) k.baris.pop(); } }
    if (a === 'pnw') { const r = k.baris[k.baris.length - 1], q = r && r[r.length - 1]; if (q) q.w = (q.w || 1) % 4 + 1; }
    draft(); renderEbook();
  }
});
document.addEventListener('change', e => { if (e.target.id === 'ebCls') openEbook(e.target.value); });
function setMode(m, cid) {
  MODE = m === 'modul' ? 'modul' : 'ebook'; store.set('pkt-ebook-mode', MODE);
  const keep = cid || (EB && EB.cid); EB = null;
  if (keep) openEbook('c:' + keep); else renderEbook();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ebmode2],[data-ebmode]'); if (!b) return;
  if (b.dataset.ebmode2) return setMode(b.dataset.ebmode2);
  // dari Operasional Kelas: buka studio untuk kelas yang sedang dipilih
  const cid = typeof OPS !== 'undefined' ? OPS.cid : ''; setTimeout(() => setMode(b.dataset.ebmode, cid), 60);
});
document.addEventListener('focusin', e => {
  const t = e.target; if (!EB || !t.dataset || !t.dataset.ep || !t.dataset.fmt || !t.closest('#ebPages')) return;
  const v = getP(t.dataset.ep); if (t.textContent !== String(v ?? '')) t.textContent = String(v ?? '');
});
document.addEventListener('focusout', e => {
  const t = e.target; if (!EB || !t.dataset || !t.dataset.ep || !t.closest('#ebPages')) return;
  let v = t.textContent.replace(/ /g, ' '); v = t.dataset.fmt === 'code' ? v.replace(/\s+$/, '') : v.trim();
  if (t.dataset.li && !v) { const ks = t.dataset.ep.split('.'), n = +ks.pop(), arr = getP(ks.join('.')); if (Array.isArray(arr) && arr.length > 1) { arr.splice(n, 1); draft(); setTimeout(() => { const a = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.ep; renderEbook(); if (a) focusPath(a); }, 0); return; } }
  if (!setP(t.dataset.ep, v)) { if (t.dataset.fmt) t.innerHTML = FMT[t.dataset.fmt](v); return; }
  draft();
  setTimeout(() => { const a = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.ep; renderEbook(); if (a) focusPath(a); }, 0);
});
document.addEventListener('keydown', e => {
  const t = e.target; if (!EB || !t.dataset || !t.dataset.ep || !t.closest('#ebPages')) return;
  if (e.key === 'Enter' && !e.shiftKey && t.dataset.li) {
    e.preventDefault(); const ks = t.dataset.ep.split('.'), n = +ks.pop(), arr = getP(ks.join('.'));
    arr[n] = t.textContent.trim(); arr.splice(n + 1, 0, ''); t.dataset.ep = ''; draft(); renderEbook(); return focusPath(`${ks.join('.')}.${n + 1}`);
  }
  if (e.key === 'Backspace' && t.dataset.li && !t.textContent) {
    const ks = t.dataset.ep.split('.'), n = +ks.pop(), arr = getP(ks.join('.')); if (arr.length < 2) return;
    e.preventDefault(); arr.splice(n, 1); t.dataset.ep = ''; draft(); renderEbook(); return focusPath(`${ks.join('.')}.${Math.max(0, n - 1)}`);
  }
  if (e.key === 'Enter' && !e.shiftKey && t.dataset.line) { e.preventDefault(); t.blur(); }
  if (e.key === 'Tab' && t.dataset.fmt === 'code') { e.preventDefault(); document.execCommand('insertText', false, '  '); }
  if (e.key === 'Escape') t.blur();
});

window.renderEbook = () => { if (!fontsOk && document.fonts && document.fonts.load) { Promise.all([400, 500, 600, 700, 800].map(w => document.fonts.load(`${w} 12px PkPoppins`))).then(() => { fontsOk = true; renderEbook(); }, () => { fontsOk = true; renderEbook(); }); return; } renderEbook(); };
window.ebookOpen = openEbook;
if (location.hash === '#ebook') window.renderEbook();
})();
