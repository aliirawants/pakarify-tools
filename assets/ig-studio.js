/* ============================================================
   Design > Instagram Studio + Kalender posting
   Alur: 1 Data kelas → 2 Strategi (prompt ChatGPT) → 3 Katalog & prompt Claude → 4 Hasil & jadwal
   Data: sheet "Ops Aset" (Jenis = IG Strategi/IG Carousel/IG Reels, Catatan = JSON). Hasil Claude = HTML slide
   yang dirender jadi PNG di browser (assets/vendor/html-to-image.js + assets/fonts). Tidak perlu push/unggah.
   Katalog & aturan konten di bawah ini adalah terjemahan + penyesuaian dari skill Instagram (ig-reel, ig-caption,
   ig-carousel, ig-human, ig-plan, dst.) untuk konteks Pakarify. Silakan tambah/ubah KATALOG_C / KATALOG_R.
   ============================================================ */
(function () {
'use strict';

/* ---------- katalog ---------- */
const TAHAP = {Reach:'#33C4F0', Problem:'#E8336B', Education:'#5B2BE0', Proof:'#E0A800', Trust:'#8B6CFF', Conversion:'#140F3A'};
const KATALOG_C = [
  {id:'c1', nama:'Data Insight', tahap:'Reach', slide:'4–5', tpl:'Cover-Foto → Data-AngkaBesar / Data-Bar → Edukasi-3Langkah → Poster-CTA', isi:'Angka nyata yang sedang relevan (gaya GoodStats): judul angka besar + foto asli + sumber resmi, lalu dikaitkan ke skill kelas.'},
  {id:'c2', nama:'Mitos vs Fakta', tahap:'Reach', slide:'5', tpl:'Cover-Gelap → 3 slide mitos/fakta → Poster-CTA', isi:'Tiga anggapan keliru seputar topik kelas, dibantah dengan fakta dan sumber.'},
  {id:'c3', nama:'Berita / Tren Terkini', tahap:'Reach', slide:'4', tpl:'Cover-Foto → konteks berita → kaitan skill → Poster-CTA', isi:'Isu yang sedang ramai (berita, regulasi, bencana, momen) lalu tunjukkan peran skill kelas di situ.'},
  {id:'c4', nama:'Kesalahan Umum', tahap:'Problem', slide:'5', tpl:'Cover-Gelap → 3 kesalahan → Poster-CTA', isi:'Kesalahan yang sering dilakukan pemula/praktisi beserta akibatnya (waktu, biaya, hasil jelek).'},
  {id:'c5', nama:'Kenapa X Susah / Gagal', tahap:'Problem', slide:'4–5', tpl:'Cover-Foto → akar masalah → jalan keluar → Poster-CTA', isi:'Sakit kepala yang dirasakan target pembeli (CEP) dan kenapa cara lama tidak berhasil.'},
  {id:'c6', nama:'Tutorial 3 Langkah', tahap:'Education', slide:'5', tpl:'Cover-Foto → Edukasi-3Langkah (1 slide per langkah boleh) → Poster-CTA', isi:'Cara kerja singkat dari materi TOR, cukup untuk "aha", bukan seluruh kelas.'},
  {id:'c7', nama:'Kamus Istilah', tahap:'Education', slide:'5', tpl:'Cover-Gelap → 3–4 istilah per slide → Poster-CTA', isi:'Istilah teknis di materi kelas dijelaskan dengan bahasa sehari-hari + contoh.'},
  {id:'c8', nama:'Tools A vs B', tahap:'Education', slide:'4', tpl:'Cover → tabel perbandingan → kapan pakai yang mana → Poster-CTA', isi:'Tool gratis yang diajarkan vs alternatif berbayar/lama: biaya, fitur, kapan cocok.'},
  {id:'c9', nama:'Contoh Output / Before–After', tahap:'Proof', slide:'4–5', tpl:'Cover-Foto → before → after → cara → Poster-CTA', isi:'Hasil nyata yang akan dibuat peserta (peta, dashboard, laporan) dibanding kondisi sebelumnya.'},
  {id:'c10', nama:'Peluang Karier', tahap:'Proof', slide:'4', tpl:'Cover → Data-Bar lowongan/gaji → skill yang dicari → Poster-CTA', isi:'Kebutuhan industri, lowongan, atau rentang gaji untuk skill ini dari sumber yang bisa dicek.'},
  {id:'c11', nama:'Insight & Cerita Expert', tahap:'Trust', slide:'4–5', tpl:'Cover-Foto/kutipan → cerita → pelajaran → Poster-CTA', isi:'Pengalaman atau pendapat expert (narasumber kelas atau praktisi/tokoh bidang ini) yang relatable, dengan sumber jelas. Kutipan tidak boleh dikarang.'},
  {id:'c12', nama:'Poster Kelas + CTA', tahap:'Conversion', slide:'1–2', tpl:'Poster-CTA (gaya slide 04 Karhutla)', isi:'Poster kelas: judul, narasumber, "Kamu akan belajar", jadwal, harga/early bird, link daftar.'},
];
const KATALOG_R = [
  {id:'r1', nama:'Teaser Loop', durasi:7, tahap:'Reach', isi:'Satu fakta mengejutkan, kalimat terakhir menyambung ke kalimat pertama supaya ditonton ulang.'},
  {id:'r2', nama:'Fakta Cepat', durasi:15, tahap:'Reach', isi:'Satu angka + satu konteks + satu ajakan. Visual foto/peta asli dengan teks besar.'},
  {id:'r3', nama:'Mitos vs Fakta', durasi:20, tahap:'Problem', isi:'Satu mitos yang dipercaya target pembeli, dibantah dengan fakta dan sumber.'},
  {id:'r4', nama:'Tutorial Mini', durasi:30, tahap:'Education', isi:'Tiga langkah singkat dari materi TOR dengan rekaman layar/ilustrasi tiap langkah.'},
  {id:'r5', nama:'Data Story', durasi:30, tahap:'Proof', isi:'Cerita dari data (angka, peta, grafik) yang berujung pada kenapa skill kelas dibutuhkan.'},
  {id:'r6', nama:'Countdown / Promo', durasi:15, tahap:'Conversion', isi:'Info kelas, narasumber, early bird/sisa kursi, satu CTA ke link daftar.'},
];
const ALL_K = [...KATALOG_C.map(k => ({...k, jenis:'Carousel'})), ...KATALOG_R.map(k => ({...k, jenis:'Reels'}))];
const kOf = id => ALL_K.find(k => k.id === id);

const TEMPLATES = `- Cover-Foto (gaya GoodStats): latar Paper #F7F5FF. Atas: subjudul kecil Inter. Judul Montserrat 900 dalam BLOK WARNA per baris (blok Purple #5B2BE0 teks putih; baris penekanan blok Pink #E8336B). Setengah bawah: FOTO ASLI dengan tepi atas seperti kertas sobek, sudut bingkai cyan #33C4F0, label pil gelap (mis. "Citra MODIS · 1 Sep 2026"), sumber & kredit foto kecil miring di bawah.
- Cover-Gelap (gaya CEO Insights): latar Ink #140F3A, huruf kapital super tebal, 1–2 kata kunci disorot blok Gold #FFC83D, tombol kecil "Geser →".
- Data-AngkaBesar: label pil lavender #ECE6FF teks purple; judul berblok; kartu gelap Ink berisi 2 angka besar Anton (Gold & Pink) + keterangan putih; deret chip putih; kotak putih bergaris violet #8B6CFF dengan angka Anton purple; sumber kecil miring.
- Data-Bar: bar chart horizontal sederhana, tiap bar diberi pil angka, judul berblok, sumber di bawah.
- Edukasi-3Langkah: latar ungu gelap bertekstur titik halus; label pil Gold; judul berblok Gold teks Ink; 3 kartu semi-transparan bergaris tipis, tiap kartu: thumbnail visual asli/ilustrasi + nomor bulat Gold + judul Montserrat 900 + deskripsi Inter; kalimat penutup dengan kata kunci Gold.
- Poster-CTA: latar foto asli gelap dengan overlay ungu; pil Gold (track) & Pink (jenis kelas); judul putih besar, baris terakhir Gold; avatar bulat narasumber + "bersama" + nama + jabatan Gold; kartu putih "KAMU AKAN BELAJAR" dengan checklist kotak ungu; kotak harga bergaris Gold (angka Anton) + tombol Gold "Daftar: <link>" dengan bayangan Pink.
- Semua slide: logo Pakarify menggantung di tengah atas dalam tab putih, footer "@pakarify · pakarify.com" dan nomor halaman "01/04" (keduanya DITAMBAHKAN OTOMATIS oleh website).`;

const BRAND = `Warna: Ink #140F3A · Purple #5B2BE0 · Violet #8B6CFF · Pink #E8336B · Gold #FFC83D · Cyan #33C4F0 · Lavender #ECE6FF · Paper #F7F5FF.
Font: Montserrat 900 (judul) · Anton (angka besar) · Inter (teks isi). Carousel 1080×1350 (4:5). Reels 1080×1920 (9:16), 30 fps.`;

const ATURAN = `ATURAN KONTEN (wajib)
1. Hook: kalimat pertama ≤ 10 kata, langsung ke klaim/angka. Dilarang membuka dengan sapaan ("Halo guys"), "Stop scroll", "Di video ini", "Siapa di sini yang…".
2. Angka lebih kuat daripada kata sifat ("202 ribu hektare" bukan "sangat luas"). Satu postingan = satu ide.
3. TIDAK BOLEH mengarang data, kutipan, testimoni, atau hasil. Setiap angka wajib punya sumber + tahun + link yang bisa dicek. Kalau tidak ketemu, tulis {{angka}} atau {{sumber}} dan tandai.
4. Caption: 125 karakter pertama harus berdiri sendiri (itu yang terlihat sebelum "… selengkapnya"); masukkan 1–2 kata kunci pencarian di kalimat awal; satu CTA saja; maksimal 5 hashtag (disarankan 3); total < 2.200 karakter.
5. Carousel: slide 1 harus membuat orang geser; satu poin per slide; teks per slide ≤ 25 kata; slide terakhir CTA kelas.
6. Gaya bahasa manusia, santai-profesional khas Pakarify: tanpa em dash (—), tanpa frasa klise AI ("di era digital", "mari kita", "tak hanya… tetapi juga", "game changer", "revolusioner", "bukan sekadar… melainkan"), hindari pola tiga serangkai yang dipaksakan, emoji secukupnya.
7. Visual mengutamakan FOTO/CITRA ASLI dari internet (NASA, Wikimedia Commons, situs instansi, Unsplash/Pexels), bukan gambar AI. Sebutkan kata kunci pencarian fotonya.`;

const ATURAN_REELS = `ATURAN REELS
- Maksimal 30 detik. Hook terucap dalam 2–3 detik pertama dan muncul sebagai teks layar sejak frame pertama.
- "voiceover" ditulis sebagai kalimat polos siap tempel ke ElevenLabs, per paragraf, TANPA timestamp/durasi. Boleh tag emosi bahasa Inggris dalam kurung siku di awal kalimat, mis. [thoughtfully], [excited], [serious], [whispers]. Patokan ±2,3 kata per detik (30 detik ≈ 65–70 kata, 15 detik ≈ 35 kata, 7 detik ≈ 16 kata).
- Kalimat terakhir mengulang satu kata dari hook supaya video terasa nge-loop.
- "teksLayar": maks 6 kata per kartu, ditaruh di zona aman (tidak di 230 px atas, 480 px bawah, 230 px kanan).
- "adegan": arahan visual per adegan (foto/citra asli, rekaman layar, peta), ganti visual tiap ±3 detik.
- "musik": mood, genre, tempo (BPM), contoh kata kunci pencarian audio bebas lisensi atau tipe Audio Instagram, dan catatan volume (di bawah suara VO).`;

/* ---------- kit slide Pakarify (dipakai website saat merender HTML dari Claude) ---------- */
const KIT_CSS = `
:root{--ink:#140F3A;--purple:#5B2BE0;--violet:#8B6CFF;--pink:#E8336B;--gold:#FFC83D;--cyan:#33C4F0;--lav:#ECE6FF;--paper:#F7F5FF}
*{box-sizing:border-box}body{margin:0;background:transparent}
.pk-frame{position:relative;overflow:hidden}
.pk-slide{position:relative;width:1080px;height:1350px;overflow:hidden;background:var(--paper);color:var(--ink);font-family:Inter,sans-serif;font-size:34px;line-height:1.4;padding:170px 64px 120px}
.pk-reel{height:1920px;padding:260px 80px 520px 80px}
.pk-dark{background:#1E1650 radial-gradient(rgba(255,255,255,.07) 2px,transparent 2px) 0 0/34px 34px;color:#fff}
.pk-ink{background:var(--ink);color:#fff}
.pk-center{text-align:center}
.pk-title{font:900 66px/1.12 Montserrat,sans-serif;margin:0}
.pk-sub{font-size:34px;color:#6B6790;margin:12px 0 0}.pk-dark .pk-sub,.pk-ink .pk-sub{color:#CFC8F5}
.pk-blocks{display:flex;flex-direction:column;align-items:flex-start;gap:12px}.pk-center .pk-blocks,.pk-blocks.c{align-items:center}
.pk-blocks>span{display:inline-block;background:var(--purple);color:#fff;font:900 70px/1.12 Montserrat,sans-serif;padding:4px 20px 10px}
.pk-blocks>span.pink{background:var(--pink)}.pk-blocks>span.gold{background:var(--gold);color:var(--ink)}.pk-blocks>span.ink{background:var(--ink)}
.pk-pill{display:inline-flex;align-items:center;gap:12px;border-radius:999px;padding:12px 26px;font:800 26px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;background:var(--lav);color:var(--purple)}
.pk-pill::before{content:"";width:12px;height:12px;border-radius:50%;background:currentColor}
.pk-pill.gold{background:var(--gold);color:var(--ink)}.pk-pill.pink{background:var(--pink);color:#fff}.pk-pill.dark{background:rgba(20,15,58,.75);color:#fff;letter-spacing:0;text-transform:none;font-weight:600}
.pk-big{font:400 150px/.95 Anton,sans-serif;letter-spacing:-1px}.pk-big.gold{color:var(--gold)}.pk-big.pink{color:var(--pink)}.pk-big.purple{color:var(--purple)}
.pk-card{background:#fff;border-radius:32px;padding:36px 40px;color:var(--ink)}
.pk-card.dark{background:var(--ink);color:#fff}.pk-card.glass{background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.16);color:#fff}.pk-card.line{border:4px solid #D9D0FF}
.pk-row{display:flex;gap:28px;align-items:center}.pk-col{display:flex;flex-direction:column;gap:24px}.pk-grow{flex:1}
.pk-chips{display:flex;flex-wrap:wrap;gap:14px}.pk-chips>span{background:#fff;border-radius:999px;padding:12px 26px;font:700 30px Inter,sans-serif}
.pk-num{width:56px;height:56px;border-radius:50%;background:var(--gold);color:var(--ink);display:inline-grid;place-items:center;font:900 30px Montserrat,sans-serif;flex:none}
.pk-photo{position:absolute;left:0;right:0;bottom:0;height:60%;background:#222 center/cover no-repeat}
.pk-photo img,.pk-img{width:100%;height:100%;object-fit:cover;display:block}
.pk-torn{clip-path:polygon(0 4%,4% 0,8% 3.5%,12% .5%,17% 4%,21% 1%,26% 3.5%,31% 0,36% 4%,41% 1.5%,46% 3.5%,51% .5%,56% 4%,61% 1%,66% 3.5%,71% 0,76% 4%,81% 1%,86% 3.5%,91% .5%,96% 4%,100% 1%,100% 100%,0 100%)}
.pk-shade::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,15,58,.55),rgba(20,15,58,.92))}
.pk-corner{position:absolute;width:56px;height:56px;border:6px solid var(--cyan)}
.pk-src{font:italic 400 22px Inter,sans-serif;color:#6B6790}.pk-dark .pk-src,.pk-ink .pk-src,.pk-photo .pk-src{color:rgba(255,255,255,.8)}
.pk-check{list-style:none;margin:0;padding:0;display:grid;gap:16px}.pk-check li{display:flex;gap:18px;align-items:flex-start;font-size:32px}
.pk-check li::before{content:"✓";flex:none;width:40px;height:40px;border-radius:9px;background:var(--purple);color:#fff;display:grid;place-items:center;font:900 26px Inter,sans-serif;margin-top:2px}
.pk-cta{display:inline-flex;align-items:center;justify-content:center;background:var(--gold);color:var(--ink);font:900 44px Montserrat,sans-serif;border-radius:999px;padding:30px 44px;box-shadow:0 10px 0 var(--pink)}
.pk-price{border:4px solid var(--gold);border-radius:28px;padding:14px 28px;color:#fff;background:var(--ink)}.pk-price small{display:block;font:800 22px Inter;letter-spacing:.14em;color:var(--gold)}.pk-price b{font:400 84px/1 Anton,sans-serif}
.pk-avatar{width:130px;height:130px;border-radius:50%;border:5px solid var(--gold);background:var(--purple) center/cover;display:grid;place-items:center;color:#fff;font:900 46px Montserrat;flex:none}
.pk-hl{color:var(--gold)}.pk-hlbg{background:var(--gold);color:var(--ink);padding:0 10px}
.pk-bar{display:grid;grid-template-columns:200px 1fr;gap:18px;align-items:center;font-weight:700}.pk-bar i{display:flex;justify-content:flex-end;align-items:center;height:56px;background:var(--purple);border-radius:0 999px 999px 0}.pk-bar i b{background:#fff;color:var(--purple);border-radius:999px;padding:4px 16px;margin-right:8px;font:400 34px Anton}
/* elemen otomatis */
.pk-logo{position:absolute;top:0;left:50%;transform:translateX(-50%);background:#fff;border-radius:0 0 32px 32px;padding:22px 40px;box-shadow:0 10px 30px rgba(20,15,58,.15);z-index:20;display:flex}
.pk-logo img{height:56px;width:40px;object-fit:cover;object-position:left center;display:block}.pk-logo span{font:800 44px Montserrat,sans-serif;color:var(--ink);margin-left:12px;align-self:center}
.pk-foot{position:absolute;left:64px;right:64px;bottom:44px;display:flex;justify-content:space-between;align-items:flex-end;font:500 30px Inter,sans-serif;color:#6B6790;z-index:20}
.pk-foot b{font:900 44px Montserrat,sans-serif;color:var(--ink)}.pk-foot b small{font-size:30px;color:#9A94B8}
.pk-dark .pk-foot,.pk-ink .pk-foot,.pk-photofoot .pk-foot{color:rgba(255,255,255,.85)}.pk-dark .pk-foot b,.pk-ink .pk-foot b,.pk-photofoot .pk-foot b{color:#fff}
`;
const KIT_DOC = `KIT CSS PAKARIFY (sudah dimuat otomatis oleh website; pakai class ini supaya HTML-mu pendek & konsisten)
- Akar tiap slide: <section class="pk-slide [pk-dark|pk-ink] [pk-center] [pk-photofoot]">…</section>. Reels: tambahkan "pk-reel" (1080×1920, zona aman sudah jadi padding).
  pk-dark = ungu gelap bertitik, pk-ink = latar Ink polos, default = Paper terang. Tambahkan pk-photofoot kalau bagian bawah slide berupa foto gelap (footer jadi putih).
- Logo Pakarify, footer "@pakarify · pakarify.com", dan nomor "01/05" DITAMBAHKAN OTOMATIS. Jangan tulis sendiri (tambahkan class "pk-nologo"/"pk-nofoot" di <section> kalau ingin menghilangkannya). Sisakan ruang 170 px di atas dan 120 px di bawah (sudah jadi padding default).
- Judul berblok: <div class="pk-blocks c"><span>Baris 1</span><span class="pink">Baris 2</span></div> (warna: default ungu, pink, gold, ink).
- Lainnya: pk-title, pk-sub, pk-pill (gold|pink|dark), pk-big (gold|pink|purple) untuk angka Anton, pk-card (dark|glass|line), pk-row, pk-col, pk-grow, pk-chips>span, pk-num, pk-check>li, pk-cta, pk-price>small+b, pk-avatar, pk-hl, pk-hlbg, pk-src, pk-bar (<div class="pk-bar"><span>Riau</span><i style="width:80%"><b>1,2 jt</b></i></div>).
- Foto: <div class="pk-photo pk-torn" style="height:58%"><img src="URL"></div> (pk-torn = tepi kertas sobek; pk-shade = overlay gelap), sudut bingkai: <i class="pk-corner" style="left:40px;top:120px;border-right:0;border-bottom:0"></i>.
- Variabel warna: var(--ink) var(--purple) var(--violet) var(--pink) var(--gold) var(--cyan) var(--lav) var(--paper). Font: Montserrat (700/800/900), Anton, Inter (400–800).
- Placeholder: {{LOGO}} = logo Pakarify, {{FOTO_NARSUM}} = foto narasumber (kalau ada).`;

/* ---------- util ---------- */
const st = {cid:null, step:1, filter:'Semua', slide:{}, png:{}, busy:{}, calM:null};
const short = c => (c ? c.judul : '').replace(/^Masterclass\s*/i, '');
const slug = v => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kelas';
const pj = (v, d) => { if (v && typeof v === 'object') return v; try { return JSON.parse(v || '') || d; } catch (_) { return d; } };
const nowIso = () => iso(new Date());
const cls = () => S.classes.find(c => c.id === st.cid);
const normDate = v => { v = String(v || ''); if (/T/.test(v)) { const x = new Date(v); return isNaN(x) ? '' : iso(x); } return v.slice(0, 10); };
const skipOn = cid => !!store.get('pkt-igskip-' + cid, false);
const MAXCELL = 48000;
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg || 'Disalin'); }
  catch (_) { openModal(`<div class="mh"><div><h3>Salin manual</h3><p>Browser menolak menyalin otomatis. Pilih semua teks lalu salin.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">×</button></div><div class="mb"><textarea class="igs-ta" style="min-height:320px">${esc(text)}</textarea></div>`); }
}

/* ---------- penyimpanan: sheet "Ops Aset" (sudah diizinkan Apps Script) ----------
   Jenis = "IG Strategi" | "IG Carousel" | "IG Reels"; Untuk Paket = kode katalog (c1..r6);
   Link = tanggal posting; Status = status; Catatan = JSON (brief GPT, hasil Claude, jam). */
const IGJ = /^IG /;
const igAll = () => (S.opsAset || []).filter(r => IGJ.test(r.jenis || ''));
const igOf = r => ({raw:r, id:r.id, kelasId:r.kelas, jenis:(r.jenis || '').slice(3), key:r.paket || '', status:r.status || 'Ide', tanggal:normDate(r.link), d:pj(r.catatan, {})});
const rowsOf = cid => igAll().filter(r => r.kelas === cid).map(igOf);
const postsOf = cid => rowsOf(cid).filter(r => r.jenis !== 'Strategi');
const strat = cid => rowsOf(cid).find(r => r.jenis === 'Strategi');
const stratData = cid => (strat(cid) || {d:{}}).d;
const postRow = (cid, key) => rowsOf(cid).find(r => r.key === key && r.jenis !== 'Strategi');
const gptOf = (cid, key) => { const r = postRow(cid, key); return r ? r.d.gpt || null : null; };
function toOps(o) {
  const cat = JSON.stringify(o.d || {});
  return {id:o.id, kelas:o.kelasId, jenis:'IG ' + o.jenis, label:o.label || '', link:o.tanggal || '', status:o.status || '', catatan:cat, paket:o.key || '', rekaman:'', dibuat:o.dibuat || new Date().toISOString()};
}
function putLocal(row) { const i = S.opsAset.findIndex(r => r.id === row.id); if (i < 0) S.opsAset.push(row); else S.opsAset[i] = row; }
async function saveIg(o, msg) {
  const row = toOps(o); if (row.catatan.length > MAXCELL) { toast(`Data terlalu besar (${row.catatan.length.toLocaleString('id')} karakter, batas sel ±50.000). Minta Claude meringkas CSS/HTML.`, 'err'); return false; }
  putLocal(row); await saveRec('opsAset', row, msg); return true;
}
async function bulkIg(list, msg) {
  const rows = list.map(toOps); const big = rows.find(r => r.catatan.length > MAXCELL); if (big) { toast('Ada data yang terlalu besar untuk satu sel Sheet', 'err'); return false; }
  rows.forEach(putLocal);
  try { if (isLive()) await call('bulk', {sheet:TABS.opsAset.sheet, records:rows.map(r => toSheet('opsAset', r))}); else persistDemo(); toast(msg); } catch (e) { toast('Gagal menyimpan: ' + e.message, 'err'); return false; }
  return true;
}
const pid = (cid, key) => `ig-${cid}-${key}`;

/* ---------- data kelas (langkah 1) ---------- */
function harga(c) { const b = pj(c.briefData, {}); return (b.kelas && b.kelas.harga) || (b.ecourse && b.ecourse.harga) || ''; }
function classInfo(c) {
  const t = torOfClass(c) || {}, n = narsumOf(c), sd = stratData(c.id);
  return {
    judul:c.judul || '', kategori:(typeof catToType === 'function' && catToType(c.kategori)) || c.kategori || '',
    jadwal:(typeof torTanggal === 'function' && torTanggal(c)) || c.tanggalTeks || '', sesi:+c.sesi || 1,
    tanggalMulai:startOf(c) ? iso(startOf(c)) : '', narsum:(n && n.nama) || c.pembicara || '',
    jabatan:n ? [n.jabatan, n.perusahaan && !/lengkapi/i.test(n.perusahaan) ? n.perusahaan : ''].filter(Boolean).join(', ') : '',
    bidang:(n && n.bidang) || '', foto:sd.fotoNarsum || '', harga:sd.harga || harga(c) || '', link:sd.link || 'lynk.id/pakarify',
    pendahuluan:(t.pendahuluan || []).join(' '), materi:(t.modul || []).map(m => ({judul:m.judul, sub:(m.sub || []).map(s => s.judul)})),
  };
}
function checks(c) {
  const i = classInfo(c);
  return [
    {k:'Judul kelas', ok:!!i.judul, v:i.judul, wajib:true},
    {k:'Jadwal & tanggal kelas', ok:!!(i.jadwal || i.tanggalMulai), v:i.jadwal || i.tanggalMulai, wajib:true},
    {k:'Nama narasumber', ok:!!i.narsum, v:i.narsum, wajib:true},
    {k:'Jabatan / profil narasumber', ok:!!i.jabatan, v:i.jabatan || 'Lengkapi di Database Narasumber', wajib:false},
    {k:'TOR (materi)', ok:i.materi.length > 0, v:i.materi.length ? i.materi.length + ' modul' : 'Belum ada TOR Data. Ambil TOR dulu di menu TOR', wajib:true},
    {k:'Foto narasumber', ok:!!i.foto, v:i.foto || 'Isi link foto di bawah', wajib:false},
    {k:'Harga / early bird', ok:!!i.harga, v:i.harga || 'Isi harga di bawah', wajib:false},
  ];
}
const step1Ok = c => checks(c).every(x => !x.wajib || x.ok);
const step2Ok = c => !!stratData(c.id).siap;
const step3Ok = c => postsOf(c.id).some(r => r.status !== 'Ide');
const unlocked = (c, n) => skipOn(c.id) || n === 1 || (n === 2 && step1Ok(c)) || (n === 3 && step1Ok(c) && step2Ok(c)) || (n === 4 && step1Ok(c) && step2Ok(c) && step3Ok(c));
async function saveStrat(patch) {
  const c = cls(), old = strat(c.id) || {id:pid(c.id, 's'), kelasId:c.id, jenis:'Strategi', key:'s', status:'Draft', d:{}};
  return saveIg({...old, label:'Strategi IG · ' + short(c).slice(0, 60), d:{...old.d, ...patch}});
}

/* ---------- prompt ChatGPT (langkah 2) ---------- */
function promptGpt(c) {
  const i = classInfo(c);
  return `Kamu adalah strategist konten Instagram untuk Pakarify (platform kelas skill online: Geospasial, Carbon & ESG, Data, Kreatif). Gaya konten Pakarify: DATA INSIGHT (angka asli + sumber) yang ujungnya mempromosikan kelas. Alur standar: Hook → Data → Edukasi → Poster kelas + CTA.

Cari data terbaru di internet (berita, laporan resmi, jurnal, situs instansi) supaya angka dan isunya nyata dan relevan dengan tanggal hari ini.

DATA KELAS
- Judul: ${i.judul}
- Track/kategori: ${i.kategori}
- Jadwal: ${i.jadwal}${i.tanggalMulai ? ' (mulai ' + i.tanggalMulai + ')' : ''} · ${i.sesi} sesi live via Zoom
- Narasumber: ${i.narsum}${i.jabatan ? ' — ' + i.jabatan : ''}${i.bidang ? ' (bidang: ' + i.bidang + ')' : ''}
- Harga: ${i.harga || '{{harga}}'} · Link daftar: ${i.link}
- Latar belakang (TOR): ${i.pendahuluan || '-'}
- Materi:
${i.materi.map((m, k) => `  ${k + 1}. ${m.judul}${m.sub.length ? ': ' + m.sub.join('; ') : ''}`).join('\n') || '  (belum ada)'}

TUGAS
1. Isi CAVAC: arah brand, CEP (situasi kapan skill ini dicari), advertised value, angle cerita, lakukan & hindari.
2. Buat 12 ide CAROUSEL, satu per katalog berikut (id wajib sama):
${KATALOG_C.map(k => `   ${k.id} · ${k.nama} [${k.tahap}] (${k.slide} slide): ${k.isi}`).join('\n')}
3. Buat 6 ide REELS, satu per katalog berikut (id & durasi wajib sama, maks 30 detik):
${KATALOG_R.map(k => `   ${k.id} · ${k.nama} · ${k.durasi} detik [${k.tahap}]: ${k.isi}`).join('\n')}
4. Beri setiap ide "skor" 0–100 (kekuatan hook + relevansi CEP + ketersediaan data asli). Pilih 1 carousel dan 1 reels paling direkomendasikan.
5. Susun "alur" posting: 6–8 postingan (campur carousel & reels) dari Reach sampai Conversion, dengan jadwal relatif terhadap tanggal kelas (contoh "H-21", "H-14", "H-3").

${ATURAN}

${ATURAN_REELS}

TEMPLATE VISUAL YANG TERSEDIA (pilih per slide): Cover-Foto, Cover-Gelap, Data-AngkaBesar, Data-Bar, Edukasi-3Langkah, Poster-CTA.

FORMAT JAWABAN
Balas HANYA dengan satu blok kode berlabel pakarify-ig berisi JSON valid (tanpa komentar):
\`\`\`pakarify-ig
{
  "cavac": {"arah": "", "cep": [""], "value": [""], "angle": [""], "lakukan": [""], "hindari": [""]},
  "rekomendasi": {"carousel": "c1", "reels": "r2", "alasan": "1–2 kalimat"},
  "alur": [{"id": "c1", "jadwal": "H-21", "alasan": "kenapa di urutan ini"}],
  "carousel": [
    {"id": "c1", "judul": "judul postingan", "hook": "kalimat cover", "angle": "", "skor": 85,
     "slides": [{"template": "Cover-Foto", "judul": "", "isi": "", "visual": "arahan visual + foto asli yang dicari"}],
     "data": [{"angka": "", "keterangan": "", "sumber": "", "tahun": "", "link": ""}],
     "foto": ["kata kunci pencarian foto asli"],
     "caption": "caption lengkap", "hashtag": ["#tag"], "cta": "satu ajakan"}
  ],
  "reels": [
    {"id": "r1", "judul": "", "durasi": 7, "tujuan": "", "hook": "", "skor": 80,
     "voiceover": "paragraf VO siap tempel ElevenLabs", "teksLayar": ["maks 6 kata"], "adegan": ["arahan visual per adegan"],
     "musik": "mood, genre, BPM, kata kunci audio, catatan volume", "foto": ["kata kunci foto/video asli"],
     "caption": "", "hashtag": ["#tag"], "cta": ""}
  ]
}
\`\`\`
"carousel" berisi TEPAT 12 objek (c1–c12) dan "reels" TEPAT 6 objek (r1–r6).`;
}
function parseGpt(txt) {
  const m = String(txt).match(/```(?:pakarify-ig|json)?\s*([\s\S]*?)```/); const raw = m ? m[1] : txt;
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}'); if (a < 0 || b < 0) throw new Error('JSON tidak ditemukan');
  const j = JSON.parse(raw.slice(a, b + 1));
  if (!Array.isArray(j.carousel) && !Array.isArray(j.reels)) throw new Error('Tidak ada "carousel" atau "reels"');
  j.carousel = j.carousel || []; j.reels = j.reels || []; j.alur = j.alur || []; j.rekomendasi = j.rekomendasi || {};
  return j;
}
async function saveGpt(c, g) {
  const rk = g.rekomendasi || {}, list = [];
  const s = strat(c.id) || {id:pid(c.id, 's'), kelasId:c.id, jenis:'Strategi', key:'s', d:{}};
  list.push({...s, status:'Strategi siap', label:'Strategi IG · ' + short(c).slice(0, 60), d:{...s.d, siap:true, cavac:g.cavac || {}, alur:g.alur, rekomendasi:rk, ditempel:nowIso()}});
  for (const p of [...g.carousel, ...g.reels]) { const k = kOf(p.id); if (!k) continue;
    const old = postRow(c.id, k.id) || {id:pid(c.id, k.id), kelasId:c.id, jenis:k.jenis, key:k.id, status:'Ide', tanggal:'', d:{}};
    list.push({...old, label:`${k.nama} · ${p.judul || ''}`.slice(0, 120), d:{...old.d, gpt:p, rekom:rk.carousel === k.id || rk.reels === k.id}}); }
  return bulkIg(list, `Strategi tersimpan: ${g.carousel.length} carousel, ${g.reels.length} reels`);
}

/* ---------- prompt Claude (langkah 3): hasilnya HTML, dirender website ---------- */
function promptClaude(c, key) {
  const i = classInfo(c), k = kOf(key), p = gptOf(c.id, key) || {id:key, judul:k.nama}, reels = k.jenis === 'Reels', W = 1080, H = reels ? 1920 : 1350;
  return `Buat desain satu postingan Instagram ${reels ? 'REELS (frame cover + adegan)' : 'CAROUSEL'} Pakarify. Kamu TIDAK perlu mengunduh foto, membuat file, atau push ke GitHub. Hasil akhirmu cukup SATU blok kode yang nanti ditempel ke website Pakarify Tools; website yang merender jadi PNG ${W}×${H}.

DATA KELAS
- Judul: ${i.judul}
- Jadwal: ${i.jadwal} · ${i.sesi} sesi live via Zoom
- Narasumber: ${i.narsum}${i.jabatan ? ' — ' + i.jabatan : ''} · foto: ${i.foto ? 'pakai {{FOTO_NARSUM}}' : 'belum ada → avatar inisial (pk-avatar berisi inisial)'}
- Harga: ${i.harga || '{{harga}} (tulis di "catatan")'} · Link daftar: ${i.link}
- Materi utama: ${i.materi.map(m => m.judul).join('; ') || '-'}

BRIEF DARI CHATGPT (katalog ${k.id} · ${k.nama} · tahap ${k.tahap}${reels ? ' · ' + k.durasi + ' detik' : ''})
${JSON.stringify(p, null, 1)}

LANGKAH
1. Upgrade brief: cek setiap angka ke sumber aslinya (perbaiki bila salah atau basi; kalau pembanding persen tidak jelas, tulis apa adanya), tajamkan hook, rapikan caption.
2. Cari FOTO/CITRA ASLI lewat pencarian web dan ambil URL file gambarnya langsung (berakhiran .jpg/.png/.webp), misalnya upload.wikimedia.org, eoimages.gsfc.nasa.gov / science.nasa.gov, images.unsplash.com, images.pexels.com, atau situs instansi. Cukup URL-nya, jangan diunduh. Jangan foto tokoh publik, jangan gambar AI. Kalau foto bukan tahun kejadian, cantumkan tahunnya di label. Catat kredit.
3. Tulis HTML tiap slide memakai KIT di bawah. ${reels ? `Frame 1 = cover/thumbnail Reels, lalu 1 frame per adegan dengan teks layar di zona aman.` : `Slide terakhir = Poster-CTA kelas.`}
4. Balas dengan blok di bawah, lalu 2–4 baris catatan singkat untuk manusia (hal yang perlu dicek). Kalau kamu bisa membuat file, kirim juga JSON yang sama sebagai file ${key}.json supaya bisa diunggah tanpa salin-tempel. Jangan tampilkan gambar di chat.

FORMAT JAWABAN (JSON valid, total maksimal 35.000 karakter, CSS dipakai bersama, tanpa base64)
\`\`\`pakarify-slides
{"id":"${key}","jenis":"${k.jenis}","w":${W},"h":${H},
 "css":".x{...} (opsional, CSS tambahan)",
 "slides":["<section class=\\"pk-slide${reels ? ' pk-reel' : ''}\\">…</section>", "…"],
 "caption":"caption final (125 karakter pertama berdiri sendiri)","hashtag":["#maks5"],
 ${reels ? '"voiceover":"VO final siap tempel ElevenLabs (paragraf, tag emosi [..] boleh, tanpa durasi)","musik":"arahan musik",' : ''}"kredit":["Foto: …"],"sumberData":["…"],"catatan":"hal yang perlu dicek manusia"}
\`\`\`

${KIT_DOC}

GAYA VISUAL (contoh asli: https://aliirawants.github.io/pakarify-tools/assets/ig-ref/01-cover-foto-goodstats.png, 02-data-angkabesar.png, 03-edukasi-3langkah.png, 04-poster-cta.png; buka maksimal 1 hanya kalau perlu)
${TEMPLATES}

BRAND
${BRAND}
${reels ? '\n' + ATURAN_REELS + '\n' : ''}
${ATURAN}

HEMAT TOKEN: jangan merender, mengunduh, atau memeriksa gambar. Pastikan teks muat: judul berblok maks 3 baris × ±18 karakter, isi kartu maks ±25 kata, jangan ada teks di luar ${W}×${H}.`;
}
// JSON dari chat kadang rusak saat disalin (baris baru asli di dalam string, kutip melengkung, terpotong). Perbaiki dulu.
function fixJson(t) {
  let o = '', inS = false, esc2 = false;
  for (const ch of t) {
    if (inS) { if (esc2) { o += ch; esc2 = false; continue; } if (ch === '\\') { o += ch; esc2 = true; continue; } if (ch === '"') { inS = false; o += ch; continue; }
      if (ch === '\n') { o += '\\n'; continue; } if (ch === '\r') continue; if (ch === '\t') { o += '\\t'; continue; } o += ch; continue; }
    if (ch === '"') inS = true; o += ch;
  }
  return o;
}
function parseSlides(txt) {
  txt = String(txt || '').replace(/\u00a0/g, ' ');
  const m = txt.match(/```(?:pakarify-slides|json)?[ \t]*\r?\n([\s\S]*?)```/) || txt.match(/```(?:pakarify-slides|json)?\s*([\s\S]*)$/); const raw = m ? m[1] : txt;
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}'); if (a < 0) throw new Error('Blok pakarify-slides tidak ditemukan');
  if (b < a) throw new Error(`teks terpotong (${raw.length.toLocaleString('id')} karakter, tidak ada penutup "}"). Salin ulang seluruh blok, atau unggah file .json-nya.`);
  const body = raw.slice(a, b + 1); let j;
  try { j = JSON.parse(body); }
  catch (e1) { try { j = JSON.parse(fixJson(body)); } catch (e2) { try { j = JSON.parse(fixJson(body.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'"))); } catch (e3) { throw new Error(/Unterminated|end of JSON|Expected/.test(e1.message) ? `teks yang tertempel terpotong (hanya ${body.length.toLocaleString('id')} karakter). Salin ulang seluruh blok atau unggah file .json-nya.` : e1.message + '. Coba unggah file .json-nya.'); } } }
  if (!Array.isArray(j.slides) || !j.slides.length) throw new Error('"slides" kosong');
  j.w = +j.w || 1080; j.h = +j.h || (j.jenis === 'Reels' ? 1920 : 1350); return j;
}

/* ---------- renderer HTML → PNG (di browser, tanpa server) ---------- */
const BASE = () => location.href.split('#')[0].replace(/[^/]*$/, '');
const PROXY = u => /^https?:\/\//i.test(u) && !u.startsWith(location.origin) && !/wsrv\.nl/.test(u) ? 'https://wsrv.nl/?url=' + encodeURIComponent(u) + '&w=2200&we' : u;
function prepHtml(s, c) {
  const i = classInfo(c);
  return String(s || '').replace(/\{\{LOGO\}\}/g, BASE() + 'assets/pakarify-logo.png').replace(/\{\{FOTO_NARSUM\}\}/g, i.foto || '')
    .replace(/(src\s*=\s*["'])(https?:\/\/[^"']+)/gi, (m, a, u) => a + PROXY(u))
    .replace(/url\(\s*(["']?)(https?:\/\/[^"')]+)\1\s*\)/gi, (m, q, u) => `url("${PROXY(u)}")`);
}
function decorate(html, n, total, reels) {
  const box = document.createElement('div'); box.innerHTML = html; const sec = box.querySelector('section') || box.firstElementChild; if (!sec) return html;
  if (!sec.classList.contains('pk-nologo')) sec.insertAdjacentHTML('afterbegin', `<div class="pk-logo"><img src="${BASE()}assets/pakarify-logo.png" alt=""><span>Pakarify</span></div>`);
  if (!reels && !sec.classList.contains('pk-nofoot')) sec.insertAdjacentHTML('beforeend', `<div class="pk-foot"><span>@pakarify · pakarify.com</span><b>${String(n).padStart(2, '0')}<small>/${String(total).padStart(2, '0')}</small></b></div>`);
  return box.innerHTML;
}
async function renderPng(c, r) {
  const h = r.d.hasil; if (!h) return [];
  const sig = r.id + '|' + JSON.stringify(h).length + '|' + (r.d.hasilAt || ''); if (st.png[r.id] && st.png[r.id].sig === sig) return st.png[r.id].list;
  const reels = r.jenis === 'Reels', W = h.w, H = h.h, N = h.slides.length;
  const doc = `<!doctype html><html><head><meta charset="utf-8"><base href="${BASE()}"><link rel="stylesheet" href="assets/fonts/fonts.css"><style>${KIT_CSS}${prepHtml(h.css || '', c)}</style></head><body>${h.slides.map((s, n) => `<div class="pk-frame" style="width:${W}px;height:${H}px">${decorate(prepHtml(s, c), n + 1, N, reels)}</div>`).join('')}<script src="assets/vendor/html-to-image.js"><\/script></body></html>`;
  const fr = document.createElement('iframe'); fr.style.cssText = `position:fixed;left:-20000px;top:0;width:${W}px;height:${H}px;border:0;opacity:0;pointer-events:none`; fr.srcdoc = doc; document.body.appendChild(fr);
  try {
    await new Promise(ok => fr.onload = ok);
    const w = fr.contentWindow, d = fr.contentDocument; await d.fonts.ready;
    await Promise.all([...d.images].map(im => im.complete ? 0 : new Promise(ok => { im.onload = im.onerror = ok; })));
    await new Promise(ok => setTimeout(ok, 250));
    const list = []; for (const f of d.querySelectorAll('.pk-frame')) { try { list.push(await w.htmlToImage.toPng(f, {width:W, height:H, pixelRatio:1, cacheBust:false, skipAutoScale:true})); } catch (e) { list.push(null); } }
    const bad = [...d.images].filter(im => !im.naturalWidth).length;
    st.png[r.id] = {sig, list, bad}; return list;
  } finally { fr.remove(); }
}

/* ---------- render utama ---------- */
function stepper(c) {
  const L = ['Data kelas', 'Strategi ChatGPT', 'Katalog & prompt Claude', 'Hasil & jadwal'];
  return `<div class="igs-top"><div class="igs-steps">${L.map((l, k) => { const n = k + 1, ok = [step1Ok, step2Ok, step3Ok, () => postsOf(c.id).some(r => r.status === 'Terjadwal')][k](c), lock = !unlocked(c, n);
    return `<button data-igstep="${n}" class="${st.step === n ? 'on' : ''} ${ok ? 'ok' : ''} ${lock ? 'lock' : ''}" ${lock ? 'title="Selesaikan langkah sebelumnya dulu"' : ''}><b>${ok ? '✓' : n}</b>${l}${lock ? ' 🔒' : ''}</button>`; }).join('<i></i>')}</div>
    <button class="btn ${skipOn(c.id) ? 'soft' : 'sec'} sm" data-igskip>${skipOn(c.id) ? 'Kunci aktif lagi' : 'Lewati kunci →'}</button></div>`;
}
function render(host) {
  const c = BF && S.classes.find(x => x.id === BF.cid); if (!c) return;
  if (st.cid !== c.id) { st.cid = c.id; st.step = step2Ok(c) ? (step3Ok(c) ? 4 : 3) : (step1Ok(c) ? 2 : 1); }
  if (!unlocked(c, st.step)) st.step = 1;
  host.innerHTML = `<div class="igs">${stepper(c)}${[s1, s2, s3, s4][st.step - 1](c)}</div>`;
  if (st.step === 4) paintResults(c);
}
function s1(c) {
  const ch = checks(c), ok = step1Ok(c), i = classInfo(c);
  return `<div class="igs-card"><h3>1 · Data kelas</h3><p class="muted">Semua prompt diambil dari data ini. Yang wajib harus terisi sebelum lanjut.</p>
  <div class="igs-chk">${ch.map(x => `<div class="${x.ok ? 'ok' : x.wajib ? 'bad' : 'warn'}"><b>${x.ok ? '✓' : x.wajib ? '✕' : '!'}</b><span>${esc(x.k)}${x.wajib ? '' : ' <em>(opsional)</em>'}</span><small>${esc(x.v)}</small></div>`).join('')}</div>
  <div class="igs-form">
    <label>Link foto narasumber<input data-igf="fotoNarsum" value="${esc(i.foto)}" placeholder="https://… (link gambar langsung)"></label>
    <label>Harga / early bird<input data-igf="harga" value="${esc(i.harga)}" placeholder="Rp149.000 (early bird s.d. H-7)"></label>
    <label>Link daftar<input data-igf="link" value="${esc(i.link)}" placeholder="lynk.id/pakarify"></label>
  </div>
  <div class="igs-foot"><span class="muted">${ok ? 'Data wajib lengkap.' : 'Lengkapi data wajib dulu, atau tekan "Lewati kunci" di kanan atas.'}</span><button class="btn pri" data-igstep="2" ${unlocked(c, 2) ? '' : 'disabled'}>Lanjut ke Strategi →</button></div></div>`;
}
function s2(c) {
  const sd = stratData(c.id), n = postsOf(c.id).length;
  return `<div class="igs-card"><h3>2 · Strategi dari ChatGPT</h3><p class="muted">Salin prompt → tempel di ChatGPT (nyalakan pencarian web) → tempel jawabannya di sini → Simpan. Hasilnya: CAVAC, 12 ide carousel, 6 ide reels, caption, voiceover, arahan musik, dan alur posting.</p>
  <div class="igs-row"><button class="btn pri" data-igcopy="gpt">Salin prompt ChatGPT</button><button class="btn sec" data-igview="gpt">Lihat prompt</button></div>
  <textarea class="igs-ta" id="igsPaste" placeholder="Tempel jawaban ChatGPT di sini (blok \`\`\`pakarify-ig … \`\`\`)"></textarea>
  <div class="igs-row"><button class="btn soft" data-igsave="gpt">Simpan hasil</button>${sd.siap ? `<span class="igs-ok">✓ Strategi tersimpan · ${n} ide</span>` : ''}</div></div>
  ${sd.siap ? cavacBox(sd.cavac || {}) + `<div class="igs-foot"><span></span><button class="btn pri" data-igstep="3">Lanjut ke Katalog →</button></div>` : ''}`;
}
function cavacBox(cv) {
  const li = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  return `<div class="igs-card"><h3>CAVAC ringkas</h3><div class="igs-cavac">
    <div><b>Arah brand</b><p>${esc(cv.arah || '')}</p></div><div><b>CEP</b><ul>${li(cv.cep)}</ul></div><div><b>Advertised value</b><ul>${li(cv.value)}</ul></div><div><b>Angle</b><ul>${li(cv.angle)}</ul></div>
    <div class="g"><b>Lakukan</b><ul>${li(cv.lakukan)}</ul></div><div class="r"><b>Hindari</b><ul>${li(cv.hindari)}</ul></div></div></div>`;
}
function s3(c) {
  const sd = stratData(c.id), rk = sd.rekomendasi || {}, alur = sd.alur || [];
  const items = ALL_K.filter(k => st.filter === 'Semua' || st.filter === k.jenis || st.filter === k.tahap);
  const rec = [rk.carousel, rk.reels].filter(Boolean);
  return `<div class="igs-card"><h3>Alur posting yang disarankan</h3>${alur.length ? `<div class="igs-flow">${alur.map((a, n) => { const k = kOf(a.id) || {}; return `<button data-igdet="${esc(a.id)}" style="--tc:${TAHAP[k.tahap] || '#5B2BE0'}"><small>${esc(a.jadwal || 'Langkah ' + (n + 1))}</small><b>${esc(k.nama || a.id)}</b><span>${esc(k.jenis || '')} · ${esc(k.tahap || '')}</span></button>`; }).join('<i>→</i>')}</div>` : '<p class="muted">Belum ada alur. Tempel hasil ChatGPT di langkah 2.</p>'}
   ${rec.length ? `<div class="igs-rec">⭐ <b>Most recommended:</b> ${rec.map(id => esc((kOf(id) || {}).nama || id) + ' (' + esc((kOf(id) || {}).jenis || '') + ')').join(' · ')}${rk.alasan ? ` — <span>${esc(rk.alasan)}</span>` : ''}</div>` : ''}</div>
  <div class="igs-filter">${['Semua', 'Carousel', 'Reels', ...Object.keys(TAHAP)].map(f => `<button data-igfil="${f}" aria-pressed="${st.filter === f}">${f}</button>`).join('')}</div>
  <div class="igs-grid">${items.map(k => card(c, k, rec)).join('')}</div>`;
}
const STCLS = s => ({'Ide':'', 'Prompt Claude disalin':'w', 'Siap posting':'ok', 'Terjadwal':'sch'}[s] || '');
function card(c, k, rec) {
  const r = postRow(c.id, k.id), p = (r && r.d.gpt) || {}, status = r ? r.status : 'Belum ada ide', star = rec.includes(k.id);
  return `<div class="igs-k ${star ? 'star' : ''}" style="--tc:${TAHAP[k.tahap]}">
    <div class="igs-kh"><span class="igs-tag">${k.tahap}</span><span class="igs-jn">${k.jenis === 'Reels' ? '▶ Reels · ' + k.durasi + ' dtk' : 'Carousel · ' + k.slide + ' slide'}</span>${star ? '<span class="igs-star">⭐ Rekomendasi</span>' : ''}</div>
    <h4>${esc(k.nama)}</h4><p class="igs-jd">${esc(p.judul || k.isi)}</p>${p.hook ? `<p class="igs-hk">“${esc(p.hook)}”</p>` : ''}
    <div class="igs-kf"><span class="igs-st ${STCLS(status)}">${esc(status)}${r && r.tanggal ? ' · ' + esc(r.tanggal) : ''}</span>${p.skor ? `<span class="igs-sk">skor ${esc(p.skor)}</span>` : ''}</div>
    <div class="igs-row"><button class="btn sec sm" data-igdet="${k.id}" ${p.id ? '' : 'disabled'}>Detail</button><button class="btn pri sm" data-igcopy="claude:${k.id}" ${p.id || skipOn(c.id) ? '' : 'disabled'}>Salin prompt Claude</button>${r && r.status !== 'Ide' ? `<button class="btn soft sm" data-igpaste="${k.id}">${r.d.hasil ? 'Lihat hasil' : 'Tempel hasil Claude'}</button>` : ''}</div></div>`;
}
const capText = p => [p.caption || '', (p.hashtag || []).join(' ')].filter(Boolean).join('\n\n');
function detail(c, key) {
  const k = kOf(key), p = gptOf(c.id, key); if (!p) return toast('Belum ada ide untuk katalog ini', 'err');
  const li = a => (a || []).map(x => `<li>${esc(typeof x === 'string' ? x : JSON.stringify(x))}</li>`).join('');
  let b = `<p><b>Hook:</b> ${esc(p.hook || '')}</p>${p.angle || p.tujuan ? `<p><b>${p.tujuan ? 'Tujuan' : 'Angle'}:</b> ${esc(p.tujuan || p.angle)}</p>` : ''}`;
  if (k.jenis === 'Carousel') b += `<h4>Slide</h4><ol class="igs-sl">${(p.slides || []).map(s => `<li><small>${esc(s.template || '')}</small><b>${esc(s.judul || '')}</b><p>${esc(s.isi || '')}</p><em>Visual: ${esc(s.visual || '')}</em></li>`).join('')}</ol>`;
  else b += `<h4>Voiceover <button class="btn soft sm" data-igcopy="vo:${key}">Salin voiceover</button></h4><pre class="igs-vo">${esc(p.voiceover || '')}</pre>
    <h4>Teks layar</h4><ul>${li(p.teksLayar)}</ul><h4>Adegan</h4><ol>${li(p.adegan)}</ol><h4>Musik</h4><p>${esc(p.musik || '')}</p>`;
  if ((p.data || []).length) b += `<h4>Data & sumber</h4><ul>${(p.data || []).map(d => `<li><b>${esc(d.angka)}</b> ${esc(d.keterangan)} · <i>${esc([d.sumber, d.tahun].filter(Boolean).join(', '))}</i>${d.link ? ` <a href="${esc(d.link)}" target="_blank" rel="noopener">link</a>` : ''}</li>`).join('')}</ul>`;
  if ((p.foto || []).length) b += `<h4>Foto asli yang dicari</h4><ul>${li(p.foto)}</ul>`;
  b += `<h4>Caption <button class="btn soft sm" data-igcopy="cap:${key}">Salin caption</button></h4><pre class="igs-vo">${esc(capText(p))}</pre>`;
  openModal(`<div class="mh"><div><h3>${esc(k.nama)} · ${esc(p.judul || '')}</h3><p>${k.jenis} · ${k.tahap}${p.skor ? ' · skor ' + esc(p.skor) : ''}</p></div><button class="icon-btn" data-mclose aria-label="Tutup">×</button></div><div class="mb igs-det">${b}</div><div class="mf"><button class="btn sec" data-mclose>Tutup</button><button class="btn pri" data-igcopy="claude:${key}">Salin prompt Claude</button></div>`);
  $('#mbox').classList.add('wide');
}

/* ---------- langkah 4: tempel hasil Claude → preview ala Instagram ---------- */
function s4(c) {
  const posts = postsOf(c.id).filter(r => r.status !== 'Ide');
  if (!posts.length) return `<div class="igs-card empty"><h4>Belum ada postingan yang diproses</h4><p>Pilih katalog di langkah 3 lalu tekan "Salin prompt Claude".</p></div>`;
  return `<div class="igs-card"><h3 style="margin:0">4 · Hasil & jadwal</h3><p class="muted" style="margin:4px 0 0">Tempel jawaban Claude di kartu postingan. Website merender slide jadi PNG ukuran asli; tidak ada yang perlu di-push atau diunggah.</p></div>
  <div class="igs-res">${posts.map(r => `<div class="igs-post" id="box-${esc(r.id)}">${postCard(c, r)}</div>`).join('')}</div>`;
}
function postCard(c, r) {
  const k = kOf(r.key) || {}, h = r.d.hasil, head = `<div class="igs-ph"><img src="assets/pakarify-logo.png" alt=""><b>pakarify</b><span>${esc(k.jenis || '')} · ${esc(k.nama || '')}</span></div>`;
  if (!h) return `${head}<div class="igs-wait"><b>Tempel jawaban Claude</b><p>Blok \`\`\`pakarify-slides … \`\`\` dari Claude.</p><textarea class="igs-ta" data-igpastebox="${esc(r.id)}" placeholder="Tempel di sini"></textarea><label class="btn ghost sm igs-file">atau unggah file .json / .txt<input type="file" accept=".json,.txt,.md,application/json,text/plain" data-igfile="${esc(r.id)}" hidden></label><div class="igs-row" style="justify-content:center"><button class="btn pri sm" data-igsavehasil="${esc(r.id)}">Simpan & render</button><button class="btn sec sm" data-igcopy="claude:${esc(r.key)}">Salin prompt Claude lagi</button></div></div>`;
  const P = st.png[r.id], n = st.slide[r.id] || 0, N = h.slides.length, reels = r.jenis === 'Reels', img = P && P.list[n];
  const cap = h.caption ? [h.caption, (h.hashtag || []).join(' ')].filter(Boolean).join('\n\n') : capText(r.d.gpt || {});
  return `${head}<div class="igs-media ${reels ? 'v' : ''}">${img ? `<img src="${img}" alt="Slide ${n + 1}">` : `<div class="igs-load">${P ? 'Slide ini gagal dirender' : 'Merender slide…'}</div>`}${N > 1 ? `<button class="nv l" data-igsl="${esc(r.id)}|-1" aria-label="Sebelumnya">‹</button><button class="nv r" data-igsl="${esc(r.id)}|1" aria-label="Berikutnya">›</button><span class="ct">${n + 1}/${N}</span>` : ''}</div>
  ${N > 1 ? `<div class="igs-dots">${h.slides.map((_, j) => `<i class="${j === n ? 'on' : ''}"></i>`).join('')}</div>` : ''}
  <div class="igs-act"><span>♡</span><span>💬</span><span>➤</span><span style="margin-left:auto">🔖</span></div>
  <div class="igs-cap"><b>pakarify</b> ${esc(cap)}</div>
  <div class="igs-row wrap"><button class="btn soft sm" data-igcopy="capm:${esc(r.id)}">Salin caption</button>${h.voiceover ? `<button class="btn soft sm" data-igcopy="vom:${esc(r.id)}">Salin voiceover</button>` : ''}<button class="btn sec sm" data-igdl1="${esc(r.id)}" ${img ? '' : 'disabled'}>Unduh slide ini</button><button class="btn sec sm" data-igdl="${esc(r.id)}" ${P ? '' : 'disabled'}>Unduh semua</button><button class="btn ghost sm" data-igredo="${esc(r.id)}">Ganti hasil</button></div>
  ${P && P.bad ? `<p class="igs-note bad">${P.bad} foto tidak termuat (link mati/diblokir). Minta Claude mengganti URL fotonya.</p>` : ''}
  ${(h.kredit || []).length || h.catatan || h.musik ? `<p class="igs-note">${(h.kredit || []).map(esc).join(' · ')}${h.musik ? `<br><b>Musik:</b> ${esc(h.musik)}` : ''}${h.catatan ? `<br><b>Cek:</b> ${esc(h.catatan)}` : ''}</p>` : ''}
  ${sched(r)}`;
}
async function paintResults(c) {
  for (const r of postsOf(c.id).filter(x => x.status !== 'Ide' && x.d.hasil)) {
    if (st.busy[r.id]) continue; st.busy[r.id] = true;
    try { await renderPng(c, r); } catch (e) { console.warn(e); st.png[r.id] = {sig:'x', list:[], bad:0}; }
    st.busy[r.id] = false; const box = document.getElementById('box-' + r.id); if (box) box.innerHTML = postCard(c, rowsOf(c.id).find(x => x.id === r.id));
  }
}
function sched(r) {
  return `<div class="igs-sched"><b>Agendakan posting</b><input type="date" data-igdate="${esc(r.id)}" value="${esc(r.tanggal)}"><input type="time" data-igtime="${esc(r.id)}" value="${esc(r.d.jam || '19:00')}"><button class="btn pri sm" data-igsch="${esc(r.id)}">${r.tanggal ? 'Ubah jadwal' : 'Simpan jadwal'}</button>${r.tanggal ? `<span class="igs-ok">✓ ${esc(r.status)} ${esc(r.tanggal)}</span>` : ''}</div>`;
}
async function schedule(c, id) {
  const r = rowsOf(c.id).find(x => x.id === id), d = $(`[data-igdate="${id}"]`).value, jam = $(`[data-igtime="${id}"]`).value || '19:00';
  if (!r || !d) return toast('Pilih tanggal dulu', 'err'); const k = kOf(r.key) || {};
  await saveIg({...r, tanggal:d, status:'Terjadwal', label:r.raw.label, d:{...r.d, jam}});
  const ag = {id:'ag-' + r.id, judul:`Posting IG · ${k.nama || r.key} · ${short(c)}`.slice(0, 120), tanggal:d, mulai:jam, selesai:'', jenis:'Konten & desain', kelasId:c.id, kelas:short(c), lokasi:'Instagram @pakarify', catatan:`${r.jenis} ${k.nama || ''}. Buka Design > Instagram untuk unduh slide.`, ulang:'', sampai:'', lewati:'', status:'', oleh:'Ali', dibuat:nowIso()};
  const i = S.agenda.findIndex(a => a.id === ag.id), fx = typeof fixAgenda === 'function' ? fixAgenda(ag) : ag; if (i < 0) S.agenda.push(fx); else S.agenda[i] = fx;
  await saveRec('agenda', ag, 'Diagendakan ' + d + ' · masuk Agenda Tim & Kalender'); renderBrief();
}
function dl(url, name) { const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }

/* ---------- kalender posting ---------- */
function calendar(host) {
  const base = st.calM || new Date(today0().getFullYear(), today0().getMonth(), 1); st.calM = base;
  const y = base.getFullYear(), mo = base.getMonth(), off = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
  const posts = igAll().map(igOf).filter(r => r.jenis !== 'Strategi' && r.tanggal), nm = id => short(S.classes.find(c => c.id === id));
  const by = {}; posts.forEach(r => { (by[r.tanggal] = by[r.tanggal] || []).push(r); });
  let cells = ''; for (let k = 0; k < off; k++) cells += '<div class="e"></div>';
  for (let d = 1; d <= days; d++) { const key = iso(new Date(y, mo, d)), L = by[key] || [];
    cells += `<div class="${key === iso(today0()) ? 'td' : ''}"><span class="n">${d}</span>${L.map(r => { const k = kOf(r.key) || {}; return `<button data-igopen="${esc(r.kelasId)}" style="--tc:${TAHAP[k.tahap] || '#5B2BE0'}" title="${esc(nm(r.kelasId))}"><b>${r.jenis === 'Reels' ? '▶' : '▦'} ${esc(k.nama || r.key)}</b><span>${esc((r.d.jam || '') + ' ' + nm(r.kelasId).slice(0, 26))}</span></button>`; }).join('')}</div>`; }
  const up = posts.filter(r => r.tanggal >= iso(today0())).sort((a, b) => a.tanggal.localeCompare(b.tanggal)).slice(0, 8);
  host.innerHTML = `<div class="igs"><div class="igs-card"><div class="igs-row" style="justify-content:space-between;margin:0"><div><h3 style="margin:0">Kalender posting Instagram</h3><p class="muted" style="margin:4px 0 0">Semua kelas. Jadwal dibuat dari "Agendakan posting" di tab Instagram dan ikut masuk Agenda Tim.</p></div>
    <div class="igs-row" style="margin:0"><button class="btn sec sm" data-igcal="-1">‹</button><b>${BULAN[mo]} ${y}</b><button class="btn sec sm" data-igcal="1">›</button></div></div>
    <div class="igs-cal">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(h => `<div class="h">${h}</div>`).join('')}${cells}</div></div>
    <div class="igs-card"><h3>Berikutnya</h3>${up.length ? `<ul class="igs-up">${up.map(r => `<li><b>${esc(r.tanggal)}</b> ${esc(r.d.jam || '')} · ${esc(r.jenis)} ${esc((kOf(r.key) || {}).nama || '')} · <span class="muted">${esc(nm(r.kelasId))}</span> <button class="btn ghost sm" data-igopen="${esc(r.kelasId)}">Buka</button></li>`).join('')}</ul>` : '<p class="muted">Belum ada postingan terjadwal.</p>'}
    <div class="igs-leg">${Object.entries(TAHAP).map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div></div></div>`;
}

/* ---------- event ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-igstep],[data-igskip],[data-igcopy],[data-igview],[data-igsave],[data-igfil],[data-igdet],[data-igpaste],[data-igsavehasil],[data-igredo],[data-igsl],[data-igdl],[data-igdl1],[data-igsch],[data-igcal],[data-igopen]');
  if (!t) return; const d = t.dataset;
  if (d.igcal) { st.calM = new Date(st.calM.getFullYear(), st.calM.getMonth() + +d.igcal, 1); return renderBrief(); }
  if (d.igopen) { window.BF_PEND = 'ig'; st.cid = null; bfOpen(d.igopen, 'ig'); st.step = 4; return renderBrief(); }
  const c = cls(); if (!c) return;
  if (d.igstep) { const n = +d.igstep; if (!unlocked(c, n)) return toast('Selesaikan langkah sebelumnya, atau tekan "Lewati kunci →"', 'info'); st.step = n; return renderBrief(); }
  if ('igskip' in d) { store.set('pkt-igskip-' + c.id, !skipOn(c.id)); return renderBrief(); }
  if (d.igfil) { st.filter = d.igfil; return renderBrief(); }
  if (d.igdet) return detail(c, d.igdet);
  if (d.igpaste) { closeModal(); st.step = 4; renderBrief(); setTimeout(() => { const b = document.getElementById('box-' + pid(c.id, d.igpaste)); if (b) b.scrollIntoView({behavior:'smooth', block:'center'}); }, 80); return; }
  if (d.igview === 'gpt') { openModal(`<div class="mh"><div><h3>Prompt ChatGPT</h3></div><button class="icon-btn" data-mclose aria-label="Tutup">×</button></div><div class="mb"><pre class="igs-vo" style="max-height:60vh">${esc(promptGpt(c))}</pre></div><div class="mf"><button class="btn pri" data-igcopy="gpt">Salin</button></div>`); $('#mbox').classList.add('wide'); return; }
  if (d.igsave === 'gpt') {
    const v = $('#igsPaste').value.trim(); if (!v) return toast('Tempel jawaban ChatGPT dulu', 'err');
    let g; try { g = parseGpt(v); } catch (er) { return toast('Gagal membaca JSON: ' + er.message, 'err'); }
    if (await saveGpt(c, g)) { st.step = 3; renderBrief(); } return;
  }
  if (d.igsavehasil) {
    const r = rowsOf(c.id).find(x => x.id === d.igsavehasil), v = (document.querySelector(`[data-igpastebox="${d.igsavehasil}"]`) || {}).value || '';
    let h; try { h = parseSlides(v); } catch (er) { return toast('Gagal membaca hasil Claude: ' + er.message, 'err'); }
    if (await saveIg({...r, status:r.status === 'Terjadwal' ? 'Terjadwal' : 'Siap posting', label:r.raw.label, d:{...r.d, hasil:h, hasilAt:Date.now()}}, 'Hasil Claude tersimpan, merender slide…')) { delete st.png[r.id]; st.slide[r.id] = 0; renderBrief(); } return;
  }
  if (d.igredo) { const r = rowsOf(c.id).find(x => x.id === d.igredo); if (!r || !confirm('Ganti hasil Claude untuk postingan ini?')) return; const dd = {...r.d}; delete dd.hasil; await saveIg({...r, label:r.raw.label, d:dd}); delete st.png[r.id]; return renderBrief(); }
  if (d.igcopy) {
    const [what, key] = d.igcopy.split(':');
    if (what === 'gpt') return copy(promptGpt(c), 'Prompt disalin. Tempel di ChatGPT.');
    if (what === 'claude') { await copy(promptClaude(c, key), 'Prompt Claude disalin. Tempel di Claude, lalu tempel jawabannya di kartu postingan.'); const r = postRow(c.id, key);
      if (!r) { const k = kOf(key); await saveIg({id:pid(c.id, key), kelasId:c.id, jenis:k.jenis, key, status:'Prompt Claude disalin', label:k.nama, d:{}}); }
      else if (r.status === 'Ide') await saveIg({...r, status:'Prompt Claude disalin', label:r.raw.label});
      return renderBrief(); }
    if (what === 'vo') return copy((gptOf(c.id, key) || {}).voiceover || '', 'Voiceover disalin. Tempel di ElevenLabs.');
    if (what === 'cap') return copy(capText(gptOf(c.id, key) || {}), 'Caption disalin');
    const r = rowsOf(c.id).find(x => x.id === key), h = (r && r.d.hasil) || {};
    if (what === 'vom') return copy(h.voiceover || (r.d.gpt || {}).voiceover || '', 'Voiceover disalin. Tempel di ElevenLabs.');
    if (what === 'capm') return copy(h.caption ? [h.caption, (h.hashtag || []).join(' ')].filter(Boolean).join('\n\n') : capText(r.d.gpt || {}), 'Caption disalin');
  }
  if (d.igsl) { const [id, dir] = d.igsl.split('|'), r = rowsOf(c.id).find(x => x.id === id); if (!r || !r.d.hasil) return; const L = r.d.hasil.slides.length; st.slide[id] = ((st.slide[id] || 0) + +dir + L) % L; const box = document.getElementById('box-' + id); if (box) box.innerHTML = postCard(c, r); return; }
  if (d.igdl1 || d.igdl) { const id = d.igdl1 || d.igdl, r = rowsOf(c.id).find(x => x.id === id), P = st.png[id]; if (!r || !P) return; const base = `${slug(short(c)).slice(0, 30)}-${r.key}`;
    if (d.igdl1) { const n = st.slide[id] || 0; return P.list[n] && dl(P.list[n], `${base}-${String(n + 1).padStart(2, '0')}.png`); }
    for (let n = 0; n < P.list.length; n++) { if (P.list[n]) { dl(P.list[n], `${base}-${String(n + 1).padStart(2, '0')}.png`); await new Promise(ok => setTimeout(ok, 350)); } }
    return toast(P.list.filter(Boolean).length + ' PNG diunduh (izinkan unduhan ganda jika browser bertanya)'); }
  if (d.igsch) return schedule(c, d.igsch);
});
document.addEventListener('change', e => {
  const fi = e.target.closest('[data-igfile]'); if (fi && fi.files[0]) { fi.files[0].text().then(t => { const box = document.querySelector(`[data-igpastebox="${fi.dataset.igfile}"]`); if (box) { box.value = t; const b = document.querySelector(`[data-igsavehasil="${fi.dataset.igfile}"]`); if (b) b.click(); } }); return; }
  const t = e.target.closest('[data-igf]'); if (!t || !cls()) return;
  saveStrat({[t.dataset.igf]:t.value.trim()}).then(() => renderBrief());
});
/* ---------- gaya ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
.igs{display:grid;gap:16px;margin-top:6px}
.igs .muted{color:var(--ink3)}
.igs-top{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap;background:#fff;border-radius:18px;padding:10px 12px;box-shadow:0 1px 0 var(--line)}
.igs-steps{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.igs-steps>i{width:18px;height:2px;background:var(--line2)}
.igs-steps button{display:flex;align-items:center;gap:8px;border:0;background:var(--bg3,#F1F4FA);border-radius:999px;padding:7px 14px 7px 7px;font-weight:700;font-size:13px;color:var(--ink2);cursor:pointer}
.igs-steps button b{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#fff;font-size:12px}
.igs-steps button.on{background:#5B2BE0;color:#fff}.igs-steps button.on b{color:#5B2BE0}
.igs-steps button.ok b{background:#16A34A;color:#fff}.igs-steps button.lock{opacity:.55}
.igs-card{background:#fff;border-radius:20px;padding:20px 22px;box-shadow:0 10px 30px rgba(20,15,58,.06)}
.igs-card h3{margin:0 0 4px;font-size:18px;color:#140F3A}.igs-card.empty{text-align:center;padding:40px}
.igs-chk{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin:14px 0}
.igs-chk>div{display:grid;grid-template-columns:26px 1fr;gap:2px 8px;border-radius:14px;padding:10px 12px;background:#F7F5FF}
.igs-chk b{grid-row:span 2;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:12px}
.igs-chk .ok b{background:#16A34A}.igs-chk .bad{background:#FFF1F3}.igs-chk .bad b{background:#E8336B}.igs-chk .warn b{background:#E0A800}
.igs-chk span{font-weight:700;font-size:13px}.igs-chk em{font-weight:500;color:var(--ink3)}.igs-chk small{color:var(--ink2);font-size:12px;overflow-wrap:anywhere}
.igs-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.igs-form label{display:grid;gap:5px;font-size:12px;font-weight:700;color:var(--ink2)}
.igs-form input,.igs-sched input{border:1.5px solid var(--line2);border-radius:10px;padding:8px 10px;font-size:13px}
.igs-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:16px;flex-wrap:wrap}
.igs-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}
.igs-ta{width:100%;min-height:140px;border:1.5px dashed var(--line2);border-radius:14px;padding:12px;font:12px/1.5 ui-monospace,monospace;margin-top:12px;box-sizing:border-box}
.igs-ok{color:#16A34A;font-weight:700;font-size:13px}
.igs-cavac{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:10px}
.igs-cavac>div{background:#F0EDFB;border-radius:14px;padding:12px;font-size:13px}.igs-cavac .g{background:#E9F9EF;grid-column:span 2}.igs-cavac .r{background:#FFF0F2;grid-column:span 2}
.igs-cavac ul{margin:6px 0 0;padding-left:18px}.igs-cavac p{margin:6px 0 0}
.igs-flow{display:flex;align-items:stretch;gap:6px;overflow-x:auto;padding:10px 2px}.igs-flow>i{align-self:center;color:var(--ink3);font-style:normal}
.igs-flow button{min-width:150px;text-align:left;border:0;border-top:4px solid var(--tc);background:#F7F5FF;border-radius:12px;padding:10px;display:grid;gap:2px;cursor:pointer}
.igs-flow small{color:var(--tc);font-weight:800}.igs-flow span{font-size:11px;color:var(--ink3)}
.igs-rec{background:#FFF7DB;border-radius:12px;padding:10px 12px;font-size:13px;margin-top:6px}.igs-rec span{color:var(--ink2)}
.igs-filter{display:flex;gap:6px;flex-wrap:wrap}.igs-filter button{border:1.5px solid var(--line2);background:#fff;border-radius:999px;padding:6px 12px;font-weight:700;font-size:12.5px;cursor:pointer}
.igs-filter button[aria-pressed=true]{background:#140F3A;color:#fff;border-color:#140F3A}
.igs-kh{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:11px;font-weight:800;line-height:1.2}
.igs-tag{display:inline-block;background:var(--tc);color:#fff;border-radius:999px;padding:3px 9px;white-space:nowrap}.igs-jn{color:var(--ink2);white-space:nowrap}.igs-star{background:#FFC83D;color:#140F3A;border-radius:999px;padding:3px 9px;white-space:nowrap}
.igs-k h4{margin:10px 0 4px;font-size:16px;color:#140F3A}.igs-jd{margin:0;font-size:13px;color:var(--ink2)}.igs-hk{margin:8px 0 0;font-size:13px;font-weight:600;color:#5B2BE0}
.igs-kf{display:flex;gap:8px;align-items:center;justify-content:flex-start;margin-top:auto;padding-top:12px;font-size:12px}
.igs-st{display:inline-block;background:#F1F4FA;color:var(--ink2);border-radius:999px;padding:3px 10px;font-weight:700}.igs-st.w{background:#FFF7DB;color:#8A6200}.igs-st.ok{background:#DCFCE7;color:#166534}.igs-st.sch{background:#E0E7FF;color:#3730A3}.igs-sk{color:var(--ink3)}
.igs-k .igs-row{margin-top:10px}.igs-note.bad{color:#B91C1C}
.igs-file{display:inline-flex;margin-top:6px;cursor:pointer}.igs-wait .igs-ta{min-height:110px;background:#fff}
.igs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px}
.igs-k{background:#fff;border-radius:18px;padding:16px;box-shadow:0 6px 20px rgba(20,15,58,.06);border-top:5px solid var(--tc);display:flex;flex-direction:column}
.igs-k.star{box-shadow:0 0 0 2px #FFC83D,0 6px 20px rgba(20,15,58,.08)}
.igs-det h4{margin:16px 0 6px;display:flex;gap:8px;align-items:center}.igs-sl{padding-left:20px}.igs-sl li{margin-bottom:10px}.igs-sl small{color:#5B2BE0;font-weight:800;display:block}.igs-sl p{margin:2px 0}.igs-sl em{font-size:12px;color:var(--ink3)}
.igs-vo{white-space:pre-wrap;background:#F7F5FF;border-radius:12px;padding:12px;font:13px/1.6 var(--f);max-height:320px;overflow:auto;margin:0}
.igs-res{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,420px));gap:18px}
.igs-post{background:#fff;border-radius:16px;box-shadow:0 10px 30px rgba(20,15,58,.08);overflow:hidden;padding-bottom:12px}
.igs-load{padding:30px;text-align:center;color:var(--ink3)}
.igs-ph{display:flex;align-items:center;gap:8px;padding:10px 12px}.igs-ph img{width:32px;height:32px;border-radius:50%;object-fit:contain;background:#F7F5FF;padding:3px}.igs-ph span{margin-left:auto;font-size:11px;color:var(--ink3)}
.igs-media{position:relative;aspect-ratio:4/5;background:#111}.igs-media.v{aspect-ratio:9/16}
.igs-media img,.igs-media video{width:100%;height:100%;object-fit:cover;display:block}
.igs-media .nv{position:absolute;top:50%;transform:translateY(-50%);width:30px;height:30px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font-size:20px;line-height:1;cursor:pointer}.nv.l{left:8px}.nv.r{right:8px}
.igs-media .ct{position:absolute;top:10px;right:10px;background:rgba(0,0,0,.6);color:#fff;border-radius:999px;padding:2px 8px;font-size:12px}
.igs-dots{display:flex;justify-content:center;gap:4px;padding:8px}.igs-dots i{width:6px;height:6px;border-radius:50%;background:#D3DDEC}.igs-dots i.on{background:#2563EB}
.igs-act{display:flex;gap:14px;padding:2px 12px;font-size:20px}
.igs-cap{padding:6px 12px;font-size:13px;white-space:pre-wrap;max-height:160px;overflow:auto}
.igs-post .igs-row{padding:0 12px}.igs-note{font-size:11.5px;color:var(--ink3);padding:0 12px}
.igs-wait{margin:0 12px;padding:30px 14px;text-align:center;background:#F7F5FF;border-radius:14px}.igs-wait p{font-size:12px}
.igs-sched{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 12px 0;padding:10px;border-radius:12px;background:#F0EDFB;font-size:13px}
.igs-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:14px}
.igs-cal>div{min-height:92px;background:#F7F5FF;border-radius:10px;padding:6px;display:flex;flex-direction:column;gap:4px}.igs-cal>.h{min-height:0;background:none;font-weight:800;font-size:12px;color:var(--ink3);text-align:center}
.igs-cal>.e{background:none}.igs-cal>.td{box-shadow:inset 0 0 0 2px #5B2BE0}.igs-cal .n{font-weight:800;font-size:12px}
.igs-cal button{border:0;border-left:4px solid var(--tc);background:#fff;border-radius:6px;padding:4px 6px;text-align:left;display:grid;font-size:11px;cursor:pointer}.igs-cal button span{color:var(--ink3)}
.igs-up{list-style:none;padding:0;margin:8px 0}.igs-up li{padding:6px 0;border-bottom:1px solid var(--line);font-size:13px}
.igs-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;margin-top:8px}.igs-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px}
@media(max-width:760px){.igs-cavac{grid-template-columns:1fr 1fr}.igs-cal>div{min-height:64px}}
</style>`);

window.IGS = {render, calendar, KATALOG_C, KATALOG_R, promptGpt, promptClaude, parseGpt, parseSlides, KIT_CSS};
if (typeof renderBrief === 'function' && document.querySelector('#v-brief') && !document.querySelector('#v-brief').hidden) renderBrief();
})();
