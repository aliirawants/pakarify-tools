/* ============================================================
   Design > Instagram Studio + Kalender posting
   Alur: 1 Data kelas → 2 Strategi (prompt ChatGPT) → 3 Katalog & prompt Claude → 4 Hasil & jadwal
   Data: sheet "Konten IG" (TABS.igk). Gambar hasil Claude: repo ini, folder posts/<kelas>/<id>/ + manifest.json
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
- Semua slide: logo Pakarify menggantung di tengah atas dalam tab putih membulat (pakai file assets/pakarify-logo.png di repo, JANGAN logo buatan), footer kiri "@pakarify · pakarify.com", kanan nomor halaman tebal "01/04".`;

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

/* ---------- util ---------- */
const st = {cid:null, step:1, filter:'Semua', mf:{}, slide:{}, calM:null};
const short = c => (c ? c.judul : '').replace(/^Masterclass\s*/i, '');
const slug = v => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kelas';
const folderOf = (cid, key) => `posts/${slug(cid)}/${key}/`;
const pj = (v, d) => { if (v && typeof v === 'object') return v; try { return JSON.parse(v || '') || d; } catch (_) { return d; } };
const nowIso = () => iso(new Date());
const cls = () => S.classes.find(c => c.id === st.cid);
const rowsOf = cid => (S.igk || []).filter(r => r.kelasId === cid);
const strat = cid => (S.igk || []).find(r => r.id === 'igs-' + cid);
const stratData = cid => pj((strat(cid) || {}).data, {});
const postRow = (cid, key) => (S.igk || []).find(r => r.id === `igp-${cid}-${key}`);
const normDate = v => { v = String(v || ''); if (/T/.test(v)) { const x = new Date(v); return isNaN(x) ? '' : iso(x); } return v.slice(0, 10); };
const skipOn = cid => !!store.get('pkt-igskip-' + cid, false);
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg || 'Disalin'); }
  catch (_) { openModal(`<div class="mh"><div><h3>Salin manual</h3><p>Browser menolak menyalin otomatis. Pilih semua teks lalu salin.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">×</button></div><div class="mb"><textarea class="igs-ta" style="min-height:320px">${esc(text)}</textarea></div>`); }
}
function upsert(rec) {
  rec.diupdate = nowIso(); if (!rec.dibuat) rec.dibuat = nowIso();
  const i = S.igk.findIndex(r => r.id === rec.id); if (i < 0) S.igk.push(rec); else S.igk[i] = rec;
  return saveRec('igk', rec);
}
function saveStrat(patch) {
  const c = cls(); const old = strat(c.id) || {id:'igs-' + c.id, kelasId:c.id, kelas:short(c), jenis:'Strategi', katalog:'', tahap:'', judul:'Strategi Instagram', status:'Draft', tanggal:'', rekom:'', folder:''};
  const data = {...stratData(c.id), ...patch};
  return upsert({...old, data:JSON.stringify(data), status:data.gpt ? 'Strategi siap' : 'Draft'});
}
function postFromGpt(cid, key) {
  const g = (stratData(cid).gpt || {}); return [...(g.carousel || []), ...(g.reels || [])].find(p => p.id === key) || null;
}
function ensurePost(key, patch) {
  const c = cls(), k = kOf(key), g = postFromGpt(c.id, key) || {}, rk = stratData(c.id).gpt?.rekomendasi || {};
  const old = postRow(c.id, key) || {id:`igp-${c.id}-${key}`, kelasId:c.id, kelas:short(c), jenis:k.jenis, katalog:k.nama, tahap:k.tahap, judul:g.judul || k.nama, status:'Ide', tanggal:'', rekom:(rk.carousel === key || rk.reels === key) ? 'Ya' : '', data:'{}', folder:folderOf(c.id, key)};
  return upsert({...old, ...patch});
}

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
    {k:'Foto narasumber', ok:!!i.foto, v:i.foto || 'Isi link foto di bawah', wajib:false, f:'fotoNarsum'},
    {k:'Harga / early bird', ok:!!i.harga, v:i.harga || 'Isi harga di bawah', wajib:false, f:'harga'},
  ];
}
const step1Ok = c => checks(c).every(x => !x.wajib || x.ok);
const step2Ok = c => !!stratData(c.id).gpt;
const step3Ok = c => rowsOf(c.id).some(r => r.jenis !== 'Strategi' && r.status && r.status !== 'Ide');
const unlocked = (c, n) => skipOn(c.id) || n === 1 || (n === 2 && step1Ok(c)) || (n === 3 && step1Ok(c) && step2Ok(c)) || (n === 4 && step1Ok(c) && step2Ok(c) && step3Ok(c));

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
  const m = String(txt).match(/```(?:pakarify-ig|json)?\s*([\s\S]*?)```/); let raw = m ? m[1] : txt;
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}'); if (a < 0 || b < 0) throw new Error('JSON tidak ditemukan');
  const j = JSON.parse(raw.slice(a, b + 1));
  if (!Array.isArray(j.carousel) && !Array.isArray(j.reels)) throw new Error('Tidak ada "carousel" atau "reels"');
  j.carousel = j.carousel || []; j.reels = j.reels || []; j.alur = j.alur || []; j.rekomendasi = j.rekomendasi || {};
  return j;
}

/* ---------- prompt Claude (langkah 3) ---------- */
function promptClaude(c, key) {
  const i = classInfo(c), k = kOf(key), p = postFromGpt(c.id, key) || {id:key, judul:k.nama}, dir = folderOf(c.id, key), reels = k.jenis === 'Reels';
  return `Kerjakan satu postingan Instagram ${reels ? 'REELS' : 'CAROUSEL'} Pakarify sampai selesai lalu unggah hasilnya ke website tools.

REPO & TUJUAN
- Repo GitHub: aliirawants/pakarify-tools (GitHub Pages). Tambahkan repo ini ke sesi dengan akses push, clone, kerjakan di sana.
- Simpan SEMUA file hasil di folder: ${dir}
- Wajib ada ${dir}manifest.json dengan format:
  {"id":"${key}","kelasId":"${c.id}","jenis":"${k.jenis}","katalog":"${k.nama}","slides":["01.png","02.png"],"cover":"01.png",${reels ? '"video":"reel.mp4 atau null",' : ''}"caption":"caption final","hashtag":["#tag"],"voiceover":"${reels ? 'VO final' : ''}","kredit":["Foto: sumber / fotografer"],"sumberData":["sumber angka"],"catatan":"hal yang perlu dicek manusia","dibuat":"YYYY-MM-DD"}
- Commit dengan pesan "IG ${key}: ${short(c).slice(0, 50)}" lalu push langsung ke branch main. Website akan otomatis menampilkan gambar dari folder itu (1–2 menit setelah push).

DATA KELAS
- Judul: ${i.judul}
- Jadwal: ${i.jadwal} · ${i.sesi} sesi live via Zoom
- Narasumber: ${i.narsum}${i.jabatan ? ' — ' + i.jabatan : ''}${i.foto ? '\n- Foto narasumber (pakai ini, jangan cari foto orang di internet): ' + i.foto : '\n- Foto narasumber: belum ada → pakai avatar inisial bulat'}
- Harga: ${i.harga || '{{harga}} (tandai di catatan)'} · Link daftar: ${i.link}
- Materi utama: ${i.materi.map(m => m.judul).join('; ') || '-'}

BRIEF DARI CHATGPT (katalog ${k.id} · ${k.nama} · tahap ${k.tahap}${reels ? ' · ' + k.durasi + ' detik' : ''})
${JSON.stringify(p, null, 1)}

TUGASMU
1. UPGRADE brief: cek ulang setiap angka ke sumber aslinya (perbaiki kalau salah/basi, ganti {{angka}} dengan data nyata bila ketemu), tajamkan hook, rapikan caption sesuai aturan di bawah.
2. CARI FOTO ASLI di internet sesuai arahan visual (NASA Earth Observatory, Wikimedia Commons, situs instansi, Unsplash/Pexels). Jangan gambar AI. Jangan foto tokoh publik/orang terkenal. Catat kredit setiap foto.
   Unduh langsung ke folder kerja. Kalau shell tidak bisa mengakses situsnya, unduh lewat browser (Claude in Chrome) ke folder yang terhubung lalu pindahkan ke workspace. Gambar TIDAK perlu ditampilkan di chat.
3. BUAT ${reels ? `frame Reels 1080×1920: 01.png = cover (thumbnail), lalu 1 frame per adegan (02.png, 03.png, …) berisi teks layar di zona aman. Kalau ffmpeg tersedia, rangkai juga reel.mp4 tanpa audio (${k.durasi} detik, 30 fps, gerak zoom/geser halus); kalau tidak, isi "video": null.` : 'slide carousel 1080×1350 bernama 01.png, 02.png, … sesuai slides di brief (slide terakhir Poster-CTA).'}
   Render dari HTML/CSS (mis. Playwright/Chromium headless, device scale 1) supaya ukuran persis. Font Montserrat, Anton, Inter dari Google Fonts / npm @fontsource.
4. Tulis manifest.json, commit, push. Setelah itu balas SINGKAT: daftar file, hal yang perlu dicek (harga, link, foto), dan kredit foto.

BRAND PAKARIFY
${BRAND}

TEMPLATE VISUAL (contoh nyata ada di assets/ig-ref/ di repo; buka maksimal 1 contoh hanya jika perlu)
${TEMPLATES}
${reels ? '\n' + ATURAN_REELS + '\n' : ''}
${ATURAN}

HEMAT TOKEN
- Jangan menempel gambar atau base64 ke chat. Kerjakan semua lewat file.
- Cek visual cukup SEKALI: gabungkan semua slide jadi satu contact sheet kecil (mis. lebar 1200 px), lihat, perbaiki yang perlu, selesai.
- Jangan ulang-ulang render penuh; perbaiki per slide saja.`;
}

/* ---------- render utama ---------- */
function stepper(c) {
  const L = ['Data kelas', 'Strategi ChatGPT', 'Katalog & prompt Claude', 'Hasil & jadwal'];
  return `<div class="igs-top"><div class="igs-steps">${L.map((l, k) => { const n = k + 1, ok = [step1Ok, step2Ok, step3Ok, () => rowsOf(c.id).some(r => r.status === 'Terjadwal' || r.status === 'Siap posting')][k](c), lock = !unlocked(c, n);
    return `<button data-igstep="${n}" class="${st.step === n ? 'on' : ''} ${ok ? 'ok' : ''} ${lock ? 'lock' : ''}" ${lock ? 'title="Selesaikan langkah sebelumnya dulu"' : ''}><b>${ok ? '✓' : n}</b>${l}${lock ? ' 🔒' : ''}</button>`; }).join('<i></i>')}</div>
    <button class="btn ${skipOn(c.id) ? 'soft' : 'sec'} sm" data-igskip>${skipOn(c.id) ? 'Kunci aktif lagi' : 'Lewati kunci →'}</button></div>`;
}
function render(host) {
  const c = BF && S.classes.find(x => x.id === BF.cid); if (!c) return;
  if (st.cid !== c.id) { st.cid = c.id; st.step = step2Ok(c) ? (step3Ok(c) ? 4 : 3) : (step1Ok(c) ? 2 : 1); }
  if (!unlocked(c, st.step)) st.step = 1;
  const body = [s1, s2, s3, s4][st.step - 1](c);
  host.innerHTML = `<div class="igs">${stepper(c)}${body}</div>`;
  if (st.step === 4) loadResults(c);
}
function s1(c) {
  const ch = checks(c), ok = step1Ok(c), i = classInfo(c);
  return `<div class="igs-card"><h3>1 · Data kelas</h3><p class="muted">Semua prompt diambil dari data ini. Yang bertanda wajib harus terisi sebelum lanjut.</p>
  <div class="igs-chk">${ch.map(x => `<div class="${x.ok ? 'ok' : x.wajib ? 'bad' : 'warn'}"><b>${x.ok ? '✓' : x.wajib ? '✕' : '!'}</b><span>${esc(x.k)}${x.wajib ? '' : ' <em>(opsional)</em>'}</span><small>${esc(x.v)}</small></div>`).join('')}</div>
  <div class="igs-form">
    <label>Link foto narasumber<input data-igf="fotoNarsum" value="${esc(i.foto)}" placeholder="https://… (Drive publik / LinkedIn / website)"></label>
    <label>Harga / early bird<input data-igf="harga" value="${esc(i.harga)}" placeholder="Rp149.000 (early bird s.d. H-7)"></label>
    <label>Link daftar<input data-igf="link" value="${esc(i.link)}" placeholder="lynk.id/pakarify"></label>
  </div>
  <div class="igs-foot"><span class="muted">${ok ? 'Data wajib lengkap.' : 'Lengkapi data wajib dulu, atau tekan "Lewati kunci" di kanan atas.'}</span><button class="btn pri" data-igstep="2" ${unlocked(c, 2) ? '' : 'disabled'}>Lanjut ke Strategi →</button></div></div>`;
}
function s2(c) {
  const g = stratData(c.id).gpt;
  return `<div class="igs-card"><h3>2 · Strategi dari ChatGPT</h3><p class="muted">Salin prompt, tempel di ChatGPT (aktifkan pencarian web), lalu tempel jawabannya di sini. Hasilnya: CAVAC, 12 ide carousel, 6 ide reels, caption, voiceover, arahan musik, dan alur posting.</p>
  <div class="igs-row"><button class="btn pri" data-igcopy="gpt">Salin prompt ChatGPT</button><button class="btn sec" data-igview="gpt">Lihat prompt</button></div>
  <textarea class="igs-ta" id="igsPaste" placeholder="Tempel jawaban ChatGPT di sini (blok \`\`\`pakarify-ig … \`\`\`)"></textarea>
  <div class="igs-row"><button class="btn soft" data-igsave="gpt">Simpan hasil</button>${g ? `<span class="igs-ok">✓ Strategi tersimpan · ${g.carousel.length} carousel · ${g.reels.length} reels</span>` : ''}</div></div>
  ${g ? cavacBox(g) + `<div class="igs-foot"><span></span><button class="btn pri" data-igstep="3">Lanjut ke Katalog →</button></div>` : ''}`;
}
function cavacBox(g) {
  const cv = g.cavac || {}, li = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  return `<div class="igs-card"><h3>CAVAC ringkas</h3><div class="igs-cavac">
    <div><b>Arah brand</b><p>${esc(cv.arah || '')}</p></div><div><b>CEP</b><ul>${li(cv.cep)}</ul></div><div><b>Advertised value</b><ul>${li(cv.value)}</ul></div><div><b>Angle</b><ul>${li(cv.angle)}</ul></div>
    <div class="g"><b>Lakukan</b><ul>${li(cv.lakukan)}</ul></div><div class="r"><b>Hindari</b><ul>${li(cv.hindari)}</ul></div></div></div>`;
}
function s3(c) {
  const g = stratData(c.id).gpt || {carousel:[], reels:[], alur:[], rekomendasi:{}}, rk = g.rekomendasi || {};
  const items = ALL_K.filter(k => st.filter === 'Semua' || st.filter === k.jenis || st.filter === k.tahap);
  const rec = [rk.carousel, rk.reels].filter(Boolean);
  return `<div class="igs-card"><h3>Alur posting yang disarankan</h3>${g.alur.length ? `<div class="igs-flow">${g.alur.map((a, n) => { const k = kOf(a.id) || {}; return `<button data-igdet="${esc(a.id)}" style="--tc:${TAHAP[k.tahap] || '#5B2BE0'}"><small>${esc(a.jadwal || 'Langkah ' + (n + 1))}</small><b>${esc(k.nama || a.id)}</b><span>${esc(k.jenis || '')} · ${esc(k.tahap || '')}</span></button>`; }).join('<i>→</i>')}</div>` : '<p class="muted">Belum ada alur. Tempel hasil ChatGPT di langkah 2.</p>'}
   ${rec.length ? `<div class="igs-rec">⭐ <b>Most recommended:</b> ${rec.map(id => esc((kOf(id) || {}).nama || id) + ' (' + esc((kOf(id) || {}).jenis || '') + ')').join(' · ')}${rk.alasan ? ` — <span>${esc(rk.alasan)}</span>` : ''}</div>` : ''}</div>
  <div class="igs-filter">${['Semua', 'Carousel', 'Reels', ...Object.keys(TAHAP)].map(f => `<button data-igfil="${f}" aria-pressed="${st.filter === f}">${f}</button>`).join('')}</div>
  <div class="igs-grid">${items.map(k => card(c, k, g, rec)).join('')}</div>`;
}
function card(c, k, g, rec) {
  const p = [...(g.carousel || []), ...(g.reels || [])].find(x => x.id === k.id) || {}, r = postRow(c.id, k.id), status = r ? r.status : 'Ide';
  return `<div class="igs-k ${rec.includes(k.id) ? 'star' : ''}" style="--tc:${TAHAP[k.tahap]}">
    <div class="igs-kh"><span class="tg">${k.tahap}</span><span class="jn">${k.jenis === 'Reels' ? '▶ Reels · ' + k.durasi + ' dtk' : '▦ Carousel · ' + k.slide + ' slide'}</span>${rec.includes(k.id) ? '<span class="st">⭐ Rekomendasi</span>' : ''}</div>
    <h4>${esc(k.nama)}</h4><p class="jd">${esc(p.judul || k.isi)}</p>${p.hook ? `<p class="hk">“${esc(p.hook)}”</p>` : ''}
    <div class="igs-kf"><span class="pill s-${slug(status)}">${esc(status)}${r && r.tanggal ? ' · ' + esc(normDate(r.tanggal)) : ''}</span>${p.skor ? `<span class="sk">skor ${esc(p.skor)}</span>` : ''}</div>
    <div class="igs-row"><button class="btn sec sm" data-igdet="${k.id}" ${p.id ? '' : 'disabled'}>Detail</button><button class="btn pri sm" data-igcopy="claude:${k.id}" ${p.id || skipOn(c.id) ? '' : 'disabled'}>Salin prompt Claude</button>${r && r.status !== 'Ide' ? `<button class="btn soft sm" data-igres="${k.id}">Hasil</button>` : ''}</div></div>`;
}
function detail(c, key) {
  const k = kOf(key), p = postFromGpt(c.id, key); if (!p) return toast('Belum ada ide untuk katalog ini', 'err');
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
const capText = p => [p.caption || '', (p.hashtag || []).join(' ')].filter(Boolean).join('\n\n');

/* ---------- langkah 4: hasil ala Instagram ---------- */
function s4(c) {
  const posts = rowsOf(c.id).filter(r => r.jenis !== 'Strategi' && r.status !== 'Ide');
  if (!posts.length) return `<div class="igs-card empty"><h4>Belum ada postingan yang diproses</h4><p>Salin prompt Claude dari katalog dulu. Setelah Claude push hasilnya, gambarnya muncul di sini.</p></div>`;
  return `<div class="igs-card"><div class="igs-row" style="justify-content:space-between"><div><h3 style="margin:0">4 · Hasil & jadwal</h3><p class="muted" style="margin:4px 0 0">Gambar dibaca dari folder posts/ di repo. Baru di-push? Tunggu 1–2 menit lalu muat ulang.</p></div><button class="btn sec sm" data-igreload>Muat ulang hasil</button></div></div>
  <div class="igs-res">${posts.map(r => `<div class="igs-post" id="igp-${esc(r.id)}" data-key="${esc(r.id.split('-').pop())}"><div class="igs-load">Memuat ${esc(r.katalog)}…</div></div>`).join('')}</div>`;
}
async function loadResults(c) {
  const posts = rowsOf(c.id).filter(r => r.jenis !== 'Strategi' && r.status !== 'Ide');
  for (const r of posts) {
    const key = r.id.slice(('igp-' + c.id + '-').length), box = document.getElementById('igp-' + r.id); if (!box) continue;
    let m = st.mf[r.id];
    if (!m) { try { const res = await fetch(folderOf(c.id, key) + 'manifest.json?t=' + Date.now(), {cache:'no-store'}); m = res.ok ? await res.json() : null; } catch (_) { m = null; } if (m) st.mf[r.id] = m; }
    box.innerHTML = igCard(c, r, key, m);
    if (m && r.status === 'Prompt Claude disalin') { r.status = 'Siap posting'; upsert(r); }
  }
}
function igCard(c, r, key, m) {
  const p = postFromGpt(c.id, key) || {}, dir = folderOf(c.id, key), k = kOf(key) || {};
  const head = `<div class="igs-ph"><img src="assets/pakarify-logo.png" alt=""><b>pakarify</b><span>${esc(k.jenis || '')} · ${esc(k.nama || '')}</span></div>`;
  if (!m) return `${head}<div class="igs-wait"><b>Belum ada hasil dari Claude</b><p>Folder: <code>${esc(dir)}</code></p><button class="btn soft sm" data-igcopy="claude:${key}">Salin prompt Claude lagi</button></div>${sched(r)}`;
  const sl = (m.slides || []).filter(Boolean), n = st.slide[r.id] || 0, reels = k.jenis === 'Reels', cap = m.caption ? [m.caption, (m.hashtag || []).join(' ')].filter(Boolean).join('\n\n') : capText(p);
  const media = reels && m.video && n === 0 ? `<video src="${esc(dir + m.video)}" controls playsinline poster="${esc(dir + (m.cover || sl[0] || ''))}"></video>` : `<img src="${esc(dir + sl[n])}" alt="Slide ${n + 1}">`;
  return `${head}<div class="igs-media ${reels ? 'v' : ''}">${media}${sl.length > 1 ? `<button class="nv l" data-igsl="${r.id}|-1" aria-label="Sebelumnya">‹</button><button class="nv r" data-igsl="${r.id}|1" aria-label="Berikutnya">›</button><span class="ct">${n + 1}/${sl.length}</span>` : ''}</div>
  ${sl.length > 1 ? `<div class="igs-dots">${sl.map((_, j) => `<i class="${j === n ? 'on' : ''}"></i>`).join('')}</div>` : ''}
  <div class="igs-act"><span>♡</span><span>💬</span><span>➤</span><span style="margin-left:auto">🔖</span></div>
  <div class="igs-cap"><b>pakarify</b> ${esc(cap)}</div>
  <div class="igs-row wrap"><button class="btn soft sm" data-igcopy="capm:${r.id}">Salin caption</button>${reels && m.voiceover ? `<button class="btn soft sm" data-igcopy="vom:${r.id}">Salin voiceover</button>` : ''}<a class="btn sec sm" href="${esc(dir + sl[n])}" download>Unduh slide ini</a><button class="btn sec sm" data-igdl="${r.id}">Unduh semua${reels && m.video ? ' + video' : ''}</button></div>
  ${(m.kredit || []).length || m.catatan ? `<p class="igs-note">${(m.kredit || []).map(esc).join(' · ')}${m.catatan ? `<br><b>Cek:</b> ${esc(m.catatan)}` : ''}</p>` : ''}
  ${sched(r)}`;
}
function sched(r) {
  const t = normDate(r.tanggal);
  return `<div class="igs-sched"><b>Agendakan posting</b><input type="date" data-igdate="${esc(r.id)}" value="${esc(t)}"><input type="time" data-igtime="${esc(r.id)}" value="${esc((pj(r.data, {}).jam) || '19:00')}"><button class="btn pri sm" data-igsch="${esc(r.id)}">${t ? 'Ubah jadwal' : 'Simpan jadwal'}</button>${t ? `<span class="igs-ok">✓ ${esc(r.status)} ${esc(t)}</span>` : ''}</div>`;
}
async function schedule(id) {
  const r = S.igk.find(x => x.id === id), d = $(`[data-igdate="${id}"]`).value, jam = $(`[data-igtime="${id}"]`).value || '19:00';
  if (!r || !d) return toast('Pilih tanggal dulu', 'err');
  r.tanggal = d; r.status = 'Terjadwal'; r.data = JSON.stringify({...pj(r.data, {}), jam}); await upsert(r);
  const ag = {id:'ag-' + r.id, judul:`Posting IG · ${r.katalog} · ${r.kelas}`.slice(0, 120), tanggal:d, mulai:jam, selesai:'', jenis:'Konten & desain', kelasId:r.kelasId, kelas:r.kelas, lokasi:'Instagram @pakarify', catatan:`${r.jenis} ${r.katalog}. File: ${r.folder}`, ulang:'', sampai:'', lewati:'', status:'', oleh:'Ali', dibuat:nowIso()};
  const i = S.agenda.findIndex(a => a.id === ag.id); const fx = typeof fixAgenda === 'function' ? fixAgenda(ag) : ag; if (i < 0) S.agenda.push(fx); else S.agenda[i] = fx;
  await saveRec('agenda', ag, 'Postingan diagendakan ' + d + ' · masuk Agenda Tim & Kalender');
  renderBrief();
}

/* ---------- kalender posting ---------- */
function calendar(host) {
  const base = st.calM || new Date(today0().getFullYear(), today0().getMonth(), 1); st.calM = base;
  const y = base.getFullYear(), mo = base.getMonth(), first = new Date(y, mo, 1), off = (first.getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
  const posts = (S.igk || []).filter(r => r.jenis !== 'Strategi' && normDate(r.tanggal));
  const by = {}; posts.forEach(r => { (by[normDate(r.tanggal)] = by[normDate(r.tanggal)] || []).push(r); });
  let cells = ''; for (let k = 0; k < off; k++) cells += '<div class="e"></div>';
  for (let d = 1; d <= days; d++) { const key = iso(new Date(y, mo, d)), L = by[key] || [], td = key === iso(today0());
    cells += `<div class="${td ? 'td' : ''}"><span class="n">${d}</span>${L.map(r => `<button data-igopen="${esc(r.kelasId)}" style="--tc:${TAHAP[r.tahap] || '#5B2BE0'}" title="${esc(r.kelas)}"><b>${r.jenis === 'Reels' ? '▶' : '▦'} ${esc(r.katalog)}</b><span>${esc((r.kelas || '').slice(0, 28))}</span></button>`).join('')}</div>`; }
  const up = posts.filter(r => normDate(r.tanggal) >= iso(today0())).sort((a, b) => normDate(a.tanggal).localeCompare(normDate(b.tanggal))).slice(0, 8);
  host.innerHTML = `<div class="igs"><div class="igs-card"><div class="igs-row" style="justify-content:space-between"><div><h3 style="margin:0">Kalender posting Instagram</h3><p class="muted" style="margin:4px 0 0">Semua kelas. Jadwal dibuat dari tombol "Agendakan posting" di tab Instagram dan ikut masuk Agenda Tim.</p></div>
    <div class="igs-row"><button class="btn sec sm" data-igcal="-1">‹</button><b>${BULAN[mo]} ${y}</b><button class="btn sec sm" data-igcal="1">›</button></div></div>
    <div class="igs-cal"><div class="h">Sen</div><div class="h">Sel</div><div class="h">Rab</div><div class="h">Kam</div><div class="h">Jum</div><div class="h">Sab</div><div class="h">Min</div>${cells}</div></div>
    <div class="igs-card"><h3>Berikutnya</h3>${up.length ? `<ul class="igs-up">${up.map(r => `<li><b>${esc(normDate(r.tanggal))}</b> ${esc((pj(r.data, {}).jam) || '')} · ${esc(r.jenis)} ${esc(r.katalog)} · <span class="muted">${esc(r.kelas)}</span> <button class="btn ghost sm" data-igopen="${esc(r.kelasId)}">Buka</button></li>`).join('')}</ul>` : '<p class="muted">Belum ada postingan terjadwal.</p>'}
    <div class="igs-leg">${Object.entries(TAHAP).map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div></div></div>`;
}

/* ---------- event ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-igstep],[data-igskip],[data-igcopy],[data-igview],[data-igsave],[data-igfil],[data-igdet],[data-igres],[data-igreload],[data-igsl],[data-igdl],[data-igsch],[data-igcal],[data-igopen]');
  if (!t) return; const d = t.dataset, c = cls();
  if (d.igcal) { st.calM = new Date(st.calM.getFullYear(), st.calM.getMonth() + +d.igcal, 1); return renderBrief(); }
  if (d.igopen) { window.BF_PEND = 'ig'; st.cid = null; bfOpen(d.igopen, 'ig'); st.step = 4; return renderBrief(); }
  if (!c) return;
  if (d.igstep) { const n = +d.igstep; if (!unlocked(c, n)) return toast('Selesaikan langkah sebelumnya, atau tekan "Lewati kunci →"', 'info'); st.step = n; return renderBrief(); }
  if ('igskip' in d) { store.set('pkt-igskip-' + c.id, !skipOn(c.id)); return renderBrief(); }
  if (d.igfil) { st.filter = d.igfil; return renderBrief(); }
  if (d.igdet) return detail(c, d.igdet);
  if (d.igres) { st.step = 4; return renderBrief(); }
  if ('igreload' in d) { st.mf = {}; return renderBrief(); }
  if (d.igview === 'gpt') { openModal(`<div class="mh"><div><h3>Prompt ChatGPT</h3></div><button class="icon-btn" data-mclose aria-label="Tutup">×</button></div><div class="mb"><pre class="igs-vo" style="max-height:60vh">${esc(promptGpt(c))}</pre></div><div class="mf"><button class="btn pri" data-igcopy="gpt">Salin</button></div>`); $('#mbox').classList.add('wide'); return; }
  if (d.igsave === 'gpt') {
    const v = $('#igsPaste').value.trim(); if (!v) return toast('Tempel jawaban ChatGPT dulu', 'err');
    try { const g = parseGpt(v); await saveStrat({gpt:g, ditempel:nowIso()}); toast(`Strategi tersimpan: ${g.carousel.length} carousel, ${g.reels.length} reels`); st.step = 3; renderBrief(); }
    catch (er) { toast('Gagal membaca JSON: ' + er.message, 'err'); }
    return;
  }
  if (d.igcopy) {
    const [what, key] = d.igcopy.split(':');
    if (what === 'gpt') return copy(promptGpt(c), 'Prompt disalin. Tempel di ChatGPT.');
    if (what === 'claude') { await copy(promptClaude(c, key), 'Prompt Claude disalin. Tempel di Claude.'); const r = postRow(c.id, key); if (!r || r.status === 'Ide') await ensurePost(key, {status:'Prompt Claude disalin'}); return renderBrief(); }
    if (what === 'vo') return copy((postFromGpt(c.id, key) || {}).voiceover || '', 'Voiceover disalin. Tempel di ElevenLabs.');
    if (what === 'cap') return copy(capText(postFromGpt(c.id, key) || {}), 'Caption disalin');
    if (what === 'capm' || what === 'vom') { const m = st.mf[key] || {}; const k2 = key.slice(('igp-' + c.id + '-').length);
      return what === 'vom' ? copy(m.voiceover || '', 'Voiceover disalin') : copy(m.caption ? [m.caption, (m.hashtag || []).join(' ')].filter(Boolean).join('\n\n') : capText(postFromGpt(c.id, k2) || {}), 'Caption disalin'); }
  }
  if (d.igsl) { const [id, dir] = d.igsl.split('|'), m = st.mf[id]; if (!m) return; const L = (m.slides || []).length; st.slide[id] = ((st.slide[id] || 0) + +dir + L) % L; const r = S.igk.find(x => x.id === id), key = id.slice(('igp-' + c.id + '-').length); const box = document.getElementById('igp-' + id); if (box && r) box.innerHTML = igCard(c, r, key, m); return; }
  if (d.igdl) { const m = st.mf[d.igdl]; if (!m) return; const key = d.igdl.slice(('igp-' + c.id + '-').length), dir = folderOf(c.id, key); const files = [...(m.slides || []), ...(m.video ? [m.video] : [])];
    for (const f of files) { const a = document.createElement('a'); a.href = dir + f; a.download = `${slug(short(c)).slice(0, 30)}-${key}-${f}`; document.body.appendChild(a); a.click(); a.remove(); await new Promise(r => setTimeout(r, 350)); }
    return toast(files.length + ' file diunduh (izinkan unduhan ganda jika browser bertanya)'); }
  if (d.igsch) return schedule(d.igsch);
});
document.addEventListener('change', e => {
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
.igs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px}
.igs-k{background:#fff;border-radius:18px;padding:16px;box-shadow:0 6px 20px rgba(20,15,58,.06);border-top:5px solid var(--tc);display:flex;flex-direction:column}
.igs-k.star{box-shadow:0 0 0 2px #FFC83D,0 6px 20px rgba(20,15,58,.08)}
.igs-kh{display:flex;gap:6px;flex-wrap:wrap;font-size:11px;font-weight:800}
.igs-kh .tg{background:var(--tc);color:#fff;border-radius:999px;padding:2px 8px}.igs-kh .jn{color:var(--ink2);padding:2px 0}.igs-kh .st{background:#FFC83D;border-radius:999px;padding:2px 8px}
.igs-k h4{margin:10px 0 4px;font-size:16px;color:#140F3A}.igs-k .jd{margin:0;font-size:13px;color:var(--ink2)}.igs-k .hk{margin:8px 0 0;font-size:13px;font-weight:600;color:#5B2BE0}
.igs-kf{display:flex;gap:8px;align-items:center;margin-top:auto;padding-top:10px;font-size:12px}
.igs-kf .pill{background:#F1F4FA;border-radius:999px;padding:3px 9px;font-weight:700}.igs-kf .s-siap-posting{background:#DCFCE7;color:#166534}.igs-kf .s-terjadwal{background:#E0E7FF;color:#3730A3}.igs-kf .s-prompt-claude-disalin{background:#FFF7DB}
.igs-kf .sk{color:var(--ink3)}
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

window.IGS = {render, calendar, KATALOG_C, KATALOG_R, promptGpt, promptClaude, parseGpt};
if (typeof renderBrief === 'function' && document.querySelector('#v-brief') && !document.querySelector('#v-brief').hidden) renderBrief();
})();
