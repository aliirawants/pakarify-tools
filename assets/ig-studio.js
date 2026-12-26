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
const TAHAP = {Reach:'#33C4F0', Problem:'#E8336B', Education:'#5B2BE0', Proof:'#E0A800', Trust:'#8B6CFF', Conversion:'#140F3A', Custom:'#16A34A'};
const KATALOG_C = [
  {id:'c1', nama:'Data Insight', tahap:'Reach', slide:'5', tpl:'cover-photo → big-numbers / bar-rank / donut → kpi atau satellite → steps → poster', isi:'Angka nyata yang sedang relevan (gaya GoodStats), lalu dikaitkan ke skill kelas.'},
  {id:'c2', nama:'Mitos vs Fakta', tahap:'Reach', slide:'5', tpl:'news → myth-fact ×2–3 → poster', isi:'Anggapan keliru seputar topik kelas, dibantah dengan fakta dan sumber.'},
  {id:'c3', nama:'Berita / Tren Terkini', tahap:'Reach', slide:'5', tpl:'news → sandwich → two-photo / icon-list → statement → poster', isi:'Isu yang sedang ramai (berita, regulasi, bencana, momen), lalu tunjukkan peran skill kelas di situ.'},
  {id:'c4', nama:'Kesalahan Umum', tahap:'Problem', slide:'5', tpl:'statement / news → zigzag / sandwich → table → poster', isi:'Kesalahan yang sering dilakukan pemula/praktisi beserta akibatnya.'},
  {id:'c5', nama:'Kenapa X Susah / Gagal', tahap:'Problem', slide:'5', tpl:'object-hero → cycle → ribbon → steps → poster', isi:'Sakit kepala yang dirasakan target pembeli (CEP) dan kenapa cara lama tidak berhasil.'},
  {id:'c6', nama:'Tutorial 3 Langkah', tahap:'Education', slide:'5', tpl:'cover-full → steps → photo-grid → poster', isi:'Cara kerja singkat dari materi TOR, cukup untuk "aha", bukan seluruh kelas.'},
  {id:'c7', nama:'Kamus Istilah', tahap:'Education', slide:'5', tpl:'playful → matrix / table → icon-list → poster', isi:'Istilah teknis di materi kelas dijelaskan dengan bahasa sehari-hari + contoh.'},
  {id:'c8', nama:'Tools A vs B', tahap:'Education', slide:'5', tpl:'news → compare → table → object-hero → poster', isi:'Tool yang diajarkan vs alternatif: biaya, fitur, kapan cocok.'},
  {id:'c9', nama:'Contoh Output / Before–After', tahap:'Proof', slide:'5', tpl:'cover-full → two-photo → satellite / photo-grid → steps → poster', isi:'Hasil nyata yang akan dibuat peserta dibanding kondisi sebelumnya.'},
  {id:'c10', nama:'Peluang Karier', tahap:'Proof', slide:'5', tpl:'editorial → bar-rank → kpi → timeline → poster', isi:'Kebutuhan industri, lowongan, atau rentang gaji untuk skill ini dari sumber yang bisa dicek.'},
  {id:'c11', nama:'Insight & Cerita Expert', tahap:'Trust', slide:'5', tpl:'editorial → quote → letter / zigzag → poster', isi:'Pengalaman atau pendapat expert yang relatable (narasumber kelas atau praktisi bidang ini), dengan sumber jelas. Kutipan tidak boleh dikarang.'},
  {id:'c12', nama:'Poster Kelas + CTA', tahap:'Conversion', slide:'2', tpl:'playful / timeline → poster', isi:'Poster kelas: judul, narasumber, "Kamu akan belajar", jadwal, harga/early bird, link daftar.'},
  {id:'c13', nama:'Trending Minggu Ini', tahap:'Reach', slide:'5', tpl:'trend → sandwich → big-numbers / satellite → steps → poster', isi:'Topik yang sedang viral di Threads, X, TikTok, Google Trends, atau berita 7 hari terakhir, lalu dikaitkan ke skill kelas.'},
];
const LEMO = {
  'flat-space-explainer':'Flat Space Explainer: bentuk datar solid dengan glow, kamera zoom lintas skala (dari besar ke detail) sambil ada pembacaan skala.',
  'iso-infographic':'Isometric Infographic: blok isometrik 3 warna, label tipis, angka Isotype; benda "terbuka" menunjukkan isinya. Cocok untuk proses/alur.',
  'teardown':'Teardown: objek diurai lapis demi lapis pada satu sumbu, tiap bagian diberi label. Cocok untuk membongkar mitos/komponen.',
  'living-screencast':'Living Screencast: maskot piksel kecil "hidup" di dalam antarmuka aplikasi nyata (mis. QGIS/Earth Engine) memperagakan langkah.',
  'desktop-flythrough':'Desktop Flythrough: meja bercahaya dengan kartu-kartu kertas berisi layar/alat, karakter voxel kecil membawa pekerjaan antar kartu, satu kamera tanpa putus.',
  'satellite-briefing':'Satellite Briefing: citra satelit dengan grading abu analis, garis ukur putih tipis (reticle, outline, satu angka).',
  'data-physical':'Data Physical: statistik sebagai benda fisik (balok, koin, lempeng) yang bisa dihitung, ditumpuk sesuai skala, gaya foto studio.',
  'map-explainer':'3D Map Explainer: peta 3D gelap dengan elevasi nyata, rute dan ukuran menyala sebagai lapisan data; kamera dari globe turun ke lokasi.',
};
const KATALOG_R = [
  {id:'r1', nama:'Teaser Loop', durasi:7, tahap:'Reach', gaya:'flat-space-explainer', isi:'Satu fakta mengejutkan, kalimat terakhir menyambung ke kalimat pertama supaya ditonton ulang.'},
  {id:'r2', nama:'Fakta Cepat', durasi:15, tahap:'Reach', gaya:'data-physical', isi:'Satu angka + satu konteks + satu ajakan.'},
  {id:'r3', nama:'Mitos vs Fakta', durasi:20, tahap:'Problem', gaya:'teardown', isi:'Satu mitos yang dipercaya target pembeli, dibongkar dengan fakta dan sumber.'},
  {id:'r4', nama:'Tutorial Mini', durasi:30, tahap:'Education', gaya:'living-screencast', isi:'Tiga langkah singkat dari materi TOR diperagakan di layar aplikasi.'},
  {id:'r5', nama:'Data Story', durasi:30, tahap:'Proof', gaya:'satellite-briefing', isi:'Cerita dari data (angka, peta, citra) yang berujung pada kenapa skill kelas dibutuhkan.'},
  {id:'r6', nama:'Countdown / Promo', durasi:15, tahap:'Conversion', gaya:'desktop-flythrough', isi:'Info kelas, early bird/sisa kursi, satu CTA ke link daftar.'},
  {id:'r7', nama:'Trending Reels', durasi:20, tahap:'Reach', gaya:'map-explainer', isi:'Topik yang sedang viral minggu ini dijelaskan cepat lalu dikaitkan ke skill kelas.'},
];
const ALL_K = [...KATALOG_C.map(k => ({...k, jenis:'Carousel'})), ...KATALOG_R.map(k => ({...k, jenis:'Reels'}))];
const kOf = id => ALL_K.find(k => k.id === id) || (() => { const r = (S.opsAset || []).find(x => /^IG /.test(x.jenis || '') && x.paket === id); if (!r) return null; const d = pj(r.catatan, {}), g = d.gpt || {}; return {id, nama:'Custom · ' + (g.judul || 'Ide sendiri').slice(0, 40), tahap:g.tahap || 'Custom', jenis:(r.jenis || '').slice(3), durasi:g.durasi || 20, gaya:g.gaya || 'iso-infographic', slide:String(g.slides || 5), isi:g.angle || '', custom:true}; })();

const BRAND = `Warna: Ink #140F3A · Purple #5B2BE0 · Violet #8B6CFF · Pink #E8336B · Gold #FFC83D · Cyan #33C4F0 · Lavender #ECE6FF · Paper #F7F5FF.
Font: Montserrat 900 (judul) · Anton (angka besar/headline kapital) · Inter (isi) · DM Serif Display (editorial) · Caveat (aksen tulisan tangan). Carousel 1080×1350. Reels 1080×1920, 30 fps.
Vibes Pakarify: pintar tapi membumi, data asli + visual padat, ungu-gelap & paper dengan aksen emas/pink, ikon 3D yang playful.`;

const COPY = `COPYWRITING (wajib, ini yang membuat postingan tidak generik)
1. Setiap slide punya SATU tugas dan berakhir dengan alasan untuk geser (pertanyaan menggantung, "tapi…", angka yang belum dijelaskan).
2. Pola judul yang terbukti (pakai, variasikan):
   • GoodStats: "[Konteks singkat], / [Angka]* [Hasil]" → "Jaga Denyut Ekonomi, 75,9% Kredit Mengalir ke UMKM".
   • Ternak Uang (kalimat sandwich): kalimat kecil pembuka → HEADLINE KAPITAL 2–4 KATA → kalimat kecil penutup ("Fasilitas ini punya kapasitas besar, / KARENA BISA / mengolah 1.000 ton sampah per hari").
   • Telkom: "[Pernyataan], / [pertanyaan santai]?" → "Teknologi Makin Canggih, Impact-nya Buat Kita Apa?".
   • HumanStats: "Dari [A] ke [B]: [pertanyaan penasaran]".
   • Kemendikdasmen: "Mengapa [hal]?" + pita judul + paragraf dengan kata kunci tebal.
3. Bahasa Indonesia sehari-hari yang rapi (boleh "nggak", "bareng", "ternyata"), kalimat pendek, kata kerja aktif. Angka spesifik > kata sifat. Satu istilah asing per kalimat, sisanya Indonesia.
4. Slide 1 = janji yang jelas (angka mengejutkan / pertentangan / pertanyaan yang relate). Slide tengah = bukti + "jadi apa artinya buat kamu". Slide akhir = CTA kelas yang terasa sebagai kelanjutan cerita, bukan iklan tempelan.
5. Hindari: kalimat pembuka basa-basi, "di era digital", "mari kita", "tak hanya… tetapi juga", "game changer", "revolusioner", "bukan sekadar… melainkan", em dash (—), tiga serangkai yang dipaksakan, emoji berlebihan.
6. Caption: 125 karakter pertama berdiri sendiri + kata kunci pencarian; lalu 3–5 paragraf pendek (cerita/insight, bukan ulang slide); satu CTA; maksimal 5 hashtag.`;

const ATURAN = `ATURAN KONTEN (wajib)
1. TIDAK BOLEH mengarang data, kutipan, testimoni, atau hasil. Setiap angka wajib punya sumber + tahun + link yang bisa dicek. Kalau tidak ketemu, tulis {{angka}} atau {{sumber}} dan tandai.
2. Jangan tampilkan nama atau foto orang (tokoh, pejabat, "pakar X") sebagai pemanis. Ganti dengan objek, ikon 3D, peran ("analis GIS", "petugas lapangan"), atau lembaga. Pengecualian: narasumber kelas di slide poster, dan kutipan nyata yang bersumber.
3. VISUAL HEAVY: setiap slide wajib punya visual kuat (foto asli, citra satelit, atau objek 3D). Satu postingan memakai foto BERBEDA di tiap slide (minimal jumlah slide − 1 foto unik, dari beberapa sumber); jangan pakai foto yang sama dua kali.
4. Sumber foto: NASA/USGS/ESA, Wikimedia Commons, Unsplash, Pexels, Pixabay, situs instansi resmi. Pinterest hanya untuk inspirasi, jangan dipakai sebagai file. Ambil URL file gambarnya langsung (.jpg/.png/.webp). Foto lama boleh, cantumkan tahunnya.
5. Utamakan FOTO ASLI di setiap slot visual (img, hero, thumbnail tile/daftar, node siklus). Emoji 3D (field obj) hanya cadangan: MAKSIMAL 2 per postingan, dan jangan emoji wajah/orang.
6. Hapus latar (cut:true) hanya jika benar-benar perlu, maksimal 1 gambar per postingan; lebih baik pakai objek 3D atau foto yang memang bersih.`;

const ATURAN_REELS = `ATURAN REELS
- Maksimal 30 detik. Hook terucap dalam 2–3 detik pertama dan muncul sebagai teks layar sejak frame pertama.
- "voiceover" ditulis sebagai kalimat polos siap tempel ke ElevenLabs, per paragraf, TANPA timestamp/durasi. Boleh tag emosi bahasa Inggris dalam kurung siku di awal kalimat, mis. [thoughtfully], [excited], [serious], [whispers]. Patokan ±2,3 kata per detik (30 detik ≈ 65–70 kata, 15 detik ≈ 35 kata, 7 detik ≈ 16 kata).
- Kalimat terakhir mengulang satu kata dari hook supaya video terasa nge-loop.
- "teksLayar": maks 6 kata per kartu, di zona aman (tidak di 230 px atas, 480 px bawah, 230 px kanan).
- "adegan": arahan visual per adegan sesuai gaya Lemo yang dipilih, ganti visual tiap ±3 detik.
- "musik": mood, genre, tempo (BPM), kata kunci pencarian audio bebas lisensi, dan catatan volume (di bawah suara VO).`;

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
2. Buat 13 ide CAROUSEL, satu per katalog berikut (id wajib sama). Untuk c13 (Trending), cari topik yang BENAR-BENAR sedang ramai 7 hari terakhir di Threads, X, TikTok, Google Trends, atau portal berita, tulis buktinya di data, lalu kaitkan ke kelas:
${KATALOG_C.map(k => `   ${k.id} · ${k.nama} [${k.tahap}] (${k.slide} slide): ${k.isi}`).join('\n')}
3. Buat 7 ide REELS, satu per katalog berikut (id & durasi wajib sama, maks 30 detik; isi "gaya" dengan gaya video yang disarankan):
${KATALOG_R.map(k => `   ${k.id} · ${k.nama} · ${k.durasi} detik [${k.tahap}] · gaya ${k.gaya}: ${k.isi}`).join('\n')}
   Gaya video yang tersedia: ${Object.entries(LEMO).map(([g, v]) => g + ' (' + v.split(':')[0] + ')').join(', ')}
4. Beri setiap ide "skor" 0–100 (kekuatan hook + relevansi CEP + ketersediaan data asli). Pilih 1 carousel dan 1 reels paling direkomendasikan.
5. Susun "alur" posting: 6–8 postingan (campur carousel & reels) dari Reach sampai Conversion, dengan jadwal relatif terhadap tanggal kelas (contoh "H-21", "H-14", "H-3").

${COPY}

${ATURAN}

${ATURAN_REELS}

TEMPLATE VISUAL (isi "template" per slide dengan salah satu): ${window.PKT.names.join(', ')}. Variasikan; jangan semua slide pakai template yang sama.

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
    {"id": "r1", "judul": "", "durasi": 7, "gaya": "flat-space-explainer", "tujuan": "", "hook": "", "skor": 80,
     "voiceover": "paragraf VO siap tempel ElevenLabs", "teksLayar": ["maks 6 kata"], "adegan": ["arahan visual per adegan"],
     "musik": "mood, genre, BPM, kata kunci audio, catatan volume", "foto": ["kata kunci foto/video asli"],
     "caption": "", "hashtag": ["#tag"], "cta": ""}
  ]
}
\`\`\`
"carousel" berisi TEPAT 13 objek (c1–c13) dan "reels" TEPAT 7 objek (r1–r7).`;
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

/* ---------- prompt Claude (carousel): Claude mengisi template / freestyle; website yang merender ---------- */
function promptClaude(c, key) {
  const i = classInfo(c), k = kOf(key), r = postRow(c.id, key), p = (r && r.d.gpt) || {id:key, judul:k.nama}, reels = k.jenis === 'Reels';
  if (reels) return promptVideo(c, key);
  const free = p.mode === 'freestyle', n = +p.slides || +String(k.slide).replace(/\D.*/, '') || 5, trend = key === 'c13' || p.trending;
  return `Kamu desainer + copywriter konten Instagram Pakarify (platform kelas skill online). Buat SATU postingan CAROUSEL ${n} slide yang terasa segar, visual heavy, dan copywriting-nya kuat. Kamu TIDAK merender gambar dan TIDAK mengunduh file: cukup kirim JSON. Website Pakarify Tools yang merender PNG 1080×1350 dari JSON-mu, lengkap dengan logo resmi.

DATA KELAS
- Judul: ${i.judul}
- Jadwal: ${i.jadwal} · ${i.sesi} sesi live via Zoom
- Narasumber: ${i.narsum}${i.jabatan ? ' (' + i.jabatan + ')' : ''}${i.foto ? ' · foto: ' + i.foto : ' · foto belum ada → poster pakai obj (ikon), bukan inisial'}
- Harga: ${i.harga || '{{harga}}'} · Link daftar: ${i.link}
- Materi: ${i.materi.map(m => m.judul).join('; ') || '-'}

BRIEF (${k.custom ? 'IDE CUSTOM dari tim, buat sesuatu yang segar' : 'katalog ' + k.id + ' · ' + k.nama + ' · tahap ' + k.tahap})
${JSON.stringify(p, null, 1)}
${k.tpl ? '\nSaran alur template: ' + k.tpl + ' (boleh diubah kalau ada yang lebih pas).' : ''}

LANGKAH
1. Riset cepat: verifikasi setiap angka ke sumber asli (perbaiki yang salah/basi).${trend ? ' Cari juga topik yang BENAR-BENAR sedang ramai 7 hari terakhir (Threads, X, TikTok, Google Trends, portal berita) dan tulis buktinya di sumberData; ringkas diskusinya dengan kata-katamu sendiri, jangan mengarang kutipan atau akun.' : ''}
2. Cari ${Math.max(8, n * 2)} foto ASLI yang berbeda-beda (foto utama tiap slide + foto kecil untuk thumbnail/tile), dari beberapa sumber. Cukup URL file gambar. Emoji 3D maksimal 2.
3. Susun ${n} slide. ${free ? 'Mode FREESTYLE: semua slide boleh {"t":"html"} dengan desainmu sendiri (tetap pakai brand & kelas CSS kit), asal tetap visual heavy dan rapi.' : 'Pakai minimal 4 template BERBEDA dari daftar di bawah; jangan pakai template yang sama berturut-turut. Boleh 1 slide {"t":"html"} freestyle bila tidak ada template yang pas.'} Slide terakhir = poster kelas.
4. Balas HANYA dengan blok di bawah + 2–3 baris catatan untuk manusia. Kalau bisa membuat file, kirim juga JSON yang sama sebagai ${key}.json.

FORMAT
\`\`\`pakarify-slides
{"id":"${key}","jenis":"Carousel","w":1080,"h":1350,
 "slides":[{"t":"cover-photo","kicker":"…","lines":["…","…"],"img":"https://…","tag":"…","src":"…"}, {"t":"…"}],
 "caption":"…","hashtag":["#…"],"kredit":["Foto: …"],"sumberData":["…"],"catatan":"…"}
\`\`\`

${window.PKT.DOC}

${COPY}

${ATURAN}

BRAND
${BRAND}
Logo, ukuran, font, dan auto-fit teks sudah diurus website. Tidak ada footer/watermark. Jaga teks tetap ringkas (judul ≤ 3 baris, isi kartu ≤ 25 kata).

HEMAT TOKEN: jangan merender, mengunduh, atau membuka gambar; jangan tulis CSS panjang. Fokus ke riset, pilihan visual, dan kata-kata.`;
}
/* ---------- prompt Claude (Reels → video MP4 gaya Lemo) ---------- */
function promptVideo(c, key) {
  const i = classInfo(c), k = kOf(key), r = postRow(c.id, key), d = (r && r.d) || {}, p = d.gpt || {}, gaya = d.gaya || p.gaya || k.gaya || 'iso-infographic', RAW = 'https://raw.githubusercontent.com/aliirawants/pakarify-tools/main/assets/logo/';
  return `Buat video Instagram Reels Pakarify (MP4, 1080×1920, 30 fps, maksimal ${k.durasi || 30} detik) memakai skill **Lemo-Opuscar** (anthropic-skills:lemo-opuscar) dengan gaya **${gaya}**, dipersonalisasi dengan vibes Pakarify. Kalau skill itu tidak tersedia, buat film dalam kode (HTML/Canvas/Remotion lalu render ke MP4) dengan prinsip gaya yang sama.

GAYA: ${LEMO[gaya] || gaya}
Adaptasi Pakarify: palet Ink #140F3A, Purple #5B2BE0, Violet #8B6CFF, Pink #E8336B, Gold #FFC83D, Cyan #33C4F0; teks layar Montserrat 900 / Anton untuk angka, Inter untuk label (paket npm @fontsource); logo resmi di frame pembuka kecil dan end card: ${RAW}logo-for-dark.png (latar gelap) atau ${RAW}logo-for-light.png (latar terang). Tidak ada watermark lain.

AUDIO (WAJIB, sudah final sebelum render)
- Voiceover sudah direkam di ElevenLabs dan ${d.audio ? 'tersimpan di: ' + d.audio.url + ' (pengguna juga akan melampirkan file MP3-nya di chat ini)' : 'dilampirkan pengguna sebagai file MP3 di chat ini'}. Jadikan audio itu patokan waktu: potong adegan mengikuti jeda kalimat, durasi video = durasi audio + 0,5 detik.
- Kalau file audio TIDAK terlampir, berhenti dan minta file-nya. Jangan merender tanpa audio.
- Naskah VO final (untuk teks layar & sinkron):
"""
${d.voFinal || p.voiceover || ''}
"""
- Musik: ${p.musik || 'instrumental tipis, bebas lisensi, volume jauh di bawah VO'}. Kalau tidak bisa mengambil musik bebas lisensi, render tanpa musik dan tulis di catatan.

ISI
- Kelas: ${i.judul} · ${i.jadwal} · ${i.harga || '{{harga}}'} · daftar: ${i.link}
- Brief: ${JSON.stringify({judul:p.judul, hook:p.hook, tujuan:p.tujuan, teksLayar:p.teksLayar, adegan:p.adegan, cta:p.cta})}
- Hook muncul sebagai teks besar sejak frame pertama. Teks layar maks 6 kata, di zona aman (230 px atas, 480 px bawah, 230 px kanan kosong).
- End card 2 detik: judul kelas singkat + tanggal + "Daftar: ${i.link}".
- Data/angka harus nyata dan bersumber; jangan menampilkan wajah/nama orang selain narasumber kelas.

OUTPUT
1. Satu file MP4 (H.264 + AAC) bernama ${slug(short(c)).slice(0, 24)}-${key}.mp4, ukuran < 25 MB, dan satu PNG cover 1080×1920 (frame terbaik) bernama ${key}-cover.png.
2. Kirim kedua file ke saya. Saya akan mengunggahnya ke website.
3. Catatan singkat: sumber data, kredit visual/musik, hal yang perlu dicek.

HEMAT TOKEN: cek visual cukup 1 contact sheet kecil (4–6 frame) sebelum render final; jangan menampilkan frame satu per satu di chat.`;
}
// JSON dari chat kadang rusak saat disalin. Perbaiki dulu.
function fixJson(t) {
  let o = '', inS = false, esc2 = false;
  for (const ch of t) {
    if (inS) { if (esc2) { o += ch; esc2 = false; continue; } if (ch === '\\') { o += ch; esc2 = true; continue; } if (ch === '"') { inS = false; o += ch; continue; }
      if (ch === '\n') { o += '\\n'; continue; } if (ch === '\r') continue; if (ch === '\t') { o += '\\t'; continue; } o += ch; continue; }
    if (ch === '"') inS = true; o += ch;
  }
  return o;
}
/* D: linter (peringatan, tidak memblokir) — batas sama dengan prompt */
const words = t => String(t || '').replace(/\*/g, '').trim().split(/\s+/).filter(Boolean).length;
function lint(h) {
  const W = [], sl = (h.slides || []).filter(x => x && typeof x === 'object'), all = h.slides || [];
  all.forEach((x, i) => { if (!x || typeof x !== 'object') return; const n = i + 1, t = x.t || 'html';
    const tl = String(x.title || '').replace(/\*/g, ''); if (tl.length > (t === 'kpi' ? 24 : 32)) W.push(`Slide ${n} (${t}): title ${tl.length} karakter (maks ${t === 'kpi' ? 24 : 32}).`);
    const ln = Array.isArray(x.lines) ? x.lines : []; if (ln.length > 3) W.push(`Slide ${n}: lines ${ln.length} baris (maks 3).`);
    ln.forEach(l => { if (String(l).replace(/\*/g, '').length > 16) W.push(`Slide ${n}: baris "${String(l).slice(0, 30)}" lebih dari 16 karakter.`); if (/\*/.test(l)) W.push(`Slide ${n}: ada * di lines (aman dirender, tapi sebaiknya tanpa sorotan).`); });
    if (String(x.src || '').length > 50) W.push(`Slide ${n}: src ${String(x.src).length} karakter (maks 50).`);
    if (x.close && words(x.close) > 8) W.push(`Slide ${n}: close ${words(x.close)} kata (maks 8).`);
    for (const f of ['sub', 'body', 'post']) { const v = Array.isArray(x[f]) ? x[f].join(' ') : x[f]; if (v && words(v) > 22) W.push(`Slide ${n}: ${f} ${words(v)} kata (maks 22).`); }
    [...A2(x.steps), ...A2(x.cards), ...A2(x.rows), ...A2(x.items)].forEach(c => { const v = c && (c.text || c.cap); if (v && words(v) > 15) W.push(`Slide ${n}: teks kartu/langkah ${words(v)} kata (maks 15).`); });
    if (Array.isArray(x.learn)) { if (x.learn.length > 4) W.push(`Slide ${n}: learn ${x.learn.length} butir (maks 4).`); x.learn.forEach(l => { if (String(l).length > 35) W.push(`Slide ${n}: butir learn "${String(l).slice(0, 30)}…" lebih dari 35 karakter.`); }); }
    if (/arsip/i.test(JSON.stringify(x))) W.push(`Slide ${n}: mengandung kata "arsip".`);
    if (t === 'satellite') W.push(`Slide ${n}: template satellite dipakai, pastikan citranya sezaman dengan data.`);
  });
  const imgs = []; const walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => { if (typeof v === 'string' && /^https?:/.test(v) && /^(img|img2|imgTop|imgM|imgF|hero|foto)$/.test(k)) imgs.push(v); else walk(v); }); };
  walk(sl); const seen = {}; imgs.forEach(u => { seen[u] = (seen[u] || 0) + 1; }); Object.entries(seen).filter(([, c]) => c > 1).forEach(([u]) => W.push(`Foto dipakai ${seen[u]}×: ${u.slice(0, 70)}`));
  if (Object.keys(seen).length < all.length - 1) W.push(`Foto unik hanya ${Object.keys(seen).length} untuk ${all.length} slide (minimal ${all.length - 1}).`);
  const ts = all.map(x => (x && x.t) || 'html'); ts.forEach((t, i) => { if (i && t === ts[i - 1] && t !== 'html') W.push(`Slide ${i} dan ${i + 1} memakai template yang sama (${t}).`); });
  if (new Set(ts).size < 4 && ts.length >= 4) W.push(`Hanya ${new Set(ts).size} template berbeda (minimal 4).`);
  if (ts.length && ts[ts.length - 1] !== 'poster') W.push('Slide terakhir bukan poster.');
  return W;
}
const A2 = v => Array.isArray(v) ? v : [];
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

/* ---------- renderer slide JSON/HTML → PNG (di browser, tanpa server) ---------- */
const BASE = () => location.href.split('#')[0].replace(/[^/]*$/, '');
const NOPROXY = /wsrv\.nl|cdn\.jsdelivr\.net|^blob:|^data:/;
const PROXY = u => /^https?:\/\//i.test(u) && !u.startsWith(location.origin) && !NOPROXY.test(u) ? 'https://wsrv.nl/?url=' + encodeURIComponent(u) + '&w=2200&we' : u;
function prepHtml(s, c) {
  const i = classInfo(c);
  return String(s || '').replace(/\{\{LOGO\}\}/g, BASE() + 'assets/logo/logo-black.png').replace(/\{\{FOTO_NARSUM\}\}/g, i.foto || '')
    .replace(/(src\s*=\s*["'])(https?:\/\/[^"']+)/gi, (m, a, u) => a + PROXY(u.replace(/&amp;/g, '&')))
    .replace(/url\(\s*(["']?)(https?:\/\/[^"')]+)\1\s*\)/gi, (m, q, u) => `url("${PROXY(u.replace(/&amp;/g, '&'))}")`);
}
function decorate(html, reels) { // slide HTML lama/freestyle: tambahkan logo saja (tanpa footer)
  const box = document.createElement('div'); box.innerHTML = html; const sec = box.querySelector('section') || box.firstElementChild; if (!sec) return html;
  sec.querySelectorAll('.pk-foot').forEach(x => x.remove());
  [...sec.querySelectorAll('*')].filter(x => !x.children.length && (/@pakarify\s*·\s*pakarify\.com/i.test(x.textContent) || /^\s*0\d\s*\/\s*0\d\s*$/.test(x.textContent))).forEach(x => { const par = x.parentElement; x.remove(); if (par && par !== sec && !par.textContent.trim() && !par.querySelector('img')) par.remove(); });
  if (!sec.classList.contains('pk-nologo') && !sec.querySelector('.logo,.pk-logo')) { const dark = /pk-dark|pk-ink|pk-photofoot|dark|photo/.test(sec.className); sec.insertAdjacentHTML('afterbegin', `<img class="logo c" src="${BASE()}assets/logo/${dark ? 'logo-white' : 'logo-black'}.png" alt="">`); }
  if (!/\bs\b/.test(sec.className) && !/pk-slide/.test(sec.className)) sec.classList.add('s'); if (reels) sec.classList.add('reel');
  return box.innerHTML;
}
const CUT = {};
async function cutBg(url) { // hapus latar di browser (dipakai seminimal mungkin)
  if (CUT[url]) return CUT[url];
  try { const m = await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm'); const blob = await m.removeBackground(url, {output:{format:'image/png'}}); CUT[url] = URL.createObjectURL(blob); }
  catch (e) { console.warn('hapus latar gagal', e); CUT[url] = url; }
  return CUT[url];
}
/* A8: URL Wikimedia Special:FilePath / File: → upload.wikimedia.org (thumb 1600) */
const WIKI = {};
async function wikiUrl(u) {
  const m = String(u).match(/commons\.wikimedia\.org\/wiki\/(?:Special:FilePath\/|File:)([^?#]+)/i); if (!m) return u;
  if (WIKI[u]) return WIKI[u];
  try { const name = decodeURIComponent(m[1]).replace(/_/g, ' '); const j = await (await fetch(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + name)}&prop=imageinfo&iiprop=url&iiurlwidth=1600&format=json&origin=*`)).json();
    const pg = Object.values((j.query || {}).pages || {})[0] || {}, ii = (pg.imageinfo || [])[0] || {}; WIKI[u] = ii.thumburl || ii.url || u; }
  catch (e) { WIKI[u] = u; }
  return WIKI[u];
}
async function resolveUrls(o) {
  if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) o[i] = typeof o[i] === 'string' ? await wikiUrl(o[i]) : (await resolveUrls(o[i]), o[i]); return o; }
  if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (typeof o[k] === 'string' && /commons\.wikimedia\.org\/wiki\//i.test(o[k])) o[k] = await wikiUrl(o[k]); else if (typeof o[k] === 'object') await resolveUrls(o[k]); else if (typeof o[k] === 'string' && /commons\.wikimedia\.org\/wiki\//i.test(o[k])) o[k] = await wikiUrl(o[k]); }
  if (o && typeof o === 'object' && typeof o.html === 'string') o.html = o.html.replace(/https?:\/\/commons\.wikimedia\.org\/wiki\/(?:Special:FilePath\/|File:)[^"')\s]+/g, m => WIKI[m] || m);
  return o;
}
/* A7: muat semua gambar dulu (crossOrigin) — yang gagal dicatat & diganti latar gradasi Purple→Ink */
const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5B2BE0"/><stop offset="1" stop-color="#140F3A"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>');
const PRE = {};
function preload(u) {
  if (u in PRE) return PRE[u];
  return PRE[u] = new Promise(ok => { const im = new Image(); im.crossOrigin = 'anonymous'; const t = setTimeout(() => ok(false), 15000); im.onload = () => { clearTimeout(t); ok(im.naturalWidth > 0); }; im.onerror = () => { clearTimeout(t); ok(false); }; im.src = u; });
}
const origOf = u => { const m = String(u).match(/wsrv\.nl\/\?url=([^&]+)/); return m ? decodeURIComponent(m[1]) : u; };
async function preflight(parts) {
  const errs = [];
  for (let i = 0; i < parts.length; i++) {
    const urls = [...new Set([...parts[i].matchAll(/src="([^"]+)"/g), ...parts[i].matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => m[1].replace(/&amp;/g, '&')).filter(u => !/^data:|^blob:/.test(u)))];
    for (const u of urls) { if (await preload(u)) continue; errs.push({slide:i + 1, url:origOf(u)}); const esc2 = u.replace(/&/g, '&amp;'); parts[i] = parts[i].split(esc2).join(FALLBACK).split(u).join(FALLBACK); }
  }
  return errs;
}
async function slideHtml(c, h, reels) {
  await window.PKT.loadEmoji(BASE()); h = JSON.parse(JSON.stringify(h)); await resolveUrls(h.slides);
  const out = [];
  for (const s of h.slides) {
    let html = typeof s === 'string' ? decorate(prepHtml(s, c), reels) : (() => { const r = window.PKT.render(s, {base:BASE(), reel:reels}); return r.raw ? decorate(prepHtml(r.html, c), reels) : prepHtml(r.html, c); })();
    const cuts = [...html.matchAll(/data-cut="1" src="([^"]+)"/g)].map(m => m[1]).slice(0, 2);
    for (const u of cuts) { toast('Menghapus latar foto… (sekali saja, ±20 detik)', 'info'); const b = await cutBg(u.replace(/&amp;/g, '&')); html = html.split(u).join(b); }
    out.push(html);
  }
  return out;
}
async function renderPng(c, r) {
  const h = r.d.hasil; if (!h) return [];
  const sig = r.id + '|' + JSON.stringify(h).length + '|' + (r.d.hasilAt || ''); if (st.png[r.id] && st.png[r.id].sig === sig) return st.png[r.id].list;
  const reels = r.jenis === 'Reels', W = h.w, H = h.h, parts = await slideHtml(c, h, reels), errs = await preflight(parts);
  const doc = `<!doctype html><html><head><meta charset="utf-8"><base href="${BASE()}"><link rel="stylesheet" href="assets/fonts/fonts.css"><style>${KIT_CSS}${window.PKT.CSS}${prepHtml(h.css || '', c)}</style></head><body>${parts.map(p => `<div class="pk-frame" style="width:${W}px;height:${H}px">${p}</div>`).join('')}<script src="assets/vendor/html-to-image.js"><\/script></body></html>`;
  const fr = document.createElement('iframe'); fr.style.cssText = `position:fixed;left:-20000px;top:0;width:${W}px;height:${H}px;border:0;opacity:0;pointer-events:none`; fr.srcdoc = doc; document.body.appendChild(fr);
  try {
    await new Promise(ok => fr.onload = ok);
    const w = fr.contentWindow, d = fr.contentDocument; await d.fonts.ready;
    await Promise.all([...d.images].map(im => im.complete ? 0 : new Promise(ok => { im.onload = im.onerror = ok; setTimeout(ok, 15000); })));
    try { w.eval(window.PKT.FIT_JS); } catch (e) { console.warn(e); }
    await new Promise(ok => setTimeout(ok, 200));
    if (window.__igAudit) { try { window.__igAuditRes = window.__igAudit(d, W, H); } catch (e) { window.__igAuditRes = String(e); } }
    const list = [], gagal = [];
    for (const f of d.querySelectorAll('.pk-frame')) {
      let png = null;
      for (let t = 0; t < 3 && !png; t++) {
        try { png = await w.htmlToImage.toPng(f, {width:W, height:H, pixelRatio:1, cacheBust:false, skipAutoScale:true, ...(t ? {skipFonts:t === 2, imagePlaceholder:FALLBACK} : {})}); }
        catch (e) { console.warn('render slide', e); gagal.push(String(e && (e.message || e.type) || e)); await new Promise(ok => setTimeout(ok, 300)); }
      }
      list.push(png);
    }
    if (!list.some(Boolean) && gagal.length) throw new Error(gagal[0]);
    const bad = [...d.images].filter(im => !im.naturalWidth).length;
    st.png[r.id] = {sig, list, bad, errs}; return list;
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
  const customs = postsOf(c.id).filter(r => /^u/.test(r.key)).map(r => kOf(r.key)).filter(Boolean);
  const items = [...ALL_K, ...customs].filter(k => st.filter === 'Semua' || st.filter === k.jenis || st.filter === k.tahap || (st.filter === 'Custom' && k.custom));
  const rec = [rk.carousel, rk.reels].filter(Boolean);
  return `<div class="igs-card"><h3>Alur posting yang disarankan</h3>${alur.length ? `<div class="igs-flow">${alur.map((a, n) => { const k = kOf(a.id) || {}; return `<button data-igdet="${esc(a.id)}" style="--tc:${TAHAP[k.tahap] || '#5B2BE0'}"><small>${esc(a.jadwal || 'Langkah ' + (n + 1))}</small><b>${esc(k.nama || a.id)}</b><span>${esc(k.jenis || '')} · ${esc(k.tahap || '')}</span></button>`; }).join('<i>→</i>')}</div>` : '<p class="muted">Belum ada alur. Tempel hasil ChatGPT di langkah 2, atau langsung buat postingan custom.</p>'}
   ${rec.length ? `<div class="igs-rec">⭐ <b>Most recommended:</b> ${rec.map(id => esc((kOf(id) || {}).nama || id) + ' (' + esc((kOf(id) || {}).jenis || '') + ')').join(' · ')}${rk.alasan ? ` — <span>${esc(rk.alasan)}</span>` : ''}</div>` : ''}</div>
  <div class="igs-filter">${['Semua', 'Carousel', 'Reels', 'Custom', ...Object.keys(TAHAP).filter(t => t !== 'Custom')].map(f => `<button data-igfil="${f}" aria-pressed="${st.filter === f}">${f}</button>`).join('')}</div>
  <div class="igs-grid"><button class="igs-k igs-new" data-ignew><b>＋</b><h4>Buat postingan custom</h4><p class="igs-jd">Ide sendiri, tidak mengambil dari katalog. Carousel (template atau freestyle) atau Reels.</p></button>${items.map(k => card(c, k, rec)).join('')}</div>`;
}
const STCLS = s => ({'Ide':'', 'Prompt Claude disalin':'w', 'Siapkan VO':'w', 'VO siap':'w', 'Prompt video disalin':'w', 'Siap posting':'ok', 'Terjadwal':'sch'}[s] || '');
function card(c, k, rec) {
  const r = postRow(c.id, k.id), p = (r && r.d.gpt) || {}, status = r ? r.status : 'Belum ada ide', star = rec.includes(k.id), reels = k.jenis === 'Reels', has = p.id || k.custom || skipOn(c.id);
  return `<div class="igs-k ${star ? 'star' : ''}" style="--tc:${TAHAP[k.tahap] || TAHAP.Custom}">
    <div class="igs-kh"><span class="igs-tag">${esc(k.tahap)}</span><span class="igs-jn">${reels ? '▶ Reels · ' + k.durasi + ' dtk' : 'Carousel · ' + k.slide + ' slide'}</span>${star ? '<span class="igs-star">⭐ Rekomendasi</span>' : ''}${k.id === 'c13' || k.id === 'r7' ? '<span class="igs-star" style="background:#FFE4EA;color:#BE123C">🔥 Trending</span>' : ''}</div>
    <h4>${esc(k.nama)}</h4><p class="igs-jd">${esc(p.judul || k.isi)}</p>${p.hook ? `<p class="igs-hk">“${esc(p.hook)}”</p>` : ''}${reels ? `<p class="igs-jd" style="margin-top:6px">🎬 Gaya: ${esc((r && r.d.gaya) || p.gaya || k.gaya)}</p>` : ''}
    <div class="igs-kf"><span class="igs-st ${STCLS(status)}">${esc(status)}${r && r.tanggal ? ' · ' + esc(r.tanggal) : ''}</span>${p.skor ? `<span class="igs-sk">skor ${esc(p.skor)}</span>` : ''}</div>
    <div class="igs-row"><button class="btn sec sm" data-igdet="${k.id}" ${p.id || k.custom ? '' : 'disabled'}>Detail</button>${reels ? `<button class="btn pri sm" data-igvid="${k.id}" ${has ? '' : 'disabled'}>Siapkan video</button>` : `<button class="btn pri sm" data-igcopy="claude:${k.id}" ${has ? '' : 'disabled'}>Salin prompt Claude</button>`}${r && r.status !== 'Ide' && !reels ? `<button class="btn soft sm" data-igpaste="${k.id}">${r.d.hasil ? 'Lihat hasil' : 'Tempel hasil'}</button>` : ''}</div></div>`;
}
function newCustom(c) {
  openModal(`<div class="mh"><div><h3>Postingan custom</h3><p>Ide segar di luar katalog. Hasilnya tetap lewat Claude dan dirender website.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">×</button></div>
  <div class="mb igs-form" style="grid-template-columns:1fr 1fr">
    <label>Jenis<select id="cuJ"><option>Carousel</option><option>Reels</option></select></label>
    <label>Tahap funnel<select id="cuT">${Object.keys(TAHAP).map(t => `<option ${t === 'Custom' ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label style="grid-column:span 2">Ide / topik / sudut cerita<textarea id="cuI" class="igs-ta" style="min-height:110px;margin:0" placeholder="Mis. Kenapa peta banjir Jakarta selalu telat? Bandingkan data BNPB vs citra Sentinel-1…"></textarea></label>
    <label>Gaya carousel<select id="cuM"><option value="mix">Template (variasi)</option><option value="freestyle">Freestyle penuh</option></select></label>
    <label>Jumlah slide / durasi<input id="cuN" type="number" min="1" max="10" value="5" placeholder="slide (carousel) atau detik (reels)"></label>
    <label>Gaya video (Reels)<select id="cuG">${Object.keys(LEMO).map(g => `<option>${g}</option>`).join('')}</select></label>
    <label><span><input id="cuTr" type="checkbox"> Kaitkan dengan topik trending minggu ini</span></label>
    <label style="grid-column:span 2">Referensi (opsional)<input id="cuR" placeholder="link berita/post/akun referensi"></label>
  </div><div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" data-igcusave>Buat & salin prompt</button></div>`);
  $('#mbox').classList.add('wide');
}
const capText = p => [p.caption || '', (p.hashtag || []).join(' ')].filter(Boolean).join('\n\n');
function detail(c, key) {
  const k = kOf(key), p = gptOf(c.id, key); if (!p) return toast('Belum ada ide untuk katalog ini', 'err');
  const li = a => (a || []).map(x => `<li>${esc(typeof x === 'string' ? x : JSON.stringify(x))}</li>`).join('');
  let b = `<p><b>Hook:</b> ${esc(p.hook || '-')}</p>${p.angle || p.tujuan ? `<p><b>${p.tujuan ? 'Tujuan' : 'Angle'}:</b> ${esc(p.tujuan || p.angle)}</p>` : ''}`;
  if (k.jenis === 'Carousel') b += (p.slides && p.slides.length ? `<h4>Slide</h4><ol class="igs-sl">${(p.slides || []).map(s => `<li><small>${esc(s.template || '')}</small><b>${esc(s.judul || '')}</b><p>${esc(s.isi || '')}</p><em>Visual: ${esc(s.visual || '')}</em></li>`).join('')}</ol>` : '');
  else b += `<h4>Voiceover <button class="btn soft sm" data-igcopy="vo:${key}">Salin voiceover</button></h4><pre class="igs-vo">${esc(p.voiceover || '')}</pre>
    <h4>Teks layar</h4><ul>${li(p.teksLayar)}</ul><h4>Adegan</h4><ol>${li(p.adegan)}</ol><h4>Musik</h4><p>${esc(p.musik || '')}</p>`;
  if ((p.data || []).length) b += `<h4>Data & sumber</h4><ul>${(p.data || []).map(d => `<li><b>${esc(d.angka)}</b> ${esc(d.keterangan)} · <i>${esc([d.sumber, d.tahun].filter(Boolean).join(', '))}</i>${d.link ? ` <a href="${esc(d.link)}" target="_blank" rel="noopener">link</a>` : ''}</li>`).join('')}</ul>`;
  if ((p.foto || []).length) b += `<h4>Foto asli yang dicari</h4><ul>${li(p.foto)}</ul>`;
  if (p.caption) b += `<h4>Caption <button class="btn soft sm" data-igcopy="cap:${key}">Salin caption</button></h4><pre class="igs-vo">${esc(capText(p))}</pre>`;
  openModal(`<div class="mh"><div><h3>${esc(k.nama)} · ${esc(p.judul || '')}</h3><p>${k.jenis} · ${k.tahap}${p.skor ? ' · skor ' + esc(p.skor) : ''}</p></div><button class="icon-btn" data-mclose aria-label="Tutup">×</button></div><div class="mb igs-det">${b}</div><div class="mf"><button class="btn sec" data-mclose>Tutup</button>${k.jenis === 'Reels' ? `<button class="btn pri" data-igvid="${key}">Siapkan video</button>` : `<button class="btn pri" data-igcopy="claude:${key}">Salin prompt Claude</button>`}</div>`);
  $('#mbox').classList.add('wide');
}

/* ---------- langkah 4: hasil (tab Carousel / Reels) ---------- */
function s4(c) {
  const all = postsOf(c.id).filter(r => r.status !== 'Ide'), car = all.filter(r => r.jenis !== 'Reels'), ree = all.filter(r => r.jenis === 'Reels');
  if (!st.tab4) st.tab4 = car.length || !ree.length ? 'Carousel' : 'Reels';
  const list = st.tab4 === 'Reels' ? ree : car;
  return `<div class="igs-card"><div class="igs-row" style="justify-content:space-between;margin:0"><div><h3 style="margin:0">4 · Hasil & jadwal</h3><p class="muted" style="margin:4px 0 0">${st.tab4 === 'Reels' ? 'Reels: kunci VO → siapkan audio ElevenLabs → salin prompt video → unggah MP4 hasil Claude.' : 'Carousel: tempel/unggah jawaban Claude, website merender PNG ukuran asli.'}</p></div>
    <div class="igs-filter">${[['Carousel', car.length], ['Reels', ree.length]].map(([t, n]) => `<button data-igtab="${t}" aria-pressed="${st.tab4 === t}">${t === 'Reels' ? '▶ ' : ''}${t} (${n})</button>`).join('')}</div></div></div>
  ${list.length ? `<div class="igs-res">${list.map(r => `<div class="igs-post" id="box-${esc(r.id)}">${r.jenis === 'Reels' ? reelCard(c, r) : postCard(c, r)}</div>`).join('')}</div>` : `<div class="igs-card empty"><h4>Belum ada ${st.tab4}</h4><p>Pilih dari katalog di langkah 3${st.tab4 === 'Reels' ? ' lalu tekan "Siapkan video"' : ' lalu tekan "Salin prompt Claude"'}.</p></div>`}`;
}
function head(k) { return `<div class="igs-ph"><img src="assets/logo/logo-for-light.png" alt=""><b>pakarify</b><span>${esc(k.jenis || '')} · ${esc(k.nama || '')}</span></div>`; }
function postCard(c, r) {
  const k = kOf(r.key) || {}, h = r.d.hasil;
  if (!h) return `${head(k)}<div class="igs-wait"><b>Tempel jawaban Claude</b><p>Blok \`\`\`pakarify-slides … \`\`\` dari Claude.</p><textarea class="igs-ta" data-igpastebox="${esc(r.id)}" placeholder="Tempel di sini"></textarea><label class="btn ghost sm igs-file">atau unggah file .json / .txt<input type="file" accept=".json,.txt,.md,application/json,text/plain" data-igfile="${esc(r.id)}" hidden></label><div class="igs-row" style="justify-content:center"><button class="btn pri sm" data-igsavehasil="${esc(r.id)}">Simpan & render</button><button class="btn sec sm" data-igcopy="claude:${esc(r.key)}">Salin prompt Claude lagi</button></div></div>`;
  const P = st.png[r.id], n = st.slide[r.id] || 0, N = h.slides.length, img = P && P.list[n];
  const cap = h.caption ? [h.caption, (h.hashtag || []).join(' ')].filter(Boolean).join('\n\n') : capText(r.d.gpt || {});
  return `${head(k)}<div class="igs-media">${img ? `<img src="${img}" alt="Slide ${n + 1}">` : `<div class="igs-load">${P ? `<span>Slide ini gagal dirender${P.err ? `<br><small style="opacity:.7">${esc(P.err.slice(0, 160))}</small>` : ''}</span><button class="btn sec sm" data-igrerender="${esc(r.id)}" style="margin-top:10px">Coba render ulang</button>` : 'Merender slide…'}</div>`}${N > 1 ? `<button class="nv l" data-igsl="${esc(r.id)}|-1" aria-label="Sebelumnya">‹</button><button class="nv r" data-igsl="${esc(r.id)}|1" aria-label="Berikutnya">›</button><span class="ct">${n + 1}/${N}</span>` : ''}${img ? `<button class="fs" data-igfull="${esc(r.id)}" aria-label="Layar penuh" title="Layar penuh">⛶</button>` : ''}</div>
  ${N > 1 ? `<div class="igs-dots">${h.slides.map((_, j) => `<i class="${j === n ? 'on' : ''}"></i>`).join('')}</div>` : ''}
  <div class="igs-act"><span>♡</span><span>💬</span><span>➤</span><span style="margin-left:auto">🔖</span></div>
  <div class="igs-cap"><b>pakarify</b> ${esc(cap)}</div>
  <div class="igs-row wrap"><button class="btn soft sm" data-igcopy="capm:${esc(r.id)}">Salin caption</button><button class="btn sec sm" data-igfull="${esc(r.id)}" ${img ? '' : 'disabled'}>Layar penuh</button><button class="btn sec sm" data-igdl1="${esc(r.id)}" ${img ? '' : 'disabled'}>Unduh slide ini</button><button class="btn sec sm" data-igdl="${esc(r.id)}" ${P ? '' : 'disabled'}>Unduh semua</button><button class="btn ghost sm" data-igredo="${esc(r.id)}">Ganti hasil</button></div>
  ${P && (P.errs || []).length ? `<div class="igs-warn bad"><b>${P.errs.length} gambar gagal dimuat</b> (diganti latar gradasi):<ul>${P.errs.map(e => `<li>Slide ${e.slide}: <a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.url.slice(0, 80))}</a></li>`).join('')}</ul>Minta Claude mengganti URL-nya.</div>` : ''}
  ${(() => { const L = lint(h); return L.length ? `<details class="igs-warn"><summary><b>${L.length} catatan linter</b> (tidak memblokir)</summary><ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''; })()}
  ${(h.kredit || []).length || h.catatan ? `<p class="igs-note">${(h.kredit || []).map(esc).join(' · ')}${h.catatan ? `<br><b>Cek:</b> ${esc(h.catatan)}` : ''}</p>` : ''}
  ${sched(r)}`;
}
const driveId = u => (String(u || '').match(/\/d\/([\w-]{20,})/) || String(u || '').match(/[?&]id=([\w-]{20,})/) || [])[1];
function reelCard(c, r) {
  const k = kOf(r.key) || {}, d = r.d, p = d.gpt || {}, vo = d.voFinal != null ? d.voFinal : (p.voiceover || ''), voOk = !!d.voOk, auOk = !!(d.audio || d.audioSelf), gaya = d.gaya || p.gaya || k.gaya || 'iso-infographic';
  const vid = d.video, vId = vid && driveId(vid.url), cov = d.cover && driveId(d.cover.url);
  const media = vid ? (vId ? `<iframe src="https://drive.google.com/file/d/${vId}/preview" allow="autoplay" allowfullscreen></iframe>` : `<div class="igs-load">Video tersimpan (mode contoh)</div>`) : `<div class="igs-load" style="color:#fff">${cov ? '' : '🎬 Video belum ada'}</div>`;
  const step = (n, ok, t) => `<div class="igs-rs ${ok ? 'ok' : ''}"><b>${ok ? '✓' : n}</b><span>${t}</span></div>`;
  return `${head(k)}<div class="igs-media v" ${cov && !vid ? `style="background:#000 url('https://drive.google.com/thumbnail?id=${cov}&sz=w1080') center/cover"` : ''}>${media}</div>
  <div class="igs-reel">
    ${step(1, voOk, 'Kunci naskah voiceover')}<textarea class="igs-ta" data-igvo="${esc(r.id)}" style="min-height:130px" ${voOk ? 'readonly' : ''}>${esc(vo)}</textarea>
    <div class="igs-row">${voOk ? `<button class="btn ghost sm" data-igvoedit="${esc(r.id)}">Ubah VO</button>` : `<button class="btn pri sm" data-igvosave="${esc(r.id)}">Kunci VO</button>`}<button class="btn soft sm" data-igcopy="vom:${esc(r.id)}">Salin VO ke ElevenLabs</button></div>
    ${step(2, auOk, 'Audio VO dari ElevenLabs')}
    <div class="igs-row">${d.audio ? `<a class="btn soft sm" href="${esc(d.audio.url)}" target="_blank" rel="noopener">🔊 ${esc(d.audio.name || 'audio')}</a>` : ''}<label class="btn sec sm igs-file" ${voOk ? '' : 'style="opacity:.5;pointer-events:none"'}>Unggah MP3<input type="file" accept="audio/*" data-igaudio="${esc(r.id)}" hidden></label><label style="font-size:13px"><input type="checkbox" data-igaudioself="${esc(r.id)}" ${d.audioSelf ? 'checked' : ''} ${voOk ? '' : 'disabled'}> lampirkan langsung ke Claude</label></div>
    ${step(3, r.status === 'Prompt video disalin' || !!vid, 'Prompt video Claude (Lemo)')}
    <div class="igs-row"><select data-iggaya="${esc(r.id)}">${Object.keys(LEMO).map(g => `<option ${g === gaya ? 'selected' : ''}>${g}</option>`).join('')}</select><button class="btn pri sm" data-igcopy="claude:${esc(r.key)}" ${voOk && auOk ? '' : 'disabled title="Kunci VO dan siapkan audio dulu"'}>Salin prompt video</button></div>
    ${step(4, !!vid, 'Unggah MP4 hasil Claude')}
    <div class="igs-row"><label class="btn sec sm igs-file">${vid ? 'Ganti' : 'Unggah'} MP4<input type="file" accept="video/*" data-igvideo="${esc(r.id)}" hidden></label><label class="btn ghost sm igs-file">Cover PNG<input type="file" accept="image/*" data-igcover="${esc(r.id)}" hidden></label>${vid ? `<a class="btn soft sm" href="${esc(vid.url)}" target="_blank" rel="noopener">Buka di Drive</a>` : ''}</div>
  </div>
  ${p.caption ? `<div class="igs-cap"><b>pakarify</b> ${esc(capText(p))}</div><div class="igs-row wrap"><button class="btn soft sm" data-igcopy="cap:${esc(r.key)}">Salin caption</button></div>` : ''}
  ${p.musik ? `<p class="igs-note"><b>Musik:</b> ${esc(p.musik)}</p>` : ''}
  ${sched(r)}`;
}
async function paintResults(c) {
  for (const r of postsOf(c.id).filter(x => x.status !== 'Ide' && x.d.hasil && x.jenis !== 'Reels')) {
    if (st.busy[r.id]) continue; st.busy[r.id] = true;
    try { await renderPng(c, r); } catch (e) { console.warn(e); st.png[r.id] = {sig:'x', list:[], bad:0, err:String(e && e.message || e)}; }
    st.busy[r.id] = false; const box = document.getElementById('box-' + r.id); if (box) box.innerHTML = postCard(c, rowsOf(c.id).find(x => x.id === r.id));
  }
}
/* layar penuh */
function full(id, n) {
  const P = st.png[id]; if (!P) return; const L = P.list.length; n = ((n % L) + L) % L; st.slide[id] = n; st.fs = id;
  let ov = document.getElementById('igsFull'); if (!ov) { ov = document.createElement('div'); ov.id = 'igsFull'; document.body.appendChild(ov); }
  ov.innerHTML = `<img src="${P.list[n] || ''}" alt=""><button class="x" data-igfsx aria-label="Tutup">×</button>${L > 1 ? `<button class="a l" data-igfsn="-1" aria-label="Sebelumnya">‹</button><button class="a r" data-igfsn="1" aria-label="Berikutnya">›</button>` : ''}<span class="n">${n + 1} / ${L}</span>`;
  ov.hidden = false;
}
function fullClose() { const ov = document.getElementById('igsFull'); if (ov) ov.hidden = true; const c = cls(); if (c && st.fs) { const r = rowsOf(c.id).find(x => x.id === st.fs), b = document.getElementById('box-' + st.fs); if (r && b) b.innerHTML = postCard(c, r); } st.fs = null; }
document.addEventListener('keydown', e => { if (!st.fs) return; if (e.key === 'Escape') fullClose(); if (e.key === 'ArrowRight') full(st.fs, (st.slide[st.fs] || 0) + 1); if (e.key === 'ArrowLeft') full(st.fs, (st.slide[st.fs] || 0) - 1); });
async function upIg(c, r, file, kind, maxMb) {
  if (!file) return null; if (file.size > maxMb * 1024 * 1024) { toast(`File lebih dari ${maxMb} MB. Kompres dulu.`, 'err'); return null; }
  toast(`Mengunggah ${file.name}…`, 'info');
  try { const u = await api.upload(file, {nama:'Konten IG ' + short(c).slice(0, 50), id:r.id, kind}); return {url:u.url, name:file.name, demo:!!u.demo}; }
  catch (e) { toast('Gagal mengunggah: ' + e.message, 'err'); return null; }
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
function promptVO(c, key) {
  const i = classInfo(c), k = kOf(key), p = gptOf(c.id, key) || {};
  return `Tulis naskah Reels Instagram Pakarify ${k.durasi || 20} detik untuk kelas "${i.judul}" (${i.jadwal}, daftar: ${i.link}).
Ide: ${p.angle || p.judul || k.isi}
Gaya visual video: ${LEMO[k.gaya || p.gaya] || ''}
Cari data nyata terbaru bila perlu (sertakan sumber).

${ATURAN_REELS}

${COPY}

Balas dengan: 1) VOICEOVER (paragraf polos siap tempel ElevenLabs, boleh tag emosi [..], tanpa durasi), 2) teks layar per adegan, 3) arahan adegan, 4) musik, 5) caption + maks 5 hashtag, 6) sumber data.`;
}
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-igstep],[data-igskip],[data-igcopy],[data-igview],[data-igsave],[data-igfil],[data-igdet],[data-igpaste],[data-igsavehasil],[data-igredo],[data-igsl],[data-igdl],[data-igdl1],[data-igsch],[data-igcal],[data-igopen],[data-ignew],[data-igcusave],[data-igvid],[data-igtab],[data-igfull],[data-igfsx],[data-igfsn],[data-igvosave],[data-igvoedit],[data-igrerender]');
  if (!t) { if (st.fs && e.target.id === 'igsFull') fullClose(); return; }
  const d = t.dataset;
  if ('igfsx' in d) return fullClose();
  if (d.igrerender) { delete st.png[d.igrerender]; st.busy[d.igrerender] = false; const c = cls(); if (c) { const b = document.getElementById('box-' + d.igrerender); if (b) b.innerHTML = postCard(c, rowsOf(c.id).find(x => x.id === d.igrerender)); paintResults(c); } return; }
  if (d.igfsn) return full(st.fs, (st.slide[st.fs] || 0) + +d.igfsn);
  if (d.igcal) { st.calM = new Date(st.calM.getFullYear(), st.calM.getMonth() + +d.igcal, 1); return renderBrief(); }
  if (d.igopen) { window.BF_PEND = 'ig'; st.cid = null; bfOpen(d.igopen, 'ig'); st.step = 4; return renderBrief(); }
  const c = cls(); if (!c) return;
  if (d.igstep) { const n = +d.igstep; if (!unlocked(c, n)) return toast('Selesaikan langkah sebelumnya, atau tekan "Lewati kunci →"', 'info'); st.step = n; return renderBrief(); }
  if ('igskip' in d) { store.set('pkt-igskip-' + c.id, !skipOn(c.id)); return renderBrief(); }
  if (d.igfil) { st.filter = d.igfil; return renderBrief(); }
  if (d.igtab) { st.tab4 = d.igtab; return renderBrief(); }
  if (d.igdet) return detail(c, d.igdet);
  if ('ignew' in d) return newCustom(c);
  if ('igcusave' in d) {
    const idea = $('#cuI').value.trim(); if (!idea) return toast('Tulis idenya dulu', 'err');
    const jenis = $('#cuJ').value, key = 'u' + Date.now().toString(36), nn = Math.max(1, +$('#cuN').value || 5);
    const g = {id:key, judul:idea.split(/[.?!\n]/)[0].slice(0, 80), angle:idea, tahap:$('#cuT').value, mode:$('#cuM').value, trending:$('#cuTr').checked, referensi:$('#cuR').value.trim(), gaya:$('#cuG').value, custom:true};
    if (jenis === 'Reels') g.durasi = Math.min(30, nn > 10 ? nn : 20); else g.slides = Math.min(10, nn);
    const ok = await saveIg({id:pid(c.id, key), kelasId:c.id, jenis, key, status:jenis === 'Reels' ? 'Siapkan VO' : 'Prompt Claude disalin', label:'Custom · ' + g.judul, d:{gpt:g, gaya:g.gaya}});
    if (!ok) return; closeModal();
    if (jenis === 'Reels') { st.step = 4; st.tab4 = 'Reels'; renderBrief(); return copy(promptVO(c, key), 'Prompt naskah Reels disalin. Tempel di ChatGPT/Claude, lalu isi VO di kartu Reels.'); }
    await copy(promptClaude(c, key), 'Prompt Claude disalin. Tempel di Claude, lalu tempel hasilnya di langkah 4.'); st.step = 4; st.tab4 = 'Carousel'; return renderBrief();
  }
  if (d.igvid) {
    closeModal(); const k = kOf(d.igvid), r = postRow(c.id, d.igvid);
    if (!r) await saveIg({id:pid(c.id, d.igvid), kelasId:c.id, jenis:'Reels', key:d.igvid, status:'Siapkan VO', label:k.nama, d:{}});
    else if (r.status === 'Ide') await saveIg({...r, status:'Siapkan VO', label:r.raw.label});
    st.step = 4; st.tab4 = 'Reels'; renderBrief(); setTimeout(() => { const b = document.getElementById('box-' + pid(c.id, d.igvid)); if (b) b.scrollIntoView({behavior:'smooth', block:'center'}); }, 80); return;
  }
  if (d.igvosave || d.igvoedit) {
    const id = d.igvosave || d.igvoedit, r = rowsOf(c.id).find(x => x.id === id); if (!r) return;
    if (d.igvoedit) { await saveIg({...r, label:r.raw.label, d:{...r.d, voOk:false}}); return renderBrief(); }
    const v = (document.querySelector(`[data-igvo="${id}"]`) || {}).value || ''; if (v.trim().split(/\s+/).length < 8) return toast('Naskah VO terlalu pendek', 'err');
    const words = v.replace(/\[[^\]]*\]/g, '').trim().split(/\s+/).length, k = kOf(r.key) || {}, est = Math.round(words / 2.3);
    if (est > 32) toast(`VO ±${est} detik (${words} kata). Maksimal 30 detik, pertimbangkan dipersingkat.`, 'info');
    await saveIg({...r, status:r.status === 'Siapkan VO' ? 'VO siap' : r.status, label:r.raw.label, d:{...r.d, voFinal:v.trim(), voOk:true}}, `VO dikunci (±${est} dtk). Rekam di ElevenLabs lalu unggah MP3-nya.`); return renderBrief();
  }
  if (d.igfull) { closeModal(); return full(d.igfull, st.slide[d.igfull] || 0); }
  if (d.igpaste) { closeModal(); st.step = 4; st.tab4 = 'Carousel'; renderBrief(); setTimeout(() => { const b = document.getElementById('box-' + pid(c.id, d.igpaste)); if (b) b.scrollIntoView({behavior:'smooth', block:'center'}); }, 80); return; }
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
    if (what === 'vop') return copy(promptVO(c, key), 'Prompt naskah disalin.');
    if (what === 'claude') {
      const k = kOf(key), r = postRow(c.id, key);
      if (k.jenis === 'Reels') { if (!r || !r.d.voOk || !(r.d.audio || r.d.audioSelf)) return toast('Kunci VO dan siapkan audio dulu', 'err'); await copy(promptVideo(c, key), 'Prompt video disalin. Tempel di Claude + lampirkan MP3 VO.'); if (r.status !== 'Siap posting' && r.status !== 'Terjadwal') await saveIg({...r, status:'Prompt video disalin', label:r.raw.label}); return renderBrief(); }
      await copy(promptClaude(c, key), 'Prompt Claude disalin. Tempel di Claude, lalu tempel jawabannya di kartu postingan.');
      if (!r) await saveIg({id:pid(c.id, key), kelasId:c.id, jenis:k.jenis, key, status:'Prompt Claude disalin', label:k.nama, d:{}});
      else if (r.status === 'Ide') await saveIg({...r, status:'Prompt Claude disalin', label:r.raw.label});
      return renderBrief();
    }
    if (what === 'vo') return copy((gptOf(c.id, key) || {}).voiceover || '', 'Voiceover disalin. Tempel di ElevenLabs.');
    if (what === 'cap') return copy(capText(gptOf(c.id, key) || {}), 'Caption disalin');
    const r = rowsOf(c.id).find(x => x.id === key); if (!r) return; const h = r.d.hasil || {};
    if (what === 'vom') { const box = document.querySelector(`[data-igvo="${key}"]`); return copy((box && box.value) || r.d.voFinal || h.voiceover || (r.d.gpt || {}).voiceover || '', 'Voiceover disalin. Tempel di ElevenLabs.'); }
    if (what === 'capm') return copy(h.caption ? [h.caption, (h.hashtag || []).join(' ')].filter(Boolean).join('\n\n') : capText(r.d.gpt || {}), 'Caption disalin');
  }
  if (d.igsl) { const [id, dir] = d.igsl.split('|'), r = rowsOf(c.id).find(x => x.id === id); if (!r || !r.d.hasil) return; const L = r.d.hasil.slides.length; st.slide[id] = ((st.slide[id] || 0) + +dir + L) % L; const box = document.getElementById('box-' + id); if (box) box.innerHTML = postCard(c, r); return; }
  if (d.igdl1 || d.igdl) { const id = d.igdl1 || d.igdl, r = rowsOf(c.id).find(x => x.id === id), P = st.png[id]; if (!r || !P) return; const base = `${slug(short(c)).slice(0, 30)}-${r.key}`;
    if (d.igdl1) { const n = st.slide[id] || 0; return P.list[n] && dl(P.list[n], `${base}-${String(n + 1).padStart(2, '0')}.png`); }
    for (let n = 0; n < P.list.length; n++) { if (P.list[n]) { dl(P.list[n], `${base}-${String(n + 1).padStart(2, '0')}.png`); await new Promise(ok => setTimeout(ok, 350)); } }
    return toast(P.list.filter(Boolean).length + ' PNG diunduh (izinkan unduhan ganda jika browser bertanya)'); }
  if (d.igsch) return schedule(c, d.igsch);
});
document.addEventListener('change', async e => {
  const fi = e.target.closest('[data-igfile]'); if (fi && fi.files[0]) { const tx = await fi.files[0].text(); const box = document.querySelector(`[data-igpastebox="${fi.dataset.igfile}"]`); if (box) { box.value = tx; const b = document.querySelector(`[data-igsavehasil="${fi.dataset.igfile}"]`); if (b) b.click(); } return; }
  const c = cls(); if (!c) return;
  const t = e.target.closest('[data-igf]'); if (t) { await saveStrat({[t.dataset.igf]:t.value.trim()}); return renderBrief(); }
  const g = e.target.closest('[data-iggaya]'); if (g) { const r = rowsOf(c.id).find(x => x.id === g.dataset.iggaya); if (r) await saveIg({...r, label:r.raw.label, d:{...r.d, gaya:g.value}}); return; }
  const as = e.target.closest('[data-igaudioself]'); if (as) { const r = rowsOf(c.id).find(x => x.id === as.dataset.igaudioself); if (r) await saveIg({...r, label:r.raw.label, d:{...r.d, audioSelf:as.checked}}); return renderBrief(); }
  for (const [attr, kind, mb, field] of [['data-igaudio', 'IG Audio VO', 20, 'audio'], ['data-igvideo', 'IG Reels MP4', 25, 'video'], ['data-igcover', 'IG Reels Cover', 10, 'cover']]) {
    const el = e.target.closest(`[${attr}]`); if (!el || !el.files[0]) continue;
    const r = rowsOf(c.id).find(x => x.id === el.getAttribute(attr)); if (!r) return;
    const u = await upIg(c, r, el.files[0], kind, mb); if (!u) return;
    const st2 = field === 'video' && r.status !== 'Terjadwal' ? 'Siap posting' : r.status;
    await saveIg({...r, status:st2, label:r.raw.label, d:{...r.d, [field]:u}}, u.demo ? 'Mode contoh: file tercatat (belum ke Drive)' : el.files[0].name + ' masuk ke Drive'); return renderBrief();
  }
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
.igs-new{border:2px dashed #B9A8FF !important;background:#FBFAFF !important;cursor:pointer;text-align:left;font:inherit;border-top:2px dashed #B9A8FF !important}.igs-new b{font-size:34px;color:#5B2BE0}
.igs-media .fs{position:absolute;left:10px;top:10px;width:34px;height:34px;border-radius:8px;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:18px;cursor:pointer}
#igsFull{position:fixed;inset:0;z-index:9999;background:rgba(8,6,20,.94);display:flex;align-items:center;justify-content:center}#igsFull[hidden]{display:none}
#igsFull img{max-width:96vw;max-height:94vh;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#igsFull .x{position:absolute;right:20px;top:16px;width:46px;height:46px;border-radius:50%;border:0;background:#fff;font-size:28px;cursor:pointer}
#igsFull .a{position:absolute;top:50%;transform:translateY(-50%);width:56px;height:56px;border-radius:50%;border:0;background:rgba(255,255,255,.92);font-size:32px;cursor:pointer}#igsFull .a.l{left:24px}#igsFull .a.r{right:24px}
#igsFull .n{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);color:#fff;font-weight:700}
.igs-media iframe{width:100%;height:100%;border:0;display:block}
.igs-reel{padding:4px 12px 0;display:grid;gap:8px}.igs-reel .igs-row{margin-top:0}
.igs-rs{display:flex;gap:10px;align-items:center;font-weight:800;font-size:13px;margin-top:6px}.igs-rs b{width:24px;height:24px;border-radius:50%;background:#F1F4FA;display:grid;place-items:center;font-size:12px}.igs-rs.ok b{background:#16A34A;color:#fff}
.igs-reel select,.igs-form select,.igs-form textarea{border:1.5px solid var(--line2);border-radius:10px;padding:8px 10px;font:inherit;font-size:13px}
.igs-warn{margin:8px 12px 0;padding:10px 12px;border-radius:12px;background:#FFF7DB;font-size:12.5px;line-height:1.45}.igs-warn.bad{background:#FFE4EA;color:#9F1239}.igs-warn ul{margin:6px 0 0;padding-left:18px}.igs-warn summary{cursor:pointer}
.igs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px}
.igs-k{background:#fff;border-radius:18px;padding:16px;box-shadow:0 6px 20px rgba(20,15,58,.06);border-top:5px solid var(--tc);display:flex;flex-direction:column}
.igs-k.star{box-shadow:0 0 0 2px #FFC83D,0 6px 20px rgba(20,15,58,.08)}
.igs-det h4{margin:16px 0 6px;display:flex;gap:8px;align-items:center}.igs-sl{padding-left:20px}.igs-sl li{margin-bottom:10px}.igs-sl small{color:#5B2BE0;font-weight:800;display:block}.igs-sl p{margin:2px 0}.igs-sl em{font-size:12px;color:var(--ink3)}
.igs-vo{white-space:pre-wrap;background:#F7F5FF;border-radius:12px;padding:12px;font:13px/1.6 var(--f);max-height:320px;overflow:auto;margin:0}
.igs-res{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,420px));gap:18px}
.igs-post{background:#fff;border-radius:16px;box-shadow:0 10px 30px rgba(20,15,58,.08);overflow:hidden;padding-bottom:12px}
.igs-load{padding:30px;text-align:center;color:var(--ink3);display:flex;flex-direction:column;align-items:center;justify-content:center}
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

window.IGS = {lint, fixJson, renderTest:async (h, jenis) => { const r = {id:'test-' + Date.now(), jenis:jenis || 'Carousel', d:{hasil:h}}; const L = await renderPng(cls() || S.classes[0], r); window.__igErr = st.png[r.id].errs; return L; }, render, calendar, KATALOG_C, KATALOG_R, promptGpt, promptClaude, promptVideo, parseGpt, parseSlides, KIT_CSS};
if (typeof renderBrief === 'function' && document.querySelector('#v-brief') && !document.querySelector('#v-brief').hidden) renderBrief();
})();
