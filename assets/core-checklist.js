/* =====================================================================
   CORE HCE · Checklist Kelas (prosedural, per kelas) + Reminder kelas terdekat
   ---------------------------------------------------------------------
   Terpisah dari Task & MoM (task umum). Checklist disusun dari product flow:
   Sebelum → Persiapan → Ongoing → Setelah. Sebagian item dicek OTOMATIS dari
   data tools (Jadwal Kelas, Riset Topik, Database Narasumber, TOR, Design/IG,
   CPR, Pendaftar, Finance, Ops Aset). Sisanya dicentang manual + catatan.

   Penyimpanan: sheet "Ops Aset" (sudah diizinkan Apps Script), tanpa kolom baru.
     • per kelas : ID chk-<kelasId>, Kelas ID "chk:<kelasId>", Jenis "Checklist Kelas",
                   Status "x/y" | "Arsip", Catatan = JSON {items, extra, note, arsip}
     • template  : ID chk-template, Kelas ID "chk:*", Jenis "Checklist Template",
                   Catatan = JSON {extra:[item], off:[key]}
   Kelas ID diawali "chk:" supaya tidak terbaca sebagai link aset di Operasional/LMS.
   ===================================================================== */
(function () {
const CLAUDE = 'claude@anthropic.com';
const ROLE = {
  product:'aliirawant@gmail.com', lp:'aisyahastri12@gmail.com', medsos:'renaldi.stwn005@gmail.com',
  marketing:'muhammadiqbalpandega@gmail.com', claude:CLAUDE,
};
const FASE = [
  {k:'sebelum', l:'Sebelum', sub:'Topik, narasumber, TOR & PKS', ic:'🧭'},
  {k:'persiapan', l:'Persiapan', sub:'Design, marketing & link operasional', ic:'🛠️'},
  {k:'ongoing', l:'Ongoing', sub:'Hari kelas berjalan', ic:'🎙️'},
  {k:'setelah', l:'Setelah', sub:'Benefit, feedback & penutupan', ic:'🏁'},
];
const IG_MIN = {car:4, reels:2};   // target minimal konten Instagram per kelas

/* ---------- data bantu ---------- */
const fD = d => d ? `${d.getDate()} ${BLN[d.getMonth()]}` : '—';
const pj = (s, d) => { try { return s ? JSON.parse(s) : d; } catch (_) { return d; } };
const same = (a, b) => { const x = normJudul(a), y = normJudul(b); return x.length > 3 && y.length > 3 && (x === y || x.includes(y) || y.includes(x)); };
const briefOf = c => pj(c.briefData, {}) || {};
const topikOf = c => S.topics.find(t => same(t.judul, c.judul)) || null;
const dbOf = c => (typeof narsumOf === 'function' ? narsumOf(c) : null);
const igPosts = c => (typeof postsOf === 'function' ? postsOf(c.id) : []);
const igStrat = c => (typeof strat === 'function' ? strat(c.id) : null);
const finOf = c => S.fin.filter(f => f.kelasId === c.id || same(f.kelas, c.judul));
const cprOf = c => S.cpr.filter(x => same(x.kelas, c.judul));
const daftarOf = c => S.daftar.filter(d => d.kelasId === c.id || same(d.kelas, c.judul));
const ok = (info, link) => ({ok:true, info, link});
const no = info => ({ok:false, info});
const warn = (info, link) => ({ok:false, warn:true, info, link});   // ada datanya, tapi belum benar-benar live/terverifikasi
const isUrl = v => /^https?:\/\/\S+\.\S+/.test(String(v || '').trim());
const daysAgo = v => { const d = typeof dOf === 'function' ? dOf(v) : null; return d ? dayDiff(today0(), d) : null; };
const lmsOf = c => (typeof lmsSt === 'function' ? lmsSt(c.id) : '');
function aset(k) {
  return c => {
    if (typeof asetVal !== 'function') return null;
    const v = asetVal(c.id, k);
    if (v.state === 'skip') return {na:true, info:'Ditandai "Tidak dipakai" di Operasional'};
    if (v.state !== 'ok') return no('Belum diisi di Operasional');
    if (!isUrl(v.link)) return warn(`Isi di Operasional bukan link yang valid ("${String(v.link).slice(0, 40)}")`);
    if (k === 'feedback') return ok('Link rekap ada', v.link);
    const st = lmsOf(c), src = v.src === 'umum' ? 'link umum' : 'link kelas';
    if (!st) return warn(`Ada ${src}, tapi status LMS belum dicek (hubungkan LMS)`, v.link);
    if (st !== 'Live') return warn(`Ada ${src}, tapi kelas masih ${st} di LMS: belum tampil ke peserta`, v.link);
    return ok(`Tersedia · tampil di LMS (Live) · ${src}`, v.link);
  };
}

/* ---------- template bawaan (urut sesuai product flow) ----------
   Auto: ok = benar-benar tersedia/live · warn = ada tapi belum live/terverifikasi (⚠) · no = belum ada */
const BASE = [
  // SEBELUM — Product
  {k:'topik', f:'sebelum', l:'Topik kelas dipilih', r:'product', due:'reach', a:c => { const t = topikOf(c); return t ? ok(`Riset Topik: ${t.judul}${t.total ? ' · skor ' + t.total : ''}${t.status ? ' · ' + t.status : ''}`) : warn('Ada di Jadwal Kelas, tapi tidak ditemukan di Riset Topik'); }},
  {k:'narsum', f:'sebelum', l:'Narasumber ditentukan', r:'product', due:'reach', a:c => { if (!c.pembicara) return no('Kolom Pembicara di Jadwal Kelas masih kosong'); const n = dbOf(c); return n ? ok(`${n.nama}${n.jabatan ? ' · ' + n.jabatan : ''}`) : warn(`${c.pembicara} · belum ada di Database Narasumber`); }},
  {k:'reach', f:'sebelum', l:'Narasumber setuju (reachout)', r:'product', due:'reach', a:c => { const n = dbOf(c); if (!n) return no(c.pembicara ? 'Belum ada di Database Narasumber' : 'Narasumber belum ada'); return /setuju/i.test(n.reachout || '') ? ok(`${n.nama} · Setuju`) : warn(`${n.nama} · status reachout: ${n.reachout || 'belum dihubungi'}`); }},
  {k:'tanggal', f:'sebelum', l:'Tanggal kelas fix', r:'product', due:'reach', a:c => { const d = startOf(c); if (!d) return no('Tanggal belum diisi'); return c.progress === 'Fix' ? ok(torTanggal(c) + ' · Fix') : warn(`${torTanggal(c)} · status masih ${c.progress || '-'}`); }},
  {k:'tor', f:'sebelum', l:'TOR kelas dibuat', r:'product', due:'reach', a:c => { const u = c.torUrl || (isUrl(c.tor) ? c.tor : ''); if (u) return ok('Dokumen TOR ada di Drive', u); return c.torData ? warn('TOR baru tersimpan di tools, belum ada link dokumen/PDF di kolom Link TOR') : no('Buat di menu Product › TOR'); }},
  {k:'tor_kirim', f:'sebelum', l:'TOR dikirim ke narasumber', r:'product', due:'reach'},
  {k:'pks', f:'sebelum', l:'PKS narasumber dibuat', r:'product', due:'reach', a:c => { const n = dbOf(c); if (!n) return no('Narasumber belum ada di Database Narasumber'); return isUrl(n.pks) ? ok('File PKS ada di Drive', n.pks) : no('Buat di Product › Dokumen Narasumber › PKS'); }},
  {k:'pks_kirim', f:'sebelum', l:'PKS dikirim & ditandatangani narasumber', r:'product', due:'mkt'},
  {k:'finance', f:'sebelum', l:'Hitung finance & BEP kelas', r:'product', due:'reach', a:c => { const f = finOf(c); if (!f.length) return no('Belum ada skenario di Marketing › Finance'); const l = f[f.length - 1]; return l.bep ? ok(`${f.length} skenario · BEP ${l.bep} peserta`) : warn('Skenario ada, tapi BEP belum terhitung'); }},
  // PERSIAPAN — Design, Marketing, Operasional
  {k:'brief', f:'persiapan', l:'Brief halaman kelas / e-course', r:'product', due:'mkt', a:c => { const b = briefOf(c); return b.kelas ? ok('Brief halaman kelas tersimpan' + (b.ecourse ? ' + e-course' : '')) : b.ecourse ? warn('Baru brief e-course, brief halaman kelas belum ada') : no('Isi di menu Design'); }},
  {k:'lp', f:'persiapan', l:'Halaman kelas tayang (link daftar aktif)', r:'lp', due:'mkt', a:c => { const lp = (briefOf(c).kelas || {}).lp || {}; if (!lp.url) return no('Belum dipublish dari Design › Halaman Kelas'); return lp.status === 'publish' ? ok('Tayang (published) di WordPress', lp.url) : warn(`Status WordPress: ${lp.status || 'tidak diketahui'}, belum tayang untuk publik`, lp.url); }},
  {k:'hero', f:'persiapan', l:'Gambar hero / poster halaman kelas', r:'lp', due:'mkt', a:c => { const lp = (briefOf(c).kelas || {}).lp || {}; if (!lp.heroImg) return no('Gambar hero belum dipasang'); return lp.status === 'publish' ? ok('Terpasang di halaman yang tayang', isUrl(lp.heroImg) ? lp.heroImg : '') : warn('Gambar ada, tapi halaman kelas belum tayang'); }},
  {k:'ig_strategi', f:'persiapan', l:'Strategi konten Instagram', r:'medsos', due:'mkt', a:c => typeof strat !== 'function' ? null : igStrat(c) ? ok('Strategi IG tersimpan') : no('Mulai di Design › Instagram')},
  {k:'ig_konten', f:'persiapan', l:`Konten IG minimal ${IG_MIN.car} carousel + ${IG_MIN.reels} reels terjadwal`, r:'medsos', due:'h14', a:c => {
    if (typeof postsOf !== 'function') return null;
    const P = igPosts(c), jd = P.filter(p => p.status === 'Terjadwal'), car = jd.filter(p => p.jenis !== 'Reels').length, rl = jd.filter(p => p.jenis === 'Reels').length, siap = P.filter(p => p.status === 'Siap posting').length;
    const t = `Terjadwal: carousel ${car}/${IG_MIN.car} · reels ${rl}/${IG_MIN.reels}${siap ? ` · ${siap} siap tapi belum dijadwalkan` : ''}`;
    if (car >= IG_MIN.car && rl >= IG_MIN.reels) return ok(t);
    return car + rl + siap ? warn(t) : no('Belum ada konten siap'); }},
  {k:'ig_poster', f:'persiapan', l:'Poster kelas + CTA (IG) terjadwal', r:'medsos', due:'mkt', a:c => { if (typeof postRow !== 'function') return null; const p = postRow(c.id, 'c12'); if (!p) return no('Belum dibuat (katalog c12)'); return p.status === 'Terjadwal' ? ok('Terjadwal' + (p.tanggal ? ' ' + fmtD(p.tanggal) : '')) : warn('Status: ' + p.status + ' · belum dijadwalkan posting'); }},
  {k:'iklan', f:'persiapan', l:'Iklan Meta jalan & CPR dipantau', r:'marketing', due:'mkt', a:c => { const r = cprOf(c).sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)))[0]; if (!r) return no('Belum ada log di Marketing › CPR'); const ag = daysAgo(r.tanggal), t = `Update ${fmtD(r.tanggal)} · CPR ${r.last ? 'Rp' + Math.round(r.last).toLocaleString('id-ID') : '-'}`; return ag != null && ag > 3 ? warn(`${t} · sudah ${ag} hari tidak diupdate`) : ok(t); }},
  {k:'pendaftar', f:'persiapan', l:'Pendaftar masuk & sudah bayar', r:'marketing', due:'prep', a:c => { const d = daftarOf(c), lunas = d.filter(x => /sudah|lunas|paid/i.test(x.status || '')).length; if (!d.length) return no('Belum ada data di Marketing › Pendaftar'); return lunas ? ok(`${d.length} pendaftar · ${lunas} sudah bayar`) : warn(`${d.length} pendaftar · belum ada yang bayar`); }},
  {k:'grup', f:'persiapan', l:'Link Grup WhatsApp kelas', r:'product', due:'mkt', a:aset('grup')},
  {k:'zoom', f:'persiapan', l:'Link Zoom kelas', r:'product', due:'prep', a:aset('zoom')},
  {k:'materi', f:'persiapan', l:'Materi narasumber diterima', r:'product', due:'prepEnd', a:aset('materi')},
  {k:'modul', f:'persiapan', l:'Modul & data latihan', r:'product', due:'prepEnd', a:aset('modul')},
  {k:'pretest', f:'persiapan', l:'Pretest', r:'product', due:'prepEnd', a:aset('pretest')},
  {k:'konf', f:'persiapan', l:'Konfirmasi ulang narasumber (H-7) & technical meeting', r:'product', due:'konf'},
  {k:'bc_pra', f:'persiapan', l:'Broadcast reminder H-1 ke peserta', r:'product', due:'prepEnd'},
  // ONGOING
  {k:'host', f:'ongoing', l:'Host/moderator & rundown siap', r:'product', due:'run'},
  {k:'rekam', f:'ongoing', l:'Zoom direkam', r:'product', due:'run'},
  {k:'presensi', f:'ongoing', l:'Link presensi & feedback dibagikan', r:'product', due:'runEnd', a:aset('presensi')},
  {k:'dokumentasi', f:'ongoing', l:'Dokumentasi kelas', r:'medsos', due:'runEnd', a:aset('dokumentasi')},
  {k:'peserta', f:'ongoing', l:'Jumlah peserta aktual tercatat', r:'product', due:'runEnd', a:c => +c.peserta > 0 ? ok(c.peserta + ' peserta') : no('Isi Jml Peserta Aktual di Jadwal Kelas')},
  // SETELAH
  {k:'youtube', f:'setelah', l:'Rekaman YouTube diunggah', r:'product', due:'after3', a:aset('youtube')},
  {k:'benefit', f:'setelah', l:'Benefit materi, notulensi & e-certificate', r:'product', due:'after3', a:aset('benefit')},
  {k:'qna', f:'setelah', l:'QnA sepekan dibuka', r:'product', due:'after3', a:aset('qna')},
  {k:'posttest', f:'setelah', l:'Posttest', r:'product', due:'after1', a:aset('posttest')},
  {k:'ebook', f:'setelah', l:'E-book', r:'product', due:'after7', a:aset('ebook')},
  {k:'voucher', f:'setelah', l:'Voucher kelas berikutnya', r:'product', due:'after7', a:aset('voucher')},
  {k:'ecourse', f:'setelah', l:'Link e-course', r:'product', due:'after7', a:aset('ecourse')},
  {k:'bc_pasca', f:'setelah', l:'Broadcast benefit pasca kelas terkirim', r:'product', due:'after1'},
  {k:'feedback', f:'setelah', l:'Rekap feedback peserta', r:'product', due:'after3', a:c => isUrl(c.feedbackUrl || c.feedback) ? ok('Link feedback kelas ada', c.feedbackUrl || c.feedback) : c.feedback ? warn('Kolom Feedback Kelas terisi tapi bukan link') : aset('feedback')(c)},
  {k:'review', f:'setelah', l:'Review kelas internal', r:'product', due:'after7', a:c => c.review ? ok(String(c.review).slice(0, 90)) : no('Isi Review Kelas di Jadwal Kelas')},
  {k:'fee', f:'setelah', l:'Fee narasumber dibayar', r:'product', due:'after7'},
  {k:'sert', f:'setelah', l:'Sertifikat narasumber dikirim', r:'product', due:'after7'},
  {k:'laporan', f:'setelah', l:'Laporan finance aktual (laba/rugi)', r:'product', due:'after7'},
];

/* ---------- tim, peran Claude, input & langkah per item ----------
   tim : product | design | marketing | ops  (PIC default = anggota pertama tim itu di Our Team)
   cl  : 'auto'  = Claude bisa mengerjakan end-to-end (tim tinggal cek/klik)
         'bantu' = Claude menyiapkan draft/analisis, keputusan & kirim tetap oleh tim
   in  : input dari tim di Daily Task {label, tipe:teks|link|angka|pilih, opsi, aksi}
         aksi: chk (centang item + catatan) · aset:<jenis> (link Operasional) · narsum:reachout|pks · kelas:peserta|pembicara
   go  : halaman tujuan (hash view) · s: langkah ringkas (ditampilkan dilipat) */
const TIM = [
  {k:'product', l:'Product', ic:'🧭', warna:'#2563EB'}, {k:'design', l:'Design', ic:'🎨', warna:'#7C3AED'},
  {k:'marketing', l:'Marketing', ic:'📣', warna:'#D9930B'}, {k:'ops', l:'Operasional', ic:'⚙️', warna:'#0E9F6E'},
];
const lnk = (label, aksi) => ({label, tipe:'link', aksi});
const META = {
  topik:{tim:'product', cl:'bantu', go:'topik', s:['Riset topik pakai prompt riset (memori/tanpa memori)', 'Tempel hasil, skor otomatis formula Pakarify', 'Pilih topik lolos → masuk Jadwal Kelas']},
  narsum:{tim:'product', cl:'bantu', go:'narasumber', in:{label:'Nama narasumber terpilih', tipe:'teks', aksi:'kelas:pembicara'}, s:['Cari kandidat di Cek Narasumber (prompt)', 'Bandingkan skor & level', 'Pilih 1 utama + 1 cadangan']},
  reach:{tim:'product', cl:'bantu', go:'narasumber', in:{label:'Status reachout narasumber', tipe:'pilih', opsi:['Setuju', 'Menunggu balasan', 'Negosiasi', 'Menolak'], aksi:'narsum:reachout'}, s:['Claude siapkan pesan reachout', 'Kirim lewat WA/LinkedIn', 'Catat balasan di sini']},
  tanggal:{tim:'product', go:'jadwal', in:{label:'Tanggal kelas yang disepakati', tipe:'teks', aksi:'chk'}, s:['Sepakati tanggal dengan narasumber', 'Ubah progress kelas ke Fix di Jadwal Kelas']},
  tor:{tim:'product', cl:'auto', go:'tor', in:lnk('Link dokumen TOR', 'chk'), s:['Claude susun TOR dari data kelas', 'Cek & unduh PDF', 'Simpan link di Jadwal Kelas']},
  tor_kirim:{tim:'product', cl:'bantu', go:'tor', in:{label:'Kapan TOR dikirim / respons narasumber', tipe:'teks', aksi:'chk'}, s:['Claude siapkan pesan pengantar TOR', 'Kirim ke narasumber', 'Catat revisi kalau ada']},
  pks:{tim:'product', cl:'auto', go:'sertnara', s:['Buat PKS otomatis (judul, fee, ketentuan)', 'Unduh PDF bertanda tangan Hcelerate']},
  pks_kirim:{tim:'product', cl:'bantu', go:'sertnara', in:lnk('Link PKS bertanda tangan narasumber', 'narsum:pks'), s:['Kirim PKS ke narasumber', 'Upload PKS yang sudah ditandatangani']},
  finance:{tim:'product', cl:'auto', go:'finance', s:['Isi skenario harga & biaya', 'Cek BEP & minimal peserta per paket']},
  brief:{tim:'product', cl:'auto', go:'brief', s:['Halaman kelas terisi otomatis dari TOR & narasumber', 'Cek teks dan paket harga']},
  lp:{tim:'design', cl:'bantu', go:'brief', in:lnk('Link halaman kelas yang tayang', 'chk'), s:['Lengkapi gambar & cek tampilan', 'Klik Publish di Design › Halaman Kelas', 'Tes tombol daftar']},
  hero:{tim:'design', cl:'bantu', go:'brief', s:['Salin prompt gambar', 'Buat gambar, pasang di halaman kelas']},
  gambar_hasil:{tim:'design', cl:'bantu', go:'brief', s:['Gambar 1–3 hasil kerja peserta dari prompt/kelas', 'Pasang di halaman kelas']},
  ig_strategi:{tim:'design', cl:'auto', go:'brief', s:['Salin prompt strategi ke ChatGPT', 'Tempel hasil → katalog konten terbentuk']},
  ig_konten:{tim:'design', cl:'auto', go:'brief', s:['Salin prompt Claude per konten', 'Tempel hasil → slide ter-render', 'Jadwalkan & upload ke Instagram']},
  ig_poster:{tim:'design', cl:'auto', go:'brief', s:['Render poster CTA (katalog c12)', 'Jadwalkan posting']},
  iklan:{tim:'marketing', cl:'bantu', go:'cpr', in:{label:'CPR terkini (Rp) & catatan iklan', tipe:'teks', aksi:'chk'}, s:['Upload screenshot Meta Ads ke CPR Tools', 'Claude baca status & action plan', 'Eksekusi action plan hari ini']},
  pendaftar:{tim:'marketing', go:'daftar', in:{label:'Jumlah pendaftar lunas hari ini', tipe:'angka', aksi:'chk'}, s:['Cek pendaftar & status bayar', 'Follow up yang belum bayar']},
  voucher_kode:{tim:'marketing', go:'brief', in:{label:'Kode diskon & kuota', tipe:'teks', aksi:'chk'}, s:['Tentukan kode & kuota di halaman kelas', 'Bagikan ke komunitas']},
  bc_komunitas:{tim:'marketing', cl:'auto', go:'core', in:{label:'Sudah dibagikan ke grup mana saja', tipe:'teks', aksi:'chk'}, s:['Claude siapkan teks broadcast + status WA', 'Kirim ke komunitas & status']},
  grup:{tim:'ops', go:'ops', in:lnk('Link grup WhatsApp kelas', 'aset:grup'), s:['Buat grup WA kelas', 'Tempel link di Operasional']},
  zoom_req:{tim:'ops', cl:'bantu', go:'ops', in:{label:'Sudah dikirim ke Tim 364? (tanggal/respons)', tipe:'teks', aksi:'chk'}, s:['Claude siapkan request (agenda, tanggal, jam, kuota)', 'Kirim ke Tim 364']},
  zoom:{tim:'ops', go:'ops', in:lnk('Link Zoom kelas', 'aset:zoom'), s:['Terima link dari Tim 364', 'Tempel di Operasional']},
  materi:{tim:'product', go:'ops', in:lnk('Link materi narasumber', 'aset:materi'), s:['Minta materi ke narasumber (H-3)', 'Upload/tempel link di Operasional']},
  modul:{tim:'product', cl:'auto', go:'ebook', in:lnk('Link modul dasar / data latihan', 'aset:modul'), s:['Claude susun Modul Dasar (prompt rapikan)', 'Pasang screenshot asli', 'Terbitkan ke LMS']},
  pretest:{tim:'ops', cl:'auto', go:'ops', in:lnk('Link form pretest', 'aset:pretest'), s:['Form dibuat otomatis dari Operasional', 'Cek soal & aktifkan']},
  lms_kelas:{tim:'ops', go:'lms', s:['Kelas dibuat di LMS', 'Ubah status ke Live H-3']},
  konf:{tim:'product', cl:'bantu', go:'narasumber', in:{label:'Hasil konfirmasi H-7 & jadwal technical meeting', tipe:'teks', aksi:'chk'}, s:['Claude siapkan pesan konfirmasi H-7', 'Kirim & jadwalkan technical meeting']},
  bc_pra:{tim:'ops', cl:'auto', go:'ops', s:['Salin broadcast H-1 dari Operasional', 'Kirim ke grup peserta']},
  host:{tim:'ops', in:{label:'Host/moderator & link rundown', tipe:'teks', aksi:'chk'}, s:['Tentukan host', 'Siapkan rundown & slide pembuka']},
  rekam:{tim:'ops', s:['Mulai rekam cloud di awal sesi', 'Cek rekaman tersimpan']},
  iklan_stop:{tim:'marketing', go:'cpr', s:['Matikan iklan setelah pendaftaran tutup', 'Catat spend akhir di CPR']},
  presensi:{tim:'ops', cl:'auto', go:'ops', in:lnk('Link form presensi', 'aset:presensi'), s:['Bagikan link presensi saat kelas', 'Ingatkan di akhir sesi']},
  dokumentasi:{tim:'design', go:'ops', in:lnk('Link folder dokumentasi', 'aset:dokumentasi'), s:['Screenshot sesi & peserta', 'Upload ke Drive, ganti nama file']},
  peserta:{tim:'ops', go:'jadwal', in:{label:'Jumlah peserta aktual', tipe:'angka', aksi:'kelas:peserta'}, s:['Hitung peserta hadir', 'Isi di sini']},
  youtube:{tim:'ops', go:'ops', in:lnk('Link rekaman YouTube', 'aset:youtube'), s:['Upload rekaman (unlisted) / playlist Tim 364', 'Tempel link di Operasional']},
  benefit:{tim:'ops', go:'ops', in:lnk('Link benefit / notulensi', 'aset:benefit')},
  qna:{tim:'ops', go:'ops'},
  posttest:{tim:'ops', cl:'auto', go:'ops', in:lnk('Link form posttest', 'aset:posttest'), s:['Form otomatis dari Operasional', 'Bagikan setelah kelas']},
  ebook:{tim:'product', cl:'auto', go:'ebook', in:lnk('Link ebook', 'aset:ebook'), s:['Claude susun ebook di Ebook Studio', 'Cek & terbitkan ke LMS']},
  voucher:{tim:'marketing', go:'ops', in:lnk('Link/kode voucher kelas berikutnya', 'aset:voucher')},
  ecourse:{tim:'design', cl:'auto', go:'ops', s:['Klik "Buat E-course otomatis" di Operasional', 'Cek gambar → Publish']},
  bc_pasca:{tim:'ops', cl:'auto', go:'ops', s:['Salin broadcast benefit pasca kelas', 'Kirim ke grup peserta']},
  sert_peserta:{tim:'ops', go:'lms', s:['Cek peserta yang memenuhi syarat', 'Pastikan sertifikat terbit di LMS']},
  feedback:{tim:'product', go:'ops'},
  report:{tim:'product', cl:'auto', go:'ops', s:['Buka Report Kelas', 'Salin prompt ringkasan → tempel hasil', 'Unduh PDF interaktif']},
  review:{tim:'product', cl:'bantu', go:'jadwal', in:{label:'Review singkat kelas (apa yang dipertahankan/diubah)', tipe:'teks', aksi:'chk'}},
  konten_pasca:{tim:'design', cl:'bantu', go:'brief', s:['Konten testimoni/dokumentasi pasca kelas', 'Jadwalkan posting']},
  fee:{tim:'marketing', in:{label:'Tanggal & nominal fee dibayar', tipe:'teks', aksi:'chk'}},
  budget:{tim:'marketing', cl:'bantu', go:'finance', in:{label:'Budget iklan & target peserta yang disetujui', tipe:'teks', aksi:'chk'}, s:['Claude hitung target peserta dari BEP & CPR kelas sejenis', 'Sepakati budget iklan dengan CEO']},
  angle:{tim:'marketing', cl:'auto', go:'topik', s:['Claude rumuskan 3 angle iklan & target audiens dari riset topik', 'Pilih angle utama untuk konten & iklan']},
  slot:{tim:'ops', go:'jadwal', in:{label:'Slot Zoom/Tim 364 tersedia di tanggal kelas?', tipe:'pilih', opsi:['Tersedia', 'Bentrok, perlu geser', 'Belum dicek'], aksi:'chk'}, s:['Cek kalender Tim 364 & kelas lain di tanggal yang sama', 'Kabari Product kalau bentrok']},
  grup_cek:{tim:'ops', cl:'bantu', go:'lms', in:{label:'Berapa peserta sudah masuk grup / yang belum', tipe:'teks', aksi:'chk'}, s:['Cocokkan daftar peserta LMS dengan anggota grup', 'Claude siapkan pesan japri untuk yang belum masuk']},
  akses_lms:{tim:'ops', cl:'auto', go:'ops', s:['Email akses LMS terkirim otomatis setelah bayar', 'Kirim ulang ke peserta yang belum login (cek Report Kelas)']},
  tanya_narsum:{tim:'ops', cl:'bantu', go:'ops', in:{label:'Pertanyaan peserta sudah diteruskan ke narasumber?', tipe:'teks', aksi:'chk'}, s:['Claude rangkum pertanyaan dari form pretest & grup', 'Kirim ke narasumber sebelum kelas']},
  remind_post:{tim:'ops', cl:'auto', go:'ops', s:['Claude siapkan broadcast H+1: posttest, feedback, presensi', 'Kirim ke grup; ulangi H+3 untuk yang belum']},
  rekaman_potong:{tim:'ops', cl:'bantu', go:'ops', in:lnk('Link rekaman yang sudah dipotong per sesi/topik', 'aset:youtube'), s:['Potong bagian kosong/istirahat', 'Bagi per sesi atau topik', 'Upload unlisted / ke playlist']},
  ecourse_gambar:{tim:'design', cl:'bantu', go:'brief', s:['Buka Design › E-course', 'Salin prompt gambar → pasang 3 gambar hasil kerja', 'Cek foto & profil narasumber']},
  ecourse_publish:{tim:'design', cl:'auto', go:'brief', in:lnk('Link halaman e-course', 'chk'), s:['Klik Publish di Design › E-course', 'Cek paket "E-course" & harga di LMS', 'Tes beli → masuk LMS']},
  ecourse_promo:{tim:'marketing', cl:'auto', go:'brief', s:['Claude siapkan konten promo e-course (carousel/reels)', 'Rekomendasi e-course serupa dipasang', 'Iklan e-course (opsional)']},

  sert:{tim:'product', cl:'auto', go:'sertnara', s:['Buat sertifikat narasumber otomatis', 'Kirim ke narasumber']},
  laporan:{tim:'marketing', cl:'auto', go:'finance', s:['Isi biaya aktual (iklan, fee)', 'Cek laba/rugi vs BEP']},
};
// item tambahan hasil pembahasan (urut per fase)
[
  {k:'gambar_hasil', f:'persiapan', l:'Gambar hasil kerja peserta di halaman kelas', r:'lp', due:'mkt', after:'hero', a:c => { const o = (briefOf(c).kelas || {}).outputs || []; const n = o.filter(x => x && x.img).length; return n >= 3 ? ok(`${n} gambar terpasang`) : n ? warn(`${n}/3 gambar terpasang`) : no('Belum ada gambar hasil kerja'); }},
  {k:'voucher_kode', f:'persiapan', l:'Kode diskon & kuota disiapkan', r:'marketing', due:'mkt', after:'iklan'},
  {k:'bc_komunitas', f:'persiapan', l:'Broadcast komunitas & status WA', r:'marketing', due:'mkt', after:'voucher_kode'},
  {k:'zoom_req', f:'persiapan', l:'Request Zoom & playlist ke Tim 364', r:'product', due:'konf', after:'grup'},
  {k:'lms_kelas', f:'persiapan', l:'Kelas dibuat di LMS & status Live', r:'product', due:'prepEnd', after:'pretest', a:c => { const st = lmsOf(c); if (typeof LMSX === 'undefined' || !LMSX.pass) return null; return st === 'Live' ? ok('Live di LMS') : st ? warn('Status LMS: ' + st) : no('Belum ada di LMS'); }},
  {k:'iklan_stop', f:'ongoing', l:'Iklan dihentikan setelah pendaftaran tutup', r:'marketing', due:'run', after:'peserta'},
  {k:'sert_peserta', f:'setelah', l:'Sertifikat peserta terbit di LMS', r:'product', due:'after3', after:'posttest'},
  {k:'report', f:'setelah', l:'Report kelas + ringkasan masukan', r:'product', due:'after7', after:'feedback', a:c => { const r = S.opsAset.find(x => x.kelas === c.id && x.jenis === 'report'); const o = pj(r && r.catatan, {}); return o && o.ringkasan ? ok('Ringkasan dibuat ' + (o.ringkasan.dibuat || '')) : no('Buka Report Kelas di Operasional'); }},
  {k:'konten_pasca', f:'setelah', l:'Konten testimoni / dokumentasi pasca kelas', r:'medsos', due:'after7', after:'ecourse'},
  {k:'budget', f:'sebelum', l:'Budget iklan & target peserta disepakati', r:'marketing', due:'reach', after:'finance'},
  {k:'angle', f:'sebelum', l:'Angle iklan & target audiens dirumuskan', r:'marketing', due:'reach', after:'budget'},
  {k:'slot', f:'sebelum', l:'Slot jadwal & Zoom dicek (tidak bentrok)', r:'product', due:'reach', after:'tanggal'},
  {k:'akses_lms', f:'persiapan', l:'Akses LMS & kode kelas diterima peserta', r:'product', due:'prepEnd', after:'lms_kelas'},
  {k:'grup_cek', f:'persiapan', l:'Semua peserta sudah masuk grup WA', r:'product', due:'prepEnd', after:'akses_lms'},
  {k:'tanya_narsum', f:'persiapan', l:'Pertanyaan peserta (pretest) diteruskan ke narasumber', r:'product', due:'prepEnd', after:'konf'},
  {k:'remind_post', f:'setelah', l:'Reminder posttest, feedback & presensi (H+1)', r:'product', due:'after1', after:'posttest'},
  {k:'rekaman_potong', f:'setelah', l:'Rekaman dirapikan & dipotong per sesi', r:'product', due:'after3', after:'youtube'},
  {k:'ecourse_gambar', f:'setelah', l:'Gambar & profil di halaman e-course lengkap', r:'medsos', due:'after7', after:'ecourse'},
  {k:'ecourse_publish', f:'setelah', l:'Halaman e-course dipublish & paket E-course aktif di LMS', r:'medsos', due:'after7', after:'ecourse_gambar', a:c => { const e = (briefOf(c).ecourse || {}).lp || {}; return e.status === 'publish' ? ok('E-course tayang', e.url) : e.url ? warn('Status: ' + (e.status || 'draft'), e.url) : no('Belum dipublish dari Design › E-course'); }},
  {k:'ecourse_promo', f:'setelah', l:'Promosi e-course (konten & rekomendasi)', r:'marketing', due:'after7', after:'ecourse_publish'},
].forEach(x => { const i = BASE.findIndex(b => b.k === x.after); BASE.splice(i < 0 ? BASE.length : i + 1, 0, x); });
const timOf = x => (META[x.k] || {}).tim || x.tim || ({product:'product', lp:'design', medsos:'design', marketing:'marketing', claude:'product', ops:'ops'})[x.r] || 'product';
// PIC default: anggota aktif pertama tim itu di Our Team; kalau belum diatur, pakai peran lama
function teamPic(tim, r) {
  const T = (window.TEAM_LIST || []).filter(m => m.aktif !== false && m.tim === tim);
  return T.length ? T[0].key : (ROLE[r] || ROLE.product);
}
const CK_TIM = store.get('pkt-chk-tim', 'all');

/* ---------- state & penyimpanan ---------- */
const CK = {cid:store.get('pkt-chk-cid', ''), fase:'', arsipKelas:false, showArsip:{}, tim:CK_TIM};
const rowOf = cid => S.opsAset.find(r => r.kelas === 'chk:' + cid && r.jenis === 'Checklist Kelas');
const tplRow = () => S.opsAset.find(r => r.kelas === 'chk:*' && r.jenis === 'Checklist Template');
const tplData = () => Object.assign({extra:[], off:[]}, pj((tplRow() || {}).catatan, {}));
const dataOf = cid => Object.assign({items:{}, extra:[], note:'', arsip:false}, pj((rowOf(cid) || {}).catatan, {}));
const timers = {};
async function putRow(row, msg) {
  const i = S.opsAset.findIndex(r => r.id === row.id); if (i < 0) S.opsAset.push(row); else S.opsAset[i] = row;
  try { await api.save('opsAset', row); if (msg) toast(msg); } catch (e) { toast('Gagal menyimpan checklist: ' + e.message, 'err'); }
}
function saveClass(c, d, msg, lazy) {
  const st = stats(c, d);
  const row = Object.assign({}, rowOf(c.id) || {id:'chk-' + c.id, dibuat:new Date().toISOString()}, {kelas:'chk:' + c.id, jenis:'Checklist Kelas', label:c.judul, link:'', status:d.arsip ? 'Arsip' : `${st.done}/${st.total}`, catatan:JSON.stringify(d), paket:'', rekaman:''});
  const i = S.opsAset.findIndex(r => r.id === row.id); if (i < 0) S.opsAset.push(row); else S.opsAset[i] = row;
  if (lazy) { clearTimeout(timers[c.id]); timers[c.id] = setTimeout(() => putRow(row, msg), 700); return; }
  return putRow(row, msg);
}
function saveTpl(t, msg) {
  return putRow(Object.assign({}, tplRow() || {id:'chk-template', dibuat:new Date().toISOString()}, {kelas:'chk:*', jenis:'Checklist Template', label:'Template Checklist Kelas', link:'', status:'', catatan:JSON.stringify(t), paket:'', rekaman:''}), msg);
}

/* ---------- hitung ---------- */
// Tim kerja Senin–Jumat: due setelah kelas dihitung dalam hari kerja; due yang jatuh di Sabtu/Minggu dimajukan ke Jumat
const isLibur = d => d.getDay() === 0 || d.getDay() === 6;
function addWork(d, n) { let x = new Date(d), k = 0; while (k < n) { x = addDays(x, 1); if (!isLibur(x)) k++; } return x; }
const keJumat = d => d && isLibur(d) ? addDays(d, d.getDay() === 6 ? -1 : -2) : d;
function workDiff(a, b) { // hari kerja dari b ke a (positif = a sesudah b)
  if (!a || !b) return 0; const s = a >= b ? 1 : -1; let x = new Date(b), n = 0;
  while ((s > 0 ? x < a : x > a)) { x = addDays(x, s); if (!isLibur(x)) n += s; } return n;
}
function dueDate(c, key) {
  const ph = phases(c); if (!ph) return null;
  if (/^after\d$/.test(key)) return addWork(ph.run[1], {after1:1, after3:3, after7:5}[key]);
  return keJumat({reach:ph.reach[1], mkt:ph.mkt[0], h14:addDays(ph.H, -14), konf:ph.konf, prep:ph.prep[0], prepEnd:ph.prep[1], run:ph.run[0], runEnd:ph.run[1]}[key] || null);
}
function items(c, d = dataOf(c.id)) {
  const t = tplData(), off = new Set(t.off || []);
  const list = [...BASE, ...(t.extra || []).map(x => ({...x, tpl:true})), ...(d.extra || []).map(x => ({...x, own:true}))].filter(x => !off.has(x.k));
  return list.map(x => {
    const s = d.items[x.k] || {}, auto = x.a ? x.a(c) : null, due = dueDate(c, x.due || ({sebelum:'reach', persiapan:'prepEnd', ongoing:'runEnd', setelah:'after7'})[x.f]);
    const na = !!(auto && auto.na), arsip = !!s.arsip || na;
    const done = !arsip && (!!s.m || !!(auto && auto.ok));
    const late = !done && !arsip && due && due < today0();
    const m = META[x.k] || {}, tim = timOf(x);
    return {...m, ...x, tim, cl:x.cl || m.cl || '', in:x.in || m.in || null, go:x.go || m.go || '', langkah:x.s || m.s || [], s, auto, due, na, arsip, done, late, warn:!done && !arsip && !!(auto && auto.warn), pic:s.pic || teamPic(tim, x.r), isAuto:!!x.a && auto !== null};
  });
}
function stats(c, d) { const L = items(c, d).filter(x => !x.arsip); const done = L.filter(x => x.done).length; return {done, total:L.length, pct:L.length ? Math.round(done / L.length * 100) : 0, late:L.filter(x => x.late).length, warn:L.filter(x => x.warn).length}; }
const live = c => /^fix$/i.test(String(c.progress || '').trim());   // hanya kelas berstatus Fix
function chkClasses(withArsip) {
  const T = today0();
  return S.classes.filter(c => live(c) && (withArsip || !dataOf(c.id).arsip)).map(c => {
    const H = startOf(c), ph = H ? phases(c) : null, end = ph ? ph.run[1] : null;
    return {c, H, end, d:H ? dayDiff(H, T) : null, run:!!(H && H <= T && end >= T), past:!!(end && end < T)};
  }).sort((a, b) => { const g = x => !x.H ? 2 : x.past ? 1 : 0, ga = g(a), gb = g(b);
    return ga - gb || (ga === 0 ? a.H - b.H : ga === 1 ? b.H - a.H : 0); });
}
function upcoming() { return chkClasses(false).filter(x => x.H && !x.past); }
function hTxt(x) {
  if (!x.H) return 'Tanggal belum ada';
  if (x.run) return 'Sedang berjalan';
  if (x.past) return `Selesai ${-dayDiff(x.end, today0())} hari lalu`;
  return x.d === 0 ? 'Hari ini' : x.d === 1 ? 'Besok (H-1)' : `H-${x.d} · ${x.d} hari lagi`;
}

/* ---------- reminder kelas terdekat (banner atas CORE) ---------- */
function reminderKelas(x) {
  const c = x.c, L = items(c), st = stats(c), open = L.filter(i => !i.done && !i.arsip);
  const fase = x.run || x.past ? ['ongoing', 'setelah'] : ['sebelum', 'persiapan', ...(x.d <= 1 ? ['ongoing'] : [])];
  const due = open.filter(i => fase.includes(i.f));
  const by = new Map(); due.forEach(i => { if (!by.has(i.pic)) by.set(i.pic, []); by.get(i.pic).push(i); });
  const next = upcoming().filter(y => y.c.id !== c.id).slice(0, 3);
  const nm = typeof pName === 'function' ? pName : e => e;
  return `*⏰ Reminder Kelas Terdekat* · ${fmtL(today0())}\n\n` +
    `📌 *${c.judul}*\n🗓 ${torTanggal(c)} · 19.00 WIB (${hTxt(x)})\n🎤 Narasumber: ${c.pembicara || 'belum ada'}\n✅ Checklist: ${st.done}/${st.total} (${st.pct}%)${st.late ? ` · 🔴 ${st.late} telat` : ''}${st.warn ? ` · ⚠️ ${st.warn} belum live` : ''}\n\n` +
    (by.size ? `*Yang belum beres:*\n` + [...by].map(([e, l]) => `*${nm(e)}*\n${l.map((i, n) => `${n + 1}. ${i.late ? '🔴 ' : i.warn ? '⚠️ ' : ''}${i.l}${i.warn || i.k === 'ig_konten' ? ` (${i.auto.info})` : ''}${i.due ? ` · due ${fD(i.due)}` : ''}`).join('\n')}`).join('\n\n') : '*Semua checklist fase ini sudah beres* 🎉') +
    (next.length ? `\n\n*Kelas berikutnya:* ${next.map(y => `${y.c.judul.replace(/^Masterclass\s*/i, '')} (${y.d === 0 ? 'hari ini' : 'H-' + y.d})`).join(' · ')}` : '') +
    `\n\nYuk dibereskan sesuai PIC-nya ya 🙏 Kalau sudah, kabari di grup biar dicentang di CORE HCE.`;
}
function renderNext() {
  const host = $('#coreNext'); if (!host) return;
  if (CORE.team || !S.classes.length) { host.hidden = true; return; }
  const U = upcoming(); host.hidden = false;
  if (!U.length) { host.innerHTML = `<div class="cn-l"><span class="cn-ic">📅</span><div><small>Kelas terdekat</small><b>Belum ada kelas terjadwal</b><p>Isi tanggal & ubah progress kelas ke Fix di Jadwal Kelas.</p></div></div>`; return; }
  const x = U[0], st = stats(x.c), hot = x.run || x.d <= 7;
  host.innerHTML = `<div class="cn-l"><span class="cn-cd ${hot ? 'hot' : ''}">${x.run ? '<b>LIVE</b>' : `<b>${x.d}</b><i>hari lagi</i>`}</span><div><small>Kelas terdekat · ${esc(hTxt(x))}</small><b>${esc(x.c.judul)}</b><p>${esc(torTanggal(x.c))} · ${esc(x.c.pembicara || 'Narasumber belum ada')} · <span class="cn-pr"><i style="width:${st.pct}%"></i></span> ${st.done}/${st.total} checklist${st.late ? ` · <em>${st.late} telat</em>` : ''}${st.warn ? ` · <em style="color:var(--warn)">⚠ ${st.warn} belum live</em>` : ''}</p></div></div>
    <div class="cn-r">${U.slice(1, 4).map(y => `<button class="cn-chip" data-ck="go:${y.c.id}">${esc(y.c.judul.replace(/^Masterclass\s*/i, '').slice(0, 26))}<b>H-${y.d}</b></button>`).join('')}<button class="btn sec sm" data-ck="go:${x.c.id}">Lihat checklist</button><button class="btn pri sm" data-ck="rem:${x.c.id}">Salin reminder ke grup</button></div>`;
}
function openRemKelas(cid) {
  const x = chkClasses(true).find(y => y.c.id === cid); if (!x) return;
  const txt = reminderKelas(x);
  openModal(`<div class="mh"><div><h3>Reminder kelas · ${esc(x.c.judul)}</h3><p>${esc(hTxt(x))}. Teks bisa diedit dulu sebelum disalin ke grup WhatsApp tim.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><textarea id="ckRemT" style="width:100%;min-height:340px;font-family:var(--f);font-size:13px;border:1.5px solid var(--line2);border-radius:12px;padding:12px">${esc(txt)}</textarea></div>
    <div class="mf"><button class="btn sec" data-mclose>Tutup</button><button class="btn pri" id="ckRemC">Salin ke grup</button></div>`);
  $('#ckRemC').onclick = async () => { try { await navigator.clipboard.writeText($('#ckRemT').value); toast('Reminder disalin, tinggal tempel di grup WA'); } catch (_) { $('#ckRemT').select(); toast('Tekan Ctrl+C untuk menyalin', 'info'); } };
}

/* ---------- tampilan tab Checklist: pilih kelas Fix → satu fase per layar ---------- */
const curFase = x => !x || !x.H ? 'sebelum' : x.past ? 'setelah' : x.run || x.d <= 0 ? 'ongoing' : x.d <= 21 ? 'persiapan' : 'sebelum';
const autoChip = i => {
  if (!i.isAuto) return i.done ? `<span class="ck-st ok">✓ Dicentang manual</span>` : `<span class="ck-st man">Manual</span>`;
  const lv = /^(lp|hero|ig_konten|ig_poster|grup|zoom|materi|modul|pretest|presensi|dokumentasi|youtube|benefit|qna|posttest|ebook|voucher|ecourse)$/.test(i.k);
  if (i.auto.ok) return `<span class="ck-st ok">✓ ${lv ? 'Live' : 'Terverifikasi'}</span>`;
  if (i.warn) return `<span class="ck-st warn">⚠ ${lv ? 'Belum live' : 'Perlu dicek'}</span>${i.s.m ? '<span class="ck-st ok" style="margin-top:4px">✓ Dicentang manual</span>' : ''}`;
  return i.done ? `<span class="ck-st ok">✓ Dicentang manual</span>` : `<span class="ck-st no">✕ Belum ada</span>`;
};
function renderChk() {
  const host = $('#coreChkPane'); if (!host || host.hidden) return;
  const all = chkClasses(CK.arsipKelas);
  if (!all.length) { host.innerHTML = `<div class="card empty" style="margin-top:14px"><h4>Belum ada kelas berstatus Fix</h4><p>Checklist hanya untuk kelas yang progress-nya <b>Fix</b> di Jadwal Kelas.</p></div>`; return; }
  if (!all.some(x => x.c.id === CK.cid)) { CK.cid = (upcoming()[0] || all[0]).c.id; CK.fase = ''; }
  const x = all.find(y => y.c.id === CK.cid), c = x.c, d = dataOf(c.id), L = items(c, d), st = stats(c, d), ph = phases(c), nowF = curFase(x);
  if (!CK.fase) CK.fase = nowF;
  // status LMS menentukan apakah link aset benar-benar tampil ke peserta
  if (typeof LMSX !== 'undefined' && LMSX.pass && !LMSX.info[c.id] && !LMSX.busy[c.id]) lmsLoadKelas(c.id).then(() => renderChk());
  const lms = lmsOf(c), lmsConn = typeof LMSX !== 'undefined' && !!LMSX.pass;
  const win = {sebelum:ph && `s/d ${fD(ph.reach[1])}`, persiapan:ph && `${fD(ph.mkt[0])} – ${fD(ph.prep[1])}`, ongoing:ph && torTanggal(c), setelah:ph && `s/d ${fD(addDays(ph.run[1], 7))}`};
  const timF = CK.tim || 'all', fl = L.filter(i => i.f === CK.fase && (timF === 'all' || i.tim === timF)), act = fl.filter(i => !i.arsip).sort((a, b) => TIM.findIndex(t => t.k === a.tim) - TIM.findIndex(t => t.k === b.tim)), arc = fl.filter(i => i.arsip), fz = FASE.find(f => f.k === CK.fase);
  const opt = (lbl, list) => list.length ? `<optgroup label="${lbl}">${list.map(y => `<option value="${y.c.id}" ${y.c.id === c.id ? 'selected' : ''}>${esc(y.c.judul.replace(/^Masterclass\s*/i, ''))} · ${esc(y.H ? torTanggal(y.c) : 'tanggal belum ada')}${dataOf(y.c.id).arsip ? ' · arsip' : ''}</option>`).join('')}</optgroup>` : '';
  const row = i => `<tr class="${i.done ? 'done' : ''} ${i.late ? 'late' : ''} ${i.warn ? 'warn' : ''}">
      <td><button class="ck-box" data-ck="tog:${i.k}" ${i.auto && i.auto.ok ? 'disabled title="Tercentang otomatis: sudah live/tersedia"' : 'title="Centang manual"'}>${i.done ? '✓' : ''}</button></td>
      <td class="tk"><b>${esc(i.l)}</b>${i.isAuto ? '<span class="ck-tag ok">auto</span>' : ''}${i.cl ? `<span class="ck-tag cl" title="${i.cl === 'auto' ? 'Claude bisa mengerjakan end-to-end, tim tinggal cek' : 'Claude menyiapkan draft/analisis, tim yang memutuskan & mengirim'}">${i.cl === 'auto' ? '🤖 Claude' : '🤖 dibantu Claude'}</span>` : ''}${i.langkah.length ? `<details class="ck-lk"><summary>Langkah</summary><ol>${i.langkah.map(z => `<li>${esc(z)}</li>`).join('')}</ol></details>` : ''}${i.own ? '<span class="ck-tag own">kelas ini</span>' : i.tpl ? '<span class="ck-tag own">template</span>' : ''}${i.s.m && i.s.by ? `<small>Dicentang ${esc(pName(i.s.by))}${i.s.t ? ' · ' + fmtD(i.s.t) : ''}</small>` : ''}</td>
      <td>${autoChip(i)}</td>
      <td class="ck-inf">${i.auto && i.auto.info ? esc(i.auto.info) : '<span class="muted">—</span>'}${i.auto && i.auto.link ? ` <a href="${esc(i.auto.link)}" target="_blank" rel="noopener">buka ↗</a>` : ''}</td>
      <td>${avatar(i.pic)}</td>
      <td><span class="due ${i.late ? 'late' : ''}">${fD(i.due)}${i.late ? '<em>LATE</em>' : ''}</span></td>
      <td class="ck-nt">${i.s.note ? esc(i.s.note) : '<span class="muted">—</span>'}</td>
      <td><div class="acts"><button class="btn ghost xs" data-ck="note:${i.k}">Catatan</button><button class="btn ghost xs" data-ck="arc:${i.k}">Arsip</button></div></td></tr>`;
  host.innerHTML = `
    <div class="card ck-head">
      <div class="ck-pick"><label for="ckSel">Kelas (status Fix)</label><select id="ckSel" class="sel">${opt('Akan datang / berjalan', all.filter(y => y.H && !y.past))}${opt('Sudah lewat', all.filter(y => y.past))}${opt('Tanggal belum ada', all.filter(y => !y.H))}</select></div>
      <div class="ck-sum"><span class="cn-cd ${x.run || (x.d != null && x.d <= 7 && !x.past) ? 'hot' : ''}">${x.run ? '<b>LIVE</b>' : x.past ? '<b>✓</b><i>selesai</i>' : x.d != null ? `<b>${x.d}</b><i>hari lagi</i>` : '<b>?</b>'}</span>
        <div><b>${esc(c.judul)}</b><p>${esc(torTanggal(c))} · 🎤 ${esc(c.pembicara || 'Narasumber belum ada')} · ${esc(hTxt(x))}</p>
          <div class="ck-bar"><i style="width:${st.pct}%"></i></div><p class="muted" style="font-size:12px;margin-top:4px">${st.done}/${st.total} selesai (${st.pct}%)${st.late ? ` · <b style="color:var(--bad)">${st.late} telat</b>` : ''}${st.warn ? ` · <b style="color:var(--warn)">⚠ ${st.warn} perlu dicek / belum live</b>` : ''}</p></div></div>
      <div class="ck-hb"><button class="btn sec sm" data-ck="cnote">Catatan kelas</button><button class="btn sec sm" data-ck="karc">${d.arsip ? 'Buka arsip' : 'Arsipkan'}</button><button class="btn ghost sm" data-ck="tpl">Template</button><button class="btn pri sm" data-ck="rem:${c.id}">Salin reminder ke grup</button></div>
      ${d.note ? `<div class="ck-cn">📝 ${esc(d.note)}</div>` : ''}
      ${!lmsConn ? `<div class="ck-lms">⚠ Status LMS belum dicek, jadi link Operasional belum bisa dipastikan tampil ke peserta. <button class="btn soft xs" data-ck="lms">Hubungkan LMS</button></div>` : lms && lms !== 'Live' ? `<div class="ck-lms">⚠ Kelas ini masih <b>${esc(lms)}</b> di LMS: link Operasional belum tampil ke peserta.</div>` : ''}
    </div>
    <div class="ck-bar2">
      <div class="seg ck-fase">${FASE.map(f => { const fa = L.filter(i => i.f === f.k && !i.arsip), dn = fa.filter(i => i.done).length, w = fa.filter(i => i.warn).length; return `<button data-ck="fase:${f.k}" aria-pressed="${CK.fase === f.k}" class="${nowF === f.k ? 'now' : ''}">${f.ic} ${f.l}<b>${dn}/${fa.length}</b>${w ? `<i class="w">⚠${w}</i>` : ''}${nowF === f.k ? '<span class="nowdot">sekarang</span>' : ''}</button>`; }).join('')}</div>
      <label class="ck-sw"><input type="checkbox" data-ck="arsipkelas" ${CK.arsipKelas ? 'checked' : ''}> Tampilkan kelas diarsipkan</label>
    </div>
    <div class="ck-fh"><div><b>${fz.ic} ${fz.l}</b> · ${fz.sub}${win[CK.fase] ? ` · <span class="muted">${esc(win[CK.fase])}</span>` : ''}</div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><div class="seg ck-timf">${[{k:'all', l:'Semua tim', ic:''}, ...TIM].map(t => `<button data-ck="tim:${t.k}" aria-pressed="${timF === t.k}">${t.ic ? t.ic + ' ' : ''}${t.l}</button>`).join('')}</div><button class="btn soft sm" data-ck="add:${CK.fase}">+ Tambah item</button></div></div>
    <div class="card coretbl"><div class="xscroll"><table class="ct ck-t"><thead><tr><th></th><th>Item</th><th>Status</th><th>Detail / bukti</th><th>PIC</th><th>Due date</th><th>Catatan</th><th>Aksi</th></tr></thead>
      <tbody>${act.map((i, n) => (n === 0 || act[n - 1].tim !== i.tim ? (() => { const t = TIM.find(z => z.k === i.tim) || TIM[0], A = act.filter(z => z.tim === i.tim), dn = A.filter(z => z.done).length, mem = (window.TEAM_LIST || []).filter(m => m.tim === i.tim && m.aktif !== false).map(m => m.nama).join(', '); return `<tr class="ck-timr"><td colspan="8"><span style="color:${t.warna}">${t.ic} Tim ${t.l}</span>${mem ? ` <small>· ${esc(mem)}</small>` : ''}<em>${dn}/${A.length}</em></td></tr>`; })() : '') + row(i)).join('') || '<tr><td colspan="8"><div class="empty"><h4>Tidak ada item</h4></div></td></tr>'}</tbody></table></div></div>
    ${arc.length ? `<details class="ck-arc" ${CK.showArsip[CK.fase] ? 'open' : ''} data-ckf="${CK.fase}"><summary>Diarsipkan di fase ini (${arc.length})</summary>${arc.map(i => `<div class="ck-ar"><span>${esc(i.l)}${i.na ? ' · <small>tidak dipakai di Operasional</small>' : ''}</span>${i.na ? '' : `<button class="btn ghost xs" data-ck="unarc:${i.k}">Pulihkan</button>`}</div>`).join('')}</details>` : ''}`;
}
function curClass() { return S.classes.find(c => c.id === CK.cid); }
function toggle(k) {
  const c = curClass(); if (!c) return; const d = dataOf(c.id), s = d.items[k] || {};
  s.m = !s.m; s.by = typeof coreMe === 'function' ? coreMe() : ROLE.product; s.t = new Date().toISOString(); d.items[k] = s;
  saveClass(c, d, null, true); renderChk(); renderNext();
  if (s.m && window.ACT) { const it = items(c, d).find(i => i.k === k); ACT.log({jenis:'checklist', ket:`${it ? it.l : k} · ${c.judul.replace(/^Masterclass\s*/i, '')}`, kelas:c.id, ref:'chk:' + c.id + ':' + k, tim:it && it.tim, oleh:s.by}); }
}
function archive(k, on) {
  const c = curClass(); if (!c) return; const d = dataOf(c.id), s = d.items[k] || {}; s.arsip = on; d.items[k] = s;
  saveClass(c, d, on ? 'Item diarsipkan untuk kelas ini' : 'Item dipulihkan'); renderChk(); renderNext();
}
function openNote(k) {
  const c = curClass(); if (!c) return; const it = items(c).find(i => i.k === k); if (!it) return;
  openModal(`<div class="mh"><div><h3>${esc(it.l)}</h3><p>${esc(c.judul)}${it.auto && it.auto.info ? ' · ' + esc(it.auto.info) : ''}</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="fld"><label for="ckN">Catatan</label><textarea id="ckN" style="min-height:110px;font-family:var(--f);font-size:13.5px" placeholder="mis. Narsum minta TOR versi PDF, dikirim via email 12 Des">${esc(it.s.note || '')}</textarea></div>
      <div class="fld"><label for="ckP">PIC</label><select id="ckP" style="border:1.5px solid var(--line2);border-radius:12px;padding:10px 12px;font-size:13.5px;background:#fff">${PEOPLE.map(p => `<option value="${p.email}" ${p.email === it.pic ? 'selected' : ''}>${esc(p.nama)} · ${esc(p.peran)}</option>`).join('')}</select></div>
      ${it.auto && it.auto.ok ? '<p class="muted" style="font-size:12.5px">Item ini sudah tercentang otomatis dari data tools.</p>' : `<label style="display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600"><input type="checkbox" id="ckM" ${it.s.m ? 'checked' : ''} style="accent-color:var(--blue)"> Tandai selesai${it.isAuto ? ' (manual, walau data di tools belum lengkap)' : ''}</label>`}</div>
    <div class="mf">${it.own || it.tpl ? `<button class="btn ghost" id="ckDel" style="color:var(--bad);margin-right:auto">Hapus item</button>` : ''}<button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="ckGo">Simpan</button></div>`);
  $('#ckGo').onclick = () => {
    const d = dataOf(c.id), s = d.items[k] || {}; s.note = $('#ckN').value.trim(); s.pic = $('#ckP').value === (ROLE[it.r] || ROLE.product) ? '' : $('#ckP').value;
    const m = $('#ckM'); if (m && m.checked !== !!s.m) { s.m = m.checked; s.by = typeof coreMe === 'function' ? coreMe() : ROLE.product; s.t = new Date().toISOString(); }
    d.items[k] = s; closeModal(); saveClass(c, d, 'Checklist disimpan'); renderChk(); renderNext();
  };
  const del = $('#ckDel'); if (del) del.onclick = () => {
    if (!confirm(`Hapus item "${it.l}"${it.tpl ? ' dari template (semua kelas)' : ''}?`)) return;
    closeModal();
    if (it.tpl) { const t = tplData(); t.extra = t.extra.filter(e => e.k !== k); saveTpl(t, 'Item template dihapus'); }
    else { const d = dataOf(c.id); d.extra = d.extra.filter(e => e.k !== k); delete d.items[k]; saveClass(c, d, 'Item dihapus'); }
    renderChk(); renderNext();
  };
}
function openAdd(f) {
  const c = curClass(); if (!c) return; const fz = FASE.find(x => x.k === f);
  openModal(`<div class="mh"><div><h3>Tambah item · ${esc(fz.l)}</h3><p>Item manual dengan centang + catatan.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="fld"><label for="ckL">Nama item</label><input id="ckL" placeholder="mis. Kirim souvenir ke narasumber"></div>
      <div class="fld"><label for="ckR">PIC</label><select id="ckR" style="border:1.5px solid var(--line2);border-radius:12px;padding:10px 12px;font-size:13.5px;background:#fff">${PEOPLE.map(p => `<option value="${p.email}">${esc(p.nama)} · ${esc(p.peran)}</option>`).join('')}</select></div>
      <div class="fld"><span class="l">Berlaku untuk</span><div class="seg" id="ckScope"><button type="button" aria-pressed="true" data-v="kelas">Kelas ini saja</button><button type="button" aria-pressed="false" data-v="tpl">Semua kelas (template)</button></div></div></div>
    <div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="ckAddGo">Tambah</button></div>`);
  $('#ckScope').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#ckScope button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  setTimeout(() => $('#ckL') && $('#ckL').focus(), 60);
  $('#ckAddGo').onclick = () => {
    const l = $('#ckL').value.trim(); if (!l) return toast('Isi nama item dulu', 'err');
    const pic = $('#ckR').value, r = Object.keys(ROLE).find(k => ROLE[k] === pic) || 'product';
    const it = {k:'x' + Date.now().toString(36), f, l, r, due:({sebelum:'reach', persiapan:'prepEnd', ongoing:'runEnd', setelah:'after7'})[f]};
    const tpl = $('#ckScope [aria-pressed="true"]').dataset.v === 'tpl'; closeModal();
    if (tpl) { const t = tplData(); t.extra.push(it); saveTpl(t, 'Item ditambahkan ke template semua kelas'); }
    else { const d = dataOf(c.id); d.extra.push(it); saveClass(c, d, 'Item ditambahkan'); }
    renderChk(); renderNext();
  };
}
function openTpl() {
  const t = tplData(), off = new Set(t.off), all = [...BASE, ...t.extra.map(x => ({...x, tpl:true}))];
  openModal(`<div class="mh"><div><h3>Template checklist (semua kelas)</h3><p>Matikan item yang tidak dipakai lagi di semua kelas. Item <b>auto</b> tercentang sendiri dari data tools.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb" id="ckTpl" style="max-height:60vh;overflow:auto">${FASE.map(f => `<h5 style="margin:12px 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--ink3)">${f.ic} ${f.l}</h5>${all.filter(i => i.f === f.k).map(i => `<label style="display:flex;gap:8px;align-items:center;font-size:13px;padding:5px 0"><input type="checkbox" value="${i.k}" ${off.has(i.k) ? '' : 'checked'} style="accent-color:var(--blue)"> ${esc(i.l)} ${i.a ? '<span class="ck-tag ok">auto</span>' : ''}${i.tpl ? '<span class="ck-tag own">tambahan</span>' : ''} <span class="muted" style="font-size:11.5px">· ${esc(pName(ROLE[i.r] || ROLE.product))}</span></label>`).join('')}`).join('')}</div>
    <div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="ckTplGo">Simpan template</button></div>`);
  $('#ckTplGo').onclick = () => { t.off = $$('#ckTpl input:not(:checked)').map(i => i.value); closeModal(); saveTpl(t, 'Template disimpan'); renderChk(); renderNext(); };
}
function openClassNote() {
  const c = curClass(); if (!c) return; const d = dataOf(c.id);
  openModal(`<div class="mh"><div><h3>Catatan kelas</h3><p>${esc(c.judul)}</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><textarea id="ckCN" style="width:100%;min-height:160px;font-family:var(--f);font-size:13.5px;border:1.5px solid var(--line2);border-radius:12px;padding:12px" placeholder="Catatan umum kelas: kendala, keputusan, hal yang perlu diingat untuk batch berikutnya">${esc(d.note || '')}</textarea></div>
    <div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="ckCNGo">Simpan</button></div>`);
  $('#ckCNGo').onclick = () => { d.note = $('#ckCN').value.trim(); closeModal(); saveClass(c, d, 'Catatan kelas disimpan'); renderChk(); };
}

/* ---------- notifikasi peminat Pelatihan Offline (form Posttest & Feedback + Feedback Narasumber) ---------- */
const OFF = {list:null, at:0, busy:false, err:'', seen:new Set(store.get('pkt-offline-seen', []))};
async function offFetch(force) {
  if (typeof LMSX === 'undefined' || !LMSX.pass || OFF.busy) return;
  if (!force && OFF.list && Date.now() - OFF.at < 5 * 60e3) return;
  OFF.busy = true;
  try { const j = await lmsCall('adm_offline', {segar:force ? 1 : 0}); OFF.list = j.list || []; OFF.err = ''; }
  catch (e) { OFF.err = e.message; }
  finally { OFF.at = Date.now(); OFF.busy = false; renderOff(); }
}
function renderOff() {
  const host = $('#coreOff'); if (!host) return;
  if (CORE.team) { host.hidden = true; return; }
  host.hidden = false;
  if (typeof LMSX === 'undefined' || !LMSX.pass) { host.className = 'coreoff mute'; host.innerHTML = `<span>🔔 Notifikasi peminat <b>Pelatihan Offline</b> (dari form Posttest &amp; Feedback dan Feedback Narasumber) butuh koneksi LMS.</span><button class="btn soft xs" data-ck="offlms">Hubungkan LMS</button>`; return; }
  if (!OFF.list) { host.className = 'coreoff mute'; host.innerHTML = `<span>🔔 ${OFF.err ? 'Gagal cek peminat Pelatihan Offline: ' + esc(OFF.err) : 'Mengecek peminat Pelatihan Offline…'}</span>`; offFetch(); return; }
  const baru = OFF.list.filter(x => !OFF.seen.has(x.id));
  if (!OFF.list.length) { host.className = 'coreoff mute'; host.innerHTML = `<span>🔔 Belum ada peminat Pelatihan Offline dari form kelas.</span><button class="btn ghost xs" data-ck="offre">Cek ulang</button>`; return; }
  host.className = 'coreoff' + (baru.length ? ' hot' : '');
  host.innerHTML = `<span>${baru.length ? `🔔 <b>${baru.length} peminat Pelatihan Offline baru</b>` : `🔔 ${OFF.list.length} peminat Pelatihan Offline`} · ${esc([...new Set((baru.length ? baru : OFF.list).slice(0, 3).map(x => `${x.nama || x.email || 'Tanpa nama'}${x.instansi ? ' (' + x.instansi + ')' : ''}`))].join(', '))}${(baru.length || OFF.list.length) > 3 ? ' …' : ''}</span><span style="display:flex;gap:6px"><button class="btn ghost xs" data-ck="offre">Cek ulang</button><button class="btn ${baru.length ? 'pri' : 'sec'} xs" data-ck="offlihat">Lihat</button></span>`;
}
function offModal() {
  const L = OFF.list || [];
  const waLink = v => { let n = String(v || '').replace(/[^\d]/g, ''); if (n.startsWith('0')) n = '62' + n.slice(1); return n.length >= 10 ? `<a href="https://wa.me/${n}" target="_blank" rel="noopener">${esc(v)}</a>` : esc(v || '—'); };
  openModal(`<div class="mh"><div><h3>Peminat Pelatihan Offline</h3><p>Jawaban "Ya" di form Posttest &amp; Feedback (peserta) dan "Ya/Mungkin" di Feedback Narasumber. Follow up lewat WhatsApp/email.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="xscroll"><table class="ct" style="min-width:900px"><thead><tr><th>Waktu</th><th>Dari</th><th>Kelas</th><th>Nama</th><th>Instansi / jabatan</th><th>WhatsApp</th><th>Email</th><th>Peserta</th></tr></thead><tbody>${L.map(x => `<tr class="${OFF.seen.has(x.id) ? '' : 'late'}"><td>${esc(String(x.waktu || '').slice(0, 16))}${OFF.seen.has(x.id) ? '' : ' <span class="ck-tag ok">baru</span>'}</td><td><span class="src ${x.sumber === 'Narasumber' ? 'mom' : 'task'}">${esc(x.sumber)}</span></td><td>${esc(String(x.kelas || '').replace(/^Masterclass\s*/i, ''))}</td><td><b>${esc(x.nama || '—')}</b><small class="muted" style="display:block">${esc(x.jawab || '')}</small></td><td>${esc([x.instansi, x.jabatan].filter(Boolean).join(' · ') || '—')}</td><td>${waLink(x.wa)}</td><td>${esc(x.email || '—')}</td><td>${esc(x.peserta || '—')}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="mf"><button class="btn sec" id="offCopy">Salin daftar</button><button class="btn pri" data-mclose>Tutup</button></div>`);
  $('#mbox').classList.add('wide');
  $('#offCopy').onclick = async () => { const t = L.map(x => [x.waktu, x.sumber, x.kelas, x.nama, x.instansi, x.jabatan, x.wa, x.email, x.peserta].map(v => v || '-').join(' | ')).join('\n'); try { await navigator.clipboard.writeText(t); toast('Daftar disalin'); } catch (_) { toast('Gagal menyalin', 'err'); } };
  L.forEach(x => OFF.seen.add(x.id)); store.set('pkt-offline-seen', [...OFF.seen].slice(-500)); renderOff();
}

/* ---------- tab & event ---------- */
CORE.tab = store.get('pkt-core-tab', 'daily');
function setTab(t) {
  CORE.tab = CORE.team && t === 'chk' ? 'daily' : t; store.set('pkt-core-tab', CORE.tab);
  $$('#coreTabs button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.ctab === CORE.tab); if (b.dataset.ctab === 'chk') b.hidden = CORE.team; });
  $('#coreTaskPane').hidden = CORE.tab !== 'task'; $('#coreChkPane').hidden = CORE.tab !== 'chk'; [['daily', '#coreDailyPane'], ['kal', '#coreKalPane'], ['ps', '#corePsPane']].forEach(([k, id]) => { const el = $(id); if (el) el.hidden = CORE.tab !== k; });
  $('#coreTabs').hidden = false;
  if (CORE.tab === 'chk') renderChk();
  if (CORE.tab === 'daily' && window.renderDailyTask) window.renderDailyTask();
  if (CORE.tab === 'kal' && window.renderKalTab) window.renderKalTab();
  if (CORE.tab === 'ps' && window.renderPs) window.renderPs();
}
window.CHKAPI = {BASE, META, TIM, FASE, items, stats, dataOf, saveClass, chkClasses, upcoming, curFase, hTxt, timOf, teamPic, dueDate, workDiff, addWork, isLibur};
window.renderCoreChk = () => { if ($('#v-core').hidden) return; setTab(CORE.tab); renderNext(); renderOff(); if (window.renderKon) window.renderKon(); const n = $('#ctabN'); if (n) { const U = upcoming(); n.textContent = U.length; } const dn = $('#ctabD'); if (dn && window.dailyCount) dn.textContent = window.dailyCount(); const tl = $('#ctabL'); if (tl && window.dailyLate) { const L = window.dailyLate(); tl.textContent = L; tl.hidden = !L; } const pn = $('#ctabP'); if (pn && window.psCount) pn.textContent = window.psCount();  if (window.coreTabBadge) window.coreTabBadge(); };
document.addEventListener('click', e => {
  const tb = e.target.closest('#coreTabs [data-ctab]'); if (tb) return setTab(tb.dataset.ctab);
  const t = e.target.closest('[data-ck]'); if (!t || t.tagName === 'INPUT') return;
  const [a, v] = t.dataset.ck.split(/:(.*)/s);
  if (a === 'go') { CK.cid = v; CK.fase = ''; store.set('pkt-chk-cid', v); return setTab('chk'); }
  if (a === 'fase') { CK.fase = v; return renderChk(); }
  if (a === 'tim') { CK.tim = v; store.set('pkt-chk-tim', v); return renderChk(); }
  if (a === 'offlms') return typeof lmsConnect === 'function' && lmsConnect(() => { OFF.list = null; renderOff(); renderChk(); });
  if (a === 'offre') { OFF.list = OFF.list || null; return offFetch(true); }
  if (a === 'offlihat') return offModal();
  if (a === 'lms') return typeof lmsConnect === 'function' && lmsConnect(() => renderChk());
  if (a === 'rem') return openRemKelas(v);
  if (a === 'tog') return toggle(v);
  if (a === 'note') return openNote(v);
  if (a === 'arc') return archive(v, true);
  if (a === 'unarc') return archive(v, false);
  if (a === 'add') return openAdd(v);
  if (a === 'tpl') return openTpl();
  if (a === 'cnote') return openClassNote();
  if (a === 'karc') { const c = curClass(); if (!c) return; const d = dataOf(c.id); d.arsip = !d.arsip; if (d.arsip && !confirm(`Arsipkan checklist "${c.judul}"? Kelas ini disembunyikan dari daftar & reminder (bisa dibuka lagi).`)) return; saveClass(c, d, d.arsip ? 'Checklist kelas diarsipkan' : 'Checklist kelas dibuka lagi'); renderChk(); renderNext(); }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-ck="arsipkelas"]')) { CK.arsipKelas = e.target.checked; renderChk(); }
  if (e.target.id === 'ckSel') { CK.cid = e.target.value; CK.fase = ''; store.set('pkt-chk-cid', CK.cid); renderChk(); }
});
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details[data-ckf]')) CK.showArsip[d.dataset.ckf] = d.open; }, true);

/* ---------- gaya ---------- */
const css = document.createElement('style');
css.textContent = `
.corenext{margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;background:#fff;border:1.5px solid var(--blue-m);border-radius:20px;padding:12px 16px;box-shadow:var(--shadow-s)}
.cn-l{display:flex;align-items:center;gap:14px;min-width:0}.cn-l small{display:block;font-size:11px;font-weight:700;color:var(--blue-d);text-transform:uppercase;letter-spacing:.05em}
.cn-l b{display:block;font-size:15px;font-weight:800;color:var(--ink);line-height:1.3}.cn-l p{font-size:12px;color:var(--ink2);margin-top:2px}.cn-l p em{color:var(--bad);font-style:normal;font-weight:700}
.cn-ic{font-size:26px}
.cn-cd{min-width:62px;height:58px;border-radius:16px;background:var(--blue-l);color:var(--blue-d);display:grid;place-items:center;align-content:center;line-height:1}
.cn-cd b{font-size:24px;font-weight:800;color:inherit;display:block}.cn-cd i{font-style:normal;font-size:10px;font-weight:700;margin-top:3px}
.cn-cd.hot{background:#FFF1E6;color:#C2410C}
.cn-pr{display:inline-block;width:70px;height:6px;border-radius:9px;background:var(--line);vertical-align:middle;overflow:hidden}.cn-pr i{display:block;height:100%;background:var(--ok);border-radius:9px}
.cn-r{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.cn-chip{border:1px solid var(--line2);background:var(--bg2);border-radius:999px;padding:6px 10px;font-size:12px;font-weight:600;color:var(--ink2);display:inline-flex;gap:6px;align-items:center}
.cn-chip b{color:var(--blue-d);font-weight:800}
.coreoff{margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-radius:16px;padding:9px 14px;font-size:12.5px;background:var(--ok-l);color:var(--ok);border:1px solid #BFE7CD}
.coreoff.mute{background:var(--bg2);color:var(--ink3);border-color:var(--line)}
.coreoff.hot{background:#FFF4E5;color:#9A4A00;border-color:#F6C77E;animation:offBlink 1.6s ease-in-out infinite}
@keyframes offBlink{0%,100%{box-shadow:0 0 0 0 rgba(217,147,11,0)}50%{box-shadow:0 0 0 4px rgba(217,147,11,.35)}}
.ck-tag.cl{background:#FFF1EB;color:#B4532A;border:1px solid #F7C9B3}
.ck-lk{margin-top:4px;font-size:12px}.ck-lk summary{cursor:pointer;color:var(--ink3);font-weight:600;list-style:none}.ck-lk summary:before{content:'▸ '}.ck-lk[open] summary:before{content:'▾ '}.ck-lk ol{margin:4px 0 0 18px;padding:0;color:var(--ink2);display:grid;gap:2px}
tr.ck-timr td{background:var(--bg2);font-size:12.5px;font-weight:800;padding:8px 14px!important;border-top:1px solid var(--line)}tr.ck-timr small{font-weight:600;color:var(--ink3)}tr.ck-timr em{float:right;font-style:normal;color:var(--ink3);font-weight:700}
.ck-timf button{font-size:12px}
.coretabs{margin-top:14px}.coretabs button b{display:inline-grid;place-items:center;min-width:20px;height:18px;padding:0 5px;margin-left:5px;border-radius:999px;background:var(--line);font-size:11px;color:var(--ink2)}
.coretabs button[aria-pressed="true"] b{background:var(--blue);color:#fff}
.ck-head{margin-top:14px;padding:16px 18px;display:flex;flex-wrap:wrap;gap:14px 16px;align-items:flex-end}
.ck-pick{flex:0 1 420px;min-width:240px}
.ck-pick label{display:block;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--blue-d);margin-bottom:6px}
.ck-pick select{width:100%;border:1.5px solid var(--line2);border-radius:12px;padding:10px 12px;font-size:13.5px;font-weight:600;background:#fff;color:var(--ink)}
.ck-sum{order:3;flex-basis:100%;display:flex;gap:14px;align-items:center;min-width:0;padding-top:12px;border-top:1px solid var(--line)}.ck-sum>div>b{font-size:16px;font-weight:800;line-height:1.3;display:block}.ck-sum p{font-size:12.5px;color:var(--ink2);margin-top:2px}
.ck-bar{height:8px;border-radius:9px;background:var(--line);margin-top:8px;overflow:hidden;max-width:520px}.ck-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--ok),#34C17B);border-radius:9px}
.ck-hb{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.ck-cn,.ck-lms{order:4;flex-basis:100%;border-radius:12px;padding:10px 12px;font-size:12.5px}
.ck-cn{background:var(--gold-l);color:#7A4E00;white-space:pre-wrap}
.ck-lms{background:var(--warn-l);color:var(--warn);display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-weight:600}
.ck-bar2{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:14px 0 10px}
.ck-fase{display:flex;flex:1;min-width:320px}.ck-fase button{flex:1;position:relative;padding:10px 12px;font-size:13px}
.ck-fase button b{display:inline-grid;place-items:center;min-width:20px;height:18px;padding:0 6px;margin-left:6px;border-radius:999px;background:var(--line);font-size:11px;color:var(--ink2)}
.ck-fase button[aria-pressed="true"] b{background:var(--blue);color:#fff}
.ck-fase button i.w{font-style:normal;font-size:11px;font-weight:800;color:var(--warn);margin-left:5px}
.ck-fase button.now{animation:ckBlink 1.6s ease-in-out infinite}
.ck-fase .nowdot{position:absolute;top:-8px;right:10px;font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;background:var(--blue);color:#fff;border-radius:999px;padding:2px 7px}
@keyframes ckBlink{0%,100%{box-shadow:0 0 0 0 rgba(37,99,235,.0);background-color:rgba(37,99,235,.05)}50%{box-shadow:0 0 0 4px rgba(37,99,235,.28);background-color:rgba(37,99,235,.16)}}
@media (prefers-reduced-motion:reduce){.ck-fase button.now{animation:none;box-shadow:0 0 0 2px var(--blue)}}
.ck-sw{font-size:12.5px;color:var(--ink2);display:flex;gap:6px;align-items:center}
.ck-fh{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 2px 10px;font-size:13px;color:var(--ink2)}.ck-fh b{color:var(--ink)}
.ck-t{min-width:1100px}.ck-t td:first-child{width:40px}
.ck-t tr.done td{background:#FAFDFB}.ck-t tr.done .tk b{color:var(--ink3);text-decoration:line-through;text-decoration-color:rgba(0,0,0,.25)}
.ck-t tr.warn td{background:#FFFBF2}
.ck-t .tk small{display:block}
.ck-t .acts{display:flex;flex-direction:row;gap:4px;align-items:center}
.ck-box{width:22px;height:22px;border-radius:7px;border:1.8px solid var(--line2);background:#fff;color:#fff;font-weight:800;font-size:13px;display:grid;place-items:center;cursor:pointer}
.ck-box:hover{border-color:var(--blue)}.ck-box:disabled{cursor:default}
tr.done .ck-box{background:var(--ok);border-color:var(--ok)}
.ck-tag{display:inline-block;font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;border-radius:6px;padding:1px 5px;margin-left:6px;background:var(--bg3);color:var(--ink3);vertical-align:1px}
.ck-tag.ok{background:var(--ok-l);color:var(--ok)}.ck-tag.own{background:#EFE7FF;color:#5B2DB8}
.ck-st{display:inline-block;white-space:nowrap;font-size:11.5px;font-weight:700;border-radius:999px;padding:4px 10px}
.ck-st.ok{background:var(--ok-l);color:var(--ok)}.ck-st.warn{background:var(--warn-l);color:var(--warn)}.ck-st.no{background:var(--bad-l);color:var(--bad)}.ck-st.man{background:var(--bg3);color:var(--ink3)}
.ck-inf{max-width:340px;font-size:12px;color:var(--ink2)}.ck-inf a{color:var(--blue-d);font-weight:700;white-space:nowrap}
.ck-nt{max-width:220px;font-size:12px;color:#7A4E00;white-space:pre-wrap}
.ck-arc{margin-top:10px;font-size:12.5px;color:var(--ink3);background:#fff;border:1px solid var(--line);border-radius:14px;padding:6px 12px}.ck-arc summary{cursor:pointer;font-weight:700;padding:4px}
.ck-ar{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 4px;border-top:1px solid var(--line)}
`;
document.head.appendChild(css);
if (!$('#v-core').hidden) window.renderCoreChk();
})();
