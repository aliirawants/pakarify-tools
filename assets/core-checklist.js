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
function aset(k) {
  return c => {
    if (typeof asetVal !== 'function') return null;
    const v = asetVal(c.id, k);
    if (v.state === 'ok') return ok(v.src === 'umum' ? 'Pakai link umum' : 'Link ada di Operasional', v.link);
    if (v.state === 'skip') return {na:true, info:'Ditandai "Tidak dipakai" di Operasional'};
    return no('Belum diisi di Operasional');
  };
}

/* ---------- template bawaan (urut sesuai product flow) ----------
   due: kapan harus beres, relatif ke fase Jadwal (gate H-28/H-21/H-7) */
const BASE = [
  // SEBELUM — Product
  {k:'topik', f:'sebelum', l:'Topik kelas dipilih', r:'product', due:'reach', a:c => { const t = topikOf(c); return ok(t ? `Riset Topik: ${t.judul}${t.total ? ' · skor ' + t.total : ''}` : 'Sudah masuk Jadwal Kelas'); }},
  {k:'narsum', f:'sebelum', l:'Narasumber ditentukan', r:'product', due:'reach', a:c => c.pembicara ? ok('Narasumber: ' + c.pembicara) : no('Kolom Pembicara di Jadwal Kelas masih kosong')},
  {k:'reach', f:'sebelum', l:'Narasumber setuju (reachout)', r:'product', due:'reach', a:c => { const n = dbOf(c); if (!n) return no(c.pembicara ? 'Belum ada di Database Narasumber' : 'Narasumber belum ada'); return /setuju/i.test(n.reachout || '') ? ok(`${n.nama} · ${n.reachout}`) : no(`${n.nama} · ${n.reachout || 'belum dihubungi'}`); }},
  {k:'tanggal', f:'sebelum', l:'Tanggal kelas fix', r:'product', due:'reach', a:c => { const d = startOf(c); if (!d) return no('Tanggal belum diisi'); return c.progress === 'Fix' ? ok(torTanggal(c)) : no(`${torTanggal(c)} · status masih ${c.progress || '-'}`); }},
  {k:'tor', f:'sebelum', l:'TOR kelas dibuat', r:'product', due:'reach', a:c => (c.torData || c.tor || c.torUrl) ? ok(c.torData ? 'TOR tersimpan di tools' : 'Link TOR ada', c.torUrl || (/^https?:/.test(c.tor || '') ? c.tor : '')) : no('Buat di menu Product › TOR')},
  {k:'tor_kirim', f:'sebelum', l:'TOR dikirim ke narasumber', r:'product', due:'reach'},
  {k:'pks', f:'sebelum', l:'PKS narasumber dibuat', r:'product', due:'reach', a:c => { const n = dbOf(c); return n && n.pks ? ok('PKS tersimpan di Drive', n.pks) : no('Buat di Product › Dokumen Narasumber › PKS'); }},
  {k:'pks_kirim', f:'sebelum', l:'PKS dikirim & ditandatangani narasumber', r:'product', due:'mkt'},
  {k:'finance', f:'sebelum', l:'Hitung finance & BEP kelas', r:'product', due:'reach', a:c => { const f = finOf(c); return f.length ? ok(`${f.length} skenario · BEP ${f[f.length - 1].bep || '-'} peserta`) : no('Belum ada skenario di Marketing › Finance'); }},
  // PERSIAPAN — Design, Marketing, Operasional
  {k:'brief', f:'persiapan', l:'Brief halaman kelas / e-course', r:'product', due:'mkt', a:c => { const b = briefOf(c); return b.kelas || b.ecourse ? ok([b.kelas && 'Halaman kelas', b.ecourse && 'E-course'].filter(Boolean).join(' + ') + ' ✓') : no('Isi di menu Design'); }},
  {k:'lp', f:'persiapan', l:'Halaman kelas tayang (link daftar aktif)', r:'lp', due:'mkt', a:c => { const lp = (briefOf(c).kelas || {}).lp || {}; return lp.url ? (lp.status === 'draft' ? no('Masih draft di WordPress') : ok('Tayang', lp.url)) : no('Belum dipublish dari Design › Halaman Kelas'); }},
  {k:'hero', f:'persiapan', l:'Gambar hero / poster halaman kelas', r:'lp', due:'mkt', a:c => { const lp = (briefOf(c).kelas || {}).lp || {}; return lp.heroImg ? ok('Gambar hero ada', /^https?:/.test(lp.heroImg) ? lp.heroImg : '') : no('Gambar hero belum dipasang'); }},
  {k:'ig_strategi', f:'persiapan', l:'Strategi konten Instagram', r:'medsos', due:'mkt', a:c => typeof strat !== 'function' ? null : igStrat(c) ? ok('Strategi IG tersimpan') : no('Mulai di Design › Instagram')},
  {k:'ig_konten', f:'persiapan', l:`Konten IG minimal ${IG_MIN.car} carousel + ${IG_MIN.reels} reels siap`, r:'medsos', due:'h14', a:c => {
    if (typeof postsOf !== 'function') return null;
    const siap = igPosts(c).filter(p => /siap posting|terjadwal/i.test(p.status || '')), car = siap.filter(p => p.jenis !== 'Reels').length, rl = siap.filter(p => p.jenis === 'Reels').length;
    const t = `Carousel ${car}/${IG_MIN.car} · Reels ${rl}/${IG_MIN.reels} · ${siap.filter(p => p.status === 'Terjadwal').length} terjadwal`;
    return car >= IG_MIN.car && rl >= IG_MIN.reels ? ok(t) : no(t); }},
  {k:'ig_poster', f:'persiapan', l:'Poster kelas + CTA (IG) siap', r:'medsos', due:'mkt', a:c => { if (typeof postRow !== 'function') return null; const p = postRow(c.id, 'c12'); return p && /siap posting|terjadwal/i.test(p.status || '') ? ok(p.status) : no(p ? 'Status: ' + p.status : 'Belum dibuat (katalog c12)'); }},
  {k:'iklan', f:'persiapan', l:'Iklan Meta jalan & CPR dipantau', r:'marketing', due:'mkt', a:c => { const r = cprOf(c).sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)))[0]; return r ? ok(`Update ${fmtD(r.tanggal)} · CPR ${r.last ? 'Rp' + Math.round(r.last).toLocaleString('id-ID') : '-'}`) : no('Belum ada log di Marketing › CPR'); }},
  {k:'pendaftar', f:'persiapan', l:'Pendaftar masuk & tercatat', r:'marketing', due:'prep', a:c => { const d = daftarOf(c), lunas = d.filter(x => /sudah|lunas|paid/i.test(x.status || '')).length; return d.length ? ok(`${d.length} pendaftar · ${lunas} sudah bayar`) : no('Belum ada data di Marketing › Pendaftar'); }},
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
  {k:'posttest', f:'setelah', l:'Posttest', r:'product', due:'after3', a:aset('posttest')},
  {k:'ebook', f:'setelah', l:'E-book', r:'product', due:'after7', a:aset('ebook')},
  {k:'voucher', f:'setelah', l:'Voucher kelas berikutnya', r:'product', due:'after7', a:aset('voucher')},
  {k:'ecourse', f:'setelah', l:'Link e-course', r:'product', due:'after7', a:aset('ecourse')},
  {k:'bc_pasca', f:'setelah', l:'Broadcast benefit pasca kelas terkirim', r:'product', due:'after3'},
  {k:'feedback', f:'setelah', l:'Rekap feedback peserta', r:'product', due:'after7', a:c => (c.feedback || c.feedbackUrl) ? ok('Feedback kelas ada', c.feedbackUrl || '') : aset('feedback')(c)},
  {k:'review', f:'setelah', l:'Review kelas internal', r:'product', due:'after7', a:c => c.review ? ok(String(c.review).slice(0, 80)) : no('Isi Review Kelas di Jadwal Kelas')},
  {k:'fee', f:'setelah', l:'Fee narasumber dibayar', r:'product', due:'after7'},
  {k:'sert', f:'setelah', l:'Sertifikat narasumber dikirim', r:'product', due:'after7'},
  {k:'laporan', f:'setelah', l:'Laporan finance aktual (laba/rugi)', r:'product', due:'after7'},
];

/* ---------- state & penyimpanan ---------- */
const CK = {cid:store.get('pkt-chk-cid', ''), arsipKelas:false, showArsip:{}};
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
function dueDate(c, key) {
  const ph = phases(c); if (!ph) return null;
  return {reach:ph.reach[1], mkt:ph.mkt[0], h14:addDays(ph.H, -14), konf:ph.konf, prep:ph.prep[0], prepEnd:ph.prep[1], run:ph.run[0], runEnd:ph.run[1], after3:addDays(ph.run[1], 3), after7:addDays(ph.run[1], 7)}[key] || null;
}
function items(c, d = dataOf(c.id)) {
  const t = tplData(), off = new Set(t.off || []);
  const list = [...BASE, ...(t.extra || []).map(x => ({...x, tpl:true})), ...(d.extra || []).map(x => ({...x, own:true}))].filter(x => !off.has(x.k));
  return list.map(x => {
    const s = d.items[x.k] || {}, auto = x.a ? x.a(c) : null, due = dueDate(c, x.due || ({sebelum:'reach', persiapan:'prepEnd', ongoing:'runEnd', setelah:'after7'})[x.f]);
    const na = !!(auto && auto.na), arsip = !!s.arsip || na;
    const done = !arsip && (!!s.m || !!(auto && auto.ok));
    const late = !done && !arsip && due && due < today0();
    return {...x, s, auto, due, na, arsip, done, late, pic:s.pic || ROLE[x.r] || ROLE.product, isAuto:!!x.a && auto !== null};
  });
}
function stats(c, d) { const L = items(c, d).filter(x => !x.arsip); const done = L.filter(x => x.done).length; return {done, total:L.length, pct:L.length ? Math.round(done / L.length * 100) : 0, late:L.filter(x => x.late).length}; }
const live = c => !/^(ide kelas|cancelled)$/i.test(c.progress || '');
function chkClasses(withArsip) {
  const T = today0();
  return S.classes.filter(c => live(c) && (withArsip || !dataOf(c.id).arsip)).map(c => {
    const H = startOf(c), ph = H ? phases(c) : null, end = ph ? ph.run[1] : null;
    return {c, H, end, d:H ? dayDiff(H, T) : null, run:!!(H && H <= T && end >= T), past:!!(end && end < T)};
  }).sort((a, b) => { const g = x => !x.H ? 2 : x.past ? 1 : 0, ga = g(a), gb = g(b);
    return ga - gb || (ga === 0 ? a.H - b.H : ga === 1 ? b.H - a.H : 0); });
}
function upcoming() { return chkClasses(false).filter(x => x.H && !x.past && !/^done$/i.test(x.c.progress || '')); }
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
    `📌 *${c.judul}*\n🗓 ${torTanggal(c)} · 19.00 WIB (${hTxt(x)})\n🎤 Narasumber: ${c.pembicara || 'belum ada'}\n✅ Checklist: ${st.done}/${st.total} (${st.pct}%)${st.late ? ` · 🔴 ${st.late} telat` : ''}\n\n` +
    (by.size ? `*Yang belum beres:*\n` + [...by].map(([e, l]) => `*${nm(e)}*\n${l.map((i, n) => `${n + 1}. ${i.late ? '🔴 ' : ''}${i.l}${i.k === 'ig_konten' && i.auto ? ` (${i.auto.info})` : ''}${i.due ? ` · due ${fD(i.due)}` : ''}`).join('\n')}`).join('\n\n') : '*Semua checklist fase ini sudah beres* 🎉') +
    (next.length ? `\n\n*Kelas berikutnya:* ${next.map(y => `${y.c.judul.replace(/^Masterclass\s*/i, '')} (${y.d === 0 ? 'hari ini' : 'H-' + y.d})`).join(' · ')}` : '') +
    `\n\nYuk dibereskan sesuai PIC-nya ya 🙏 Kalau sudah, kabari di grup biar dicentang di CORE HCE.`;
}
function renderNext() {
  const host = $('#coreNext'); if (!host) return;
  if (CORE.team || !S.classes.length) { host.hidden = true; return; }
  const U = upcoming(); host.hidden = false;
  if (!U.length) { host.innerHTML = `<div class="cn-l"><span class="cn-ic">📅</span><div><small>Kelas terdekat</small><b>Belum ada kelas terjadwal</b><p>Isi tanggal kelas Sementara/Fix di Jadwal Kelas.</p></div></div>`; return; }
  const x = U[0], st = stats(x.c), hot = x.run || x.d <= 7;
  host.innerHTML = `<div class="cn-l"><span class="cn-cd ${hot ? 'hot' : ''}">${x.run ? '<b>LIVE</b>' : `<b>${x.d}</b><i>hari lagi</i>`}</span><div><small>Kelas terdekat · ${esc(hTxt(x))}</small><b>${esc(x.c.judul)}</b><p>${esc(torTanggal(x.c))} · ${esc(x.c.pembicara || 'Narasumber belum ada')} · <span class="cn-pr"><i style="width:${st.pct}%"></i></span> ${st.done}/${st.total} checklist${st.late ? ` · <em>${st.late} telat</em>` : ''}</p></div></div>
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

/* ---------- tampilan tab Checklist ---------- */
function renderChk() {
  const host = $('#coreChkPane'); if (!host || host.hidden) return;
  const all = chkClasses(CK.arsipKelas);
  if (!all.length) { host.innerHTML = `<div class="card empty"><h4>Belum ada kelas</h4><p>Checklist muncul otomatis untuk kelas Sementara/Fix di Jadwal Kelas.</p></div>`; return; }
  if (!all.some(x => x.c.id === CK.cid)) CK.cid = (upcoming()[0] || all[0]).c.id;
  const x = all.find(y => y.c.id === CK.cid), c = x.c, d = dataOf(c.id), L = items(c, d), st = stats(c, d), ph = phases(c);
  const win = {sebelum:ph && `s/d ${fD(ph.reach[1])}`, persiapan:ph && `${fD(ph.mkt[0])} – ${fD(ph.prep[1])}`, ongoing:ph && torTanggal(c), setelah:ph && `s/d ${fD(addDays(ph.run[1], 7))}`};
  const nowF = !x.H ? '' : x.past ? 'setelah' : x.run ? 'ongoing' : x.d <= 7 ? 'persiapan' : x.d <= 21 ? 'persiapan' : 'sebelum';
  const row = i => `<li class="ck-it ${i.done ? 'done' : ''} ${i.late ? 'late' : ''}">
      <button class="ck-box" data-ck="tog:${i.k}" ${i.auto && i.auto.ok ? 'disabled title="Tercentang otomatis dari data tools"' : 'title="Centang manual"'}>${i.done ? '✓' : ''}</button>
      <div class="ck-tx"><b>${esc(i.l)}</b>${i.isAuto ? `<span class="ck-tag ${i.auto.ok ? 'ok' : ''}">${i.auto.ok ? 'auto ✓' : 'auto'}</span>` : ''}${i.own ? '<span class="ck-tag own">kelas ini</span>' : i.tpl ? '<span class="ck-tag own">template</span>' : ''}
        ${i.auto && i.auto.info ? `<small>${esc(i.auto.info)}${i.auto.link ? ` · <a href="${esc(i.auto.link)}" target="_blank" rel="noopener">buka ↗</a>` : ''}</small>` : ''}
        ${i.s.m && i.s.by ? `<small>Dicentang ${esc(pName(i.s.by))}${i.s.t ? ' · ' + fmtD(i.s.t) : ''}</small>` : ''}
        ${i.s.note ? `<p class="ck-note">📝 ${esc(i.s.note)}</p>` : ''}
        <span class="ck-meta">${avatar(i.pic)}${i.due ? `<span class="ck-due ${i.late ? 'late' : ''}">${i.late ? 'Telat · ' : 'Due '}${fD(i.due)}</span>` : ''}</span></div>
      <div class="ck-act"><button class="icon-btn" data-ck="note:${i.k}" title="Catatan & PIC"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg></button><button class="icon-btn" data-ck="arc:${i.k}" title="Arsipkan (tidak dibutuhkan)"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg></button></div></li>`;
  host.innerHTML = `
    <div class="ck-strip">${all.map(y => { const s = stats(y.c); return `<button class="ck-cls ${y.c.id === CK.cid ? 'on' : ''} ${y.past ? 'past' : ''}" data-ck="sel:${y.c.id}"><small>${esc(hTxt(y))}${dataOf(y.c.id).arsip ? ' · arsip' : ''}</small><b>${esc(y.c.judul.replace(/^Masterclass\s*/i, ''))}</b><span class="cn-pr"><i style="width:${s.pct}%"></i></span><em>${s.done}/${s.total}${s.late ? ` · ${s.late} telat` : ''}</em></button>`; }).join('')}</div>
    <div class="ck-tools"><label class="ck-sw"><input type="checkbox" data-ck="arsipkelas" ${CK.arsipKelas ? 'checked' : ''}> Tampilkan kelas yang diarsipkan</label><button class="btn ghost sm" data-ck="tpl">Kelola template</button></div>
    <div class="card ck-head">
      <div><small>${esc(c.progress || '')} · ${esc(hTxt(x))}</small><h3>${esc(c.judul)}</h3><p>${esc(torTanggal(c))} · 🎤 ${esc(c.pembicara || 'Narasumber belum ada')}${c.pic ? ' · PIC ' + esc(c.pic) : ''}</p>
        <div class="ck-bar"><i style="width:${st.pct}%"></i></div><p class="muted" style="font-size:12px;margin-top:4px">${st.done}/${st.total} selesai (${st.pct}%)${st.late ? ` · <b style="color:var(--bad)">${st.late} telat</b>` : ''} · item <b>auto</b> tercentang sendiri dari data tools</p></div>
      <div class="ck-hb"><button class="btn sec sm" data-ck="cnote">📝 Catatan kelas</button><button class="btn sec sm" data-ck="karc">${d.arsip ? 'Buka arsip' : '🗄 Arsipkan checklist'}</button><button class="btn pri sm" data-ck="rem:${c.id}">Salin reminder ke grup</button></div>
      ${d.note ? `<div class="ck-cn">📝 ${esc(d.note)}</div>` : ''}
    </div>
    <div class="ck-grid">${FASE.map(f => { const fl = L.filter(i => i.f === f.k), act = fl.filter(i => !i.arsip), arc = fl.filter(i => i.arsip), dn = act.filter(i => i.done).length;
      return `<section class="card ck-col ${nowF === f.k ? 'now' : ''}"><header><span>${f.ic}</span><div><h4>${f.l}${nowF === f.k ? ' <em>sekarang</em>' : ''}</h4><small>${f.sub}${win[f.k] ? ' · ' + esc(win[f.k]) : ''}</small></div><b>${dn}/${act.length}</b></header>
        <ul>${act.map(row).join('') || '<li class="muted" style="font-size:12.5px;padding:8px">Tidak ada item.</li>'}</ul>
        <button class="btn soft sm ck-add" data-ck="add:${f.k}">+ Tambah item</button>
        ${arc.length ? `<details class="ck-arc" ${CK.showArsip[f.k] ? 'open' : ''} data-ckf="${f.k}"><summary>Diarsipkan (${arc.length})</summary>${arc.map(i => `<div class="ck-ar"><span>${esc(i.l)}${i.na ? ' · <small>tidak dipakai di Operasional</small>' : ''}</span>${i.na ? '' : `<button class="btn ghost xs" data-ck="unarc:${i.k}">Pulihkan</button>`}</div>`).join('')}</details>` : ''}
      </section>`; }).join('')}</div>`;
}
function curClass() { return S.classes.find(c => c.id === CK.cid); }
function toggle(k) {
  const c = curClass(); if (!c) return; const d = dataOf(c.id), s = d.items[k] || {};
  s.m = !s.m; s.by = typeof coreMe === 'function' ? coreMe() : ROLE.product; s.t = new Date().toISOString(); d.items[k] = s;
  saveClass(c, d, null, true); renderChk(); renderNext();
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

/* ---------- tab & event ---------- */
CORE.tab = store.get('pkt-core-tab', 'task');
function setTab(t) {
  CORE.tab = CORE.team ? 'task' : t; store.set('pkt-core-tab', CORE.tab);
  $$('#coreTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ctab === CORE.tab));
  $('#coreTaskPane').hidden = CORE.tab !== 'task'; $('#coreChkPane').hidden = CORE.tab !== 'chk';
  $('#coreTabs').hidden = CORE.team;
  if (CORE.tab === 'chk') renderChk();
}
window.renderCoreChk = () => { if ($('#v-core').hidden) return; setTab(CORE.tab); renderNext(); const n = $('#ctabN'); if (n) { const U = upcoming(); n.textContent = U.length; } };
document.addEventListener('click', e => {
  const tb = e.target.closest('#coreTabs [data-ctab]'); if (tb) return setTab(tb.dataset.ctab);
  const t = e.target.closest('[data-ck]'); if (!t || t.tagName === 'INPUT') return;
  const [a, v] = t.dataset.ck.split(/:(.*)/s);
  if (a === 'go') { CK.cid = v; store.set('pkt-chk-cid', v); return setTab('chk'); }
  if (a === 'sel') { CK.cid = v; store.set('pkt-chk-cid', v); return renderChk(); }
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
document.addEventListener('change', e => { if (e.target.matches('[data-ck="arsipkelas"]')) { CK.arsipKelas = e.target.checked; renderChk(); } });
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
.coretabs{margin-top:14px}.coretabs button b{display:inline-grid;place-items:center;min-width:20px;height:18px;padding:0 5px;margin-left:5px;border-radius:999px;background:var(--line);font-size:11px;color:var(--ink2)}
.coretabs button[aria-pressed="true"] b{background:var(--blue);color:#fff}
.ck-strip{display:flex;gap:10px;overflow-x:auto;padding:14px 2px 6px}
.ck-cls{flex:0 0 210px;text-align:left;border:1.5px solid var(--line2);background:#fff;border-radius:16px;padding:10px 12px;display:grid;gap:4px}
.ck-cls small{font-size:10.5px;font-weight:700;color:var(--ink3);text-transform:uppercase;letter-spacing:.04em}.ck-cls b{font-size:13px;line-height:1.3;color:var(--ink)}
.ck-cls em{font-style:normal;font-size:11.5px;color:var(--ink2)}.ck-cls .cn-pr{width:100%}
.ck-cls.on{border-color:var(--blue);box-shadow:0 0 0 3px var(--blue-l)}.ck-cls.past{opacity:.75}
.ck-tools{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:4px 0 10px;flex-wrap:wrap}
.ck-sw{font-size:12.5px;color:var(--ink2);display:flex;gap:6px;align-items:center}
.ck-head{padding:16px 18px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
.ck-head>div:first-child{flex:1;min-width:260px}.ck-head small{font-size:11px;font-weight:700;color:var(--blue-d);text-transform:uppercase;letter-spacing:.05em}
.ck-head h3{font-size:18px;font-weight:800;margin-top:2px}.ck-head p{font-size:12.5px;color:var(--ink2);margin-top:2px}
.ck-bar{height:8px;border-radius:9px;background:var(--line);margin-top:10px;overflow:hidden;max-width:520px}.ck-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--ok),#34C17B);border-radius:9px}
.ck-hb{display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap}
.ck-cn{flex-basis:100%;background:var(--gold-l);color:#7A4E00;border-radius:12px;padding:10px 12px;font-size:12.5px;white-space:pre-wrap}
.ck-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:12px;align-items:start}
@media (max-width:1280px){.ck-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:720px){.ck-grid{grid-template-columns:1fr}}
.ck-col{padding:12px}.ck-col.now{box-shadow:0 0 0 2px var(--blue),var(--shadow-s)}
.ck-col header{display:flex;align-items:center;gap:10px;padding:2px 4px 10px;border-bottom:1px solid var(--line)}
.ck-col header>span{font-size:20px}.ck-col header div{flex:1}.ck-col h4{font-size:14px;font-weight:800}.ck-col h4 em{font-style:normal;font-size:10px;background:var(--blue);color:#fff;border-radius:999px;padding:2px 7px;vertical-align:middle;margin-left:4px}
.ck-col header small{font-size:11px;color:var(--ink3)}.ck-col header b{font-size:13px;color:var(--blue-d);background:var(--blue-l);border-radius:999px;padding:3px 9px}
.ck-col ul{list-style:none;margin:0;padding:0}
.ck-it{display:flex;gap:9px;padding:10px 4px;border-bottom:1px dashed var(--line)}
.ck-it:last-child{border-bottom:0}
.ck-box{flex:0 0 22px;width:22px;height:22px;border-radius:7px;border:1.8px solid var(--line2);background:#fff;color:#fff;font-weight:800;font-size:13px;display:grid;place-items:center;cursor:pointer;margin-top:1px}
.ck-box:hover{border-color:var(--blue)}.ck-box:disabled{cursor:default}
.ck-it.done .ck-box{background:var(--ok);border-color:var(--ok)}
.ck-it.done .ck-tx>b{color:var(--ink3);text-decoration:line-through;text-decoration-color:rgba(0,0,0,.25)}
.ck-tx{flex:1;min-width:0}.ck-tx>b{font-size:12.8px;font-weight:700;line-height:1.35;color:var(--ink)}
.ck-tx small{display:block;font-size:11.2px;color:var(--ink2);margin-top:2px;word-break:break-word}
.ck-tx small a{color:var(--blue-d);font-weight:600}
.ck-tag{display:inline-block;font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;border-radius:6px;padding:1px 5px;margin-left:5px;background:var(--bg3);color:var(--ink3);vertical-align:1px}
.ck-tag.ok{background:var(--ok-l);color:var(--ok)}.ck-tag.own{background:#EFE7FF;color:#5B2DB8}
.ck-note{font-size:11.5px;background:var(--gold-l);color:#7A4E00;border-radius:8px;padding:5px 8px;margin-top:5px;white-space:pre-wrap}
.ck-meta{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px}.ck-meta .av{font-size:10.5px}.ck-meta .av i{width:17px;height:17px;font-size:9px}
.ck-due{font-size:10.5px;font-weight:700;color:var(--ink3)}.ck-due.late{color:var(--bad)}
.ck-it.late{background:linear-gradient(90deg,#FFF5F5,transparent)}
.ck-act{display:flex;flex-direction:column;gap:3px;opacity:.45}.ck-it:hover .ck-act{opacity:1}
.ck-act .icon-btn{width:26px;height:26px;font-size:12px}
.ck-add{margin-top:8px;width:100%}
.ck-arc{margin-top:8px;font-size:12px;color:var(--ink3)}.ck-arc summary{cursor:pointer;font-weight:700;padding:4px}
.ck-ar{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 4px;border-top:1px solid var(--line)}
`;
document.head.appendChild(css);
if (!$('#v-core').hidden) window.renderCoreChk();
})();
