/* =====================================================================
   CORE HCE · Daily Task, Our Team, Kalender aktivitas, Report Harian WA, Status koneksi
   ---------------------------------------------------------------------
   • Daily Task = baris "Core Tasks" dengan Sumber "Daily" dan Due Date hari ini, jadi
     otomatis ikut tampil di Task & MoM. Kolom tambahan: Tim, Prioritas (Wajib/Opsional),
     Kelas ID, Harian (JSON) = {ref, input:{label,tipe,opsi,aksi,nilai,oleh,t,terapkan},
     claude:{peran,teks,status,t}, go, langkah, sumber}.
   • Disusun tiap pagi oleh Claude (scheduled task, baca/tulis Sheet langsung, aturan di
     docs/DAILY-TASK-CLAUDE.md) atau dari tombol "Susun dari kelas" (aturan yang sama, di browser).
   • Our Team = tab "Our Team". Log Aktivitas = tab "Log Aktivitas" (task dicentang + aktivitas di Tools).
   ===================================================================== */
(function () {
const TIMS = () => (window.CHKAPI && CHKAPI.TIM) || [{k:'product', l:'Product', ic:'🧭', warna:'#2563EB'}, {k:'design', l:'Design', ic:'🎨', warna:'#7C3AED'}, {k:'marketing', l:'Marketing', ic:'📣', warna:'#D9930B'}, {k:'ops', l:'Operasional', ic:'⚙️', warna:'#0E9F6E'}];
const timL = k => (TIMS().find(t => t.k === k) || {l:k || '—'}).l;
const timC = k => (TIMS().find(t => t.k === k) || {warna:'#8795AF'}).warna;
const pj = (s, d) => { try { return s ? (typeof s === 'string' ? JSON.parse(s) : s) : d; } catch (_) { return d; } };
const tIso = () => iso(today0());
const jam = v => { const d = new Date(v); return isNaN(d) ? '' : `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`; };
const short = j => String(j || '').replace(/^Masterclass\s*/i, '').split(/[:·]/)[0].trim().slice(0, 34);
const admin = () => !CORE.team && isLive();
const VIEW_LBL = {topik:'Riset Topik', narasumber:'Narasumber', jadwal:'Jadwal Kelas', tor:'TOR', sertnara:'Dokumen Narasumber', finance:'Finance', brief:'Design', cpr:'CPR', daftar:'Pendaftar', ops:'Operasional', ebook:'Ebook Studio', lms:'LMS', core:'CORE HCE'};

/* ===================== OUR TEAM ===================== */
const DEF_TEAM = [
  {nama:'Ali', tim:'product', peran:'Product Owner', email:'aliirawant@gmail.com', warna:'#2563EB'},
  {nama:'Renaldi', tim:'design', peran:'Designer', email:'renaldi.stwn005@gmail.com', warna:'#7C3AED'},
  {nama:'Iqbal', tim:'marketing', peran:'CEO & Marketing', email:'muhammadiqbalpandega@gmail.com', warna:'#D9930B'},
  {nama:'An', tim:'ops', peran:'Operasional', email:'', warna:'#0E9F6E'},
];
const keyOf = m => String(m.email || '').trim().toLowerCase() || `${String(m.nama || 'anggota').toLowerCase().replace(/[^a-z0-9]+/g, '')}@tim.pakarify`;
let seeded = false;
window.teamSync = function () {
  let src = (S.team || []).filter(m => m.nama);
  if (!src.length) {
    src = DEF_TEAM.map((m, i) => ({...m, id:'m' + (i + 1), aktif:'Ya', urutan:i + 1}));
    if (admin() && !seeded) { seeded = true; S.team = src; api.bulk('team', src).catch(() => {}); }
  }
  window.TEAM_LIST = src.map(m => ({...m, key:keyOf(m), aktif:!/^tidak/i.test(String(m.aktif || 'Ya')), urutan:+m.urutan || 99})).sort((a, b) => a.urutan - b.urutan);
  TEAM_LIST.forEach(m => {
    const lab = `Tim ${timL(m.tim)}${m.peran ? ' · ' + m.peran : ''}`, p = PEOPLE.find(x => x.email === m.key);
    if (p) { p.nama = m.nama; p.peran = lab; if (m.warna) p.warna = m.warna; p.tim = m.tim; }
    else PEOPLE.splice(Math.max(0, PEOPLE.length - 1), 0, {email:m.key, nama:m.nama, peran:lab, warna:m.warna || timC(m.tim), tim:m.tim});
  });
};
const memberOf = e => (window.TEAM_LIST || []).find(m => m.key === String(e || '').toLowerCase());
const timOfPerson = e => (memberOf(e) || {}).tim || '';

function openTeam() {
  teamSync();
  const L = TEAM_LIST.map(m => ({...m}));
  const rowH = (m, i) => `<tr data-i="${i}"><td><input class="tm-in" data-f="nama" value="${esc(m.nama || '')}" placeholder="Nama"></td>
    <td><select class="tm-in" data-f="tim">${TIMS().map(t => `<option value="${t.k}" ${t.k === m.tim ? 'selected' : ''}>${t.ic} ${t.l}</option>`).join('')}</select></td>
    <td><input class="tm-in" data-f="peran" value="${esc(m.peran || '')}" placeholder="Peran"></td>
    <td><input class="tm-in" data-f="email" value="${esc(m.email || '')}" placeholder="email (untuk login tim)"></td>
    <td><input class="tm-in" data-f="wa" value="${esc(m.wa || '')}" placeholder="08…"></td>
    <td><input type="color" data-f="warna" value="${esc(m.warna || timC(m.tim))}"></td>
    <td style="text-align:center"><input type="checkbox" data-f="aktif" ${m.aktif !== false ? 'checked' : ''}></td>
    <td><button class="btn ghost xs" data-tmdel="${i}">Hapus</button></td></tr>`;
  openModal(`<div class="mh"><div><h3>Our Team</h3><p>Anggota per tim. PIC checklist & Daily Task mengikuti anggota aktif pertama tiap tim. Urutan di sini = urutan di Report Harian.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="xscroll"><table class="ct tm-t"><thead><tr><th>Nama</th><th>Tim</th><th>Peran</th><th>Email</th><th>WhatsApp</th><th>Warna</th><th>Aktif</th><th></th></tr></thead><tbody id="tmB">${L.map(rowH).join('')}</tbody></table></div>
      <button class="btn soft sm" id="tmAdd" style="margin-top:10px">+ Tambah anggota</button></div>
    <div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="tmGo">Simpan Our Team</button></div>`);
  $('#mbox').classList.add('wide');
  const baca = () => $$('#tmB tr').map(tr => { const o = {...L[+tr.dataset.i]}; tr.querySelectorAll('[data-f]').forEach(el => { o[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value.trim(); }); return o; });
  $('#tmAdd').onclick = () => { const cur = baca(); cur.push({nama:'', tim:'product', peran:'', email:'', wa:'', aktif:true}); L.length = 0; L.push(...cur); $('#tmB').innerHTML = L.map(rowH).join(''); };
  $('#tmB').onclick = e => { const b = e.target.closest('[data-tmdel]'); if (!b) return; const cur = baca(); cur.splice(+b.dataset.tmdel, 1); L.length = 0; L.push(...cur); $('#tmB').innerHTML = L.map(rowH).join(''); };
  $('#tmGo').onclick = async () => {
    const cur = baca().filter(m => m.nama), lama = (S.team || []).map(m => m.id);
    const recs = cur.map((m, i) => ({id:m.id || uid('m'), nama:m.nama, tim:m.tim, peran:m.peran, email:m.email, wa:m.wa, warna:m.warna, aktif:m.aktif ? 'Ya' : 'Tidak', urutan:i + 1}));
    S.team = recs; closeModal(); teamSync(); renderCore();
    try { await api.bulk('team', recs); for (const id of lama.filter(x => x && !recs.some(r => r.id === x))) await api.remove('team', id); toast('Our Team disimpan'); } catch (e) { toast('Gagal menyimpan: ' + e.message, 'err'); }
  };
}

/* ===================== LOG AKTIVITAS ===================== */
const watch = new Map();   // salinan terakhir field penting per record (untuk mendeteksi perubahan)
const sig = (tab, r) => {
  if (tab === 'opsAset') return JSON.stringify([r.link, r.status]);
  if (tab === 'db') return JSON.stringify([r.reachout, r.pks]);
  if (tab === 'classes') { const b = pj(r.briefData, {}) || {}; return JSON.stringify([r.progress, r.pembicara, r.peserta, ((b.kelas || {}).lp || {}).status, ((b.ecourse || {}).lp || {}).status]); }
  if (tab === 'topics') return JSON.stringify([r.pilih, r.status]);
  if (tab === 'coreTask') return JSON.stringify([r.status]);
  return '';
};
const WATCH = ['opsAset', 'db', 'classes', 'topics', 'coreTask', 'cpr', 'fin'];
function baseline() { WATCH.forEach(t => (S[t] || []).forEach(r => r && r.id && watch.set(t + ':' + r.id, sig(t, r)))); }
window.ACT = {
  log(o) {
    const now = new Date(), oleh = o.oleh || coreMe();
    const rec = {id:uid('v'), waktu:`${iso(now)}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`, tanggal:iso(now), oleh, tim:o.tim || timOfPerson(oleh), jenis:o.jenis || 'aktivitas', ket:String(o.ket || '').slice(0, 400), kelasId:o.kelas || '', ref:o.ref || ''};
    if (rec.ref && S.logAkt.some(x => x.ref === rec.ref && x.tanggal === rec.tanggal && x.jenis === rec.jenis)) return;
    S.logAkt.push(rec);
    if (admin()) api.save('logAkt', rec).catch(() => {});
    if (!$('#v-core').hidden && CORE.tab === 'daily') renderDailyTask();
    if (!$('#v-core').hidden && CORE.tab === 'kal' && window.renderKalTab) renderKalTab();
  },
};
function cek(tab, r) {
  const k = tab + ':' + r.id, now = sig(tab, r), lama = watch.get(k); watch.set(k, now);
  const kls = id => S.classes.find(c => c.id === id), jd = c => c ? short(c.judul) : '';
  if (lama === undefined) {
    if (tab === 'cpr') ACT.log({jenis:'cpr', ket:`Update CPR ${short(r.kelas)}`, ref:'cpr:' + r.id});
    if (tab === 'fin') ACT.log({jenis:'finance', ket:`Skenario finance ${short(r.kelas)}`, kelas:r.kelasId, ref:'fin:' + r.id});
    if (tab === 'opsAset' && r.link && !/^(chk|daily)/.test(String(r.kelas)) && !/^ig-/.test(r.id)) ACT.log({jenis:'aset', ket:`Link ${r.label || r.jenis} diisi · ${jd(kls(r.kelas))}`, kelas:r.kelas, ref:'aset:' + r.id});
    return;
  }
  if (lama === now) return;
  const a = pj(lama, []), b = pj(now, []);
  if (tab === 'opsAset') {
    if (/^(chk|daily)/.test(String(r.kelas)) || r.jenis === 'report') return;
    if (/^ig-/.test(r.id)) { if (b[1] && b[1] !== a[1] && /terjadwal|posted|diposting|siap/i.test(b[1])) ACT.log({jenis:'konten', ket:`Konten IG ${String(b[1]).toLowerCase()}: ${r.label || r.jenis}`, kelas:r.kelas, ref:'ig:' + r.id + ':' + b[1], oleh:(TEAM_LIST.find(m => m.tim === 'design') || {}).key}); return; }
    if (b[0] && b[0] !== a[0]) ACT.log({jenis:'aset', ket:`Link ${r.label || r.jenis} ${a[0] ? 'diperbarui' : 'diisi'} · ${jd(kls(r.kelas))}`, kelas:r.kelas, ref:'aset:' + r.id + ':' + iso(new Date())});
  }
  if (tab === 'db' && b[0] !== a[0] && b[0]) ACT.log({jenis:'narasumber', ket:`Reachout ${r.nama}: ${b[0]}`, ref:'db:' + r.id + ':' + b[0], tim:'product'});
  if (tab === 'db' && b[1] && b[1] !== a[1]) ACT.log({jenis:'narasumber', ket:`PKS ${r.nama} diunggah`, ref:'pks:' + r.id, tim:'product'});
  if (tab === 'classes') {
    if (b[0] !== a[0] && b[0]) ACT.log({jenis:'kelas', ket:`Progress ${jd(r)}: ${b[0]}`, kelas:r.id, ref:'prog:' + r.id + ':' + b[0]});
    if (b[1] && b[1] !== a[1]) ACT.log({jenis:'kelas', ket:`Narasumber ${jd(r)}: ${b[1]}`, kelas:r.id, ref:'nar:' + r.id + ':' + b[1]});
    if (b[2] && b[2] !== a[2]) ACT.log({jenis:'kelas', ket:`Peserta aktual ${jd(r)}: ${b[2]}`, kelas:r.id, ref:'pes:' + r.id});
    if (b[3] === 'publish' && a[3] !== 'publish') ACT.log({jenis:'design', ket:`Halaman kelas ${jd(r)} dipublish`, kelas:r.id, ref:'lp:' + r.id, oleh:(TEAM_LIST.find(m => m.tim === 'design') || {}).key});
    if (b[4] === 'publish' && a[4] !== 'publish') ACT.log({jenis:'design', ket:`Halaman e-course ${jd(r)} dipublish`, kelas:r.id, ref:'ec:' + r.id, oleh:(TEAM_LIST.find(m => m.tim === 'design') || {}).key});
  }
  if (tab === 'topics' && b[0] === true && a[0] !== true) ACT.log({jenis:'topik', ket:`Topik dipilih: ${r.judul}`, ref:'top:' + r.id, tim:'product'});
  if (tab === 'coreTask' && b[0] === 'Closed' && a[0] !== 'Closed') ACT.log({jenis:'task', ket:r.judul, kelas:r.kelasId || '', ref:r.id, oleh:r.pic, tim:r.tim || timOfPerson(r.pic)});
}
// pasang pengamat di api.save/bulk tanpa mengubah perilaku aslinya
const oSave = api.save.bind(api), oBulk = api.bulk.bind(api), oLoad = api.load.bind(api);
api.save = async (tab, rec) => { const r = await oSave(tab, rec); try { if (WATCH.includes(tab) && rec && rec.id) cek(tab, rec); } catch (_) {} return r; };
api.bulk = async (tab, recs) => { const r = await oBulk(tab, recs); try { if (WATCH.includes(tab)) (recs || []).forEach(x => x && x.id && cek(tab, x)); } catch (_) {} return r; };
api.load = async () => { const d = await oLoad(); setTimeout(() => { baseline(); teamSync(); }, 50); return d; };
if (S.classes.length) setTimeout(() => { baseline(); teamSync(); }, 50);

/* ===================== DAILY TASK ===================== */
const DT = {sel:'', open:new Set(), view:store.get('pkt-daily-view', 'list'), bulan:null, hari:'', susun:false, prio:'all'};
const hj = t => pj(t.harian, {}) || {};
// Hari ini = task due hari ini + task lain (Task & MoM, Problem Solving, manual) yang lewat due dan belum selesai → Top Priority.
// Task harian otomatis kemarin tidak ikut (disusun ulang tiap pagi; telatnya dibawa lewat due asli item checklist).
const todayTasks = () => { const d = tIso(); return S.coreTask.filter(t => { const du = String(t.due || '').slice(0, 10); if (du === d) return true; return du && du < d && !/^(Closed|Menunggu Approval)$/.test(t.status || '') && !(t.sumber === 'Daily' && /^(tools|claude)$/.test(t.oleh || '')); }); };
window.dailyCount = () => todayTasks().filter(t => t.status !== 'Closed').length;
const prioOf = t => t.prioritas || (t.sumber === 'Daily' ? 'Opsional' : 'Wajib');
const bersihJudul = j => String(j || '').replace(/ · (telat \d+ hari|due \d+ hari lagi)$/, '');
// Telat dihitung ulang setiap kali tampil (hari kerja), dari due asli item checklist / task
function dueAsli(t) {
  const h = hj(t); if (h.due) return dOf(h.due);
  const m = String(h.ref || '').match(/^chk:([^:]+):(.+)$/); if (m && window.CHKAPI) { const c = S.classes.find(x => x.id === m[1]); if (c) { const it = CHKAPI.items(c).find(i => i.k === m[2]); if (it && it.due) return it.due; } }
  const lama = String(t.judul || '').match(/ · telat (\d+) hari$/); if (lama) return addDays(dOf(t.due) || today0(), -lama[1]);
  return dOf(t.due);
}
const telatOf = t => { if (t.status === 'Closed') return 0; const d = dueAsli(t); const n = d && window.CHKAPI ? CHKAPI.workDiff(today0(), d) : 0; return n > 0 ? n : 0; };
window.dailyLate = () => todayTasks().filter(t => telatOf(t) > 0).length;
function konteksKelas(c) { if (!c || typeof phases !== 'function') return ''; const ph = phases(c); if (!ph) return ''; const T = today0(); if (ph.run[1] < T) return `kelas selesai ${dayDiff(T, ph.run[1])} hari lalu`; if (ph.H <= T) return 'kelas sedang berjalan'; return `H-${dayDiff(ph.H, T)}`; }

// Susun task hari ini dari checklist semua kelas Fix + kegiatan rutin (aturan sama dengan Claude)
function rencana() {
  const A = window.CHKAPI; if (!A) return [];
  const T = today0(), d8 = tIso().replace(/-/g, ''), out = [];
  const FI = ['sebelum', 'persiapan', 'ongoing', 'setelah'];
  A.chkClasses(false).forEach(x => {
    if (!x.H) return; const c = x.c, fase = A.curFase(x), fi = FI.indexOf(fase);
    if (x.past && dayDiff(T, x.end) > 14) return;            // kelas selesai lebih dari 2 minggu: cukup di Checklist
    const tunda = {}, wajib = [];
    A.items(c).forEach(i => {
      if (i.done || i.arsip || !i.due) return;
      if (FI.indexOf(i.f) < fi - 1) return;                   // fase yang sudah lewat jauh tidak dimunculkan harian
      const dd = A.workDiff(i.due, T);                          // hari kerja (negatif = telat)
      if (dd < -7) { (tunda[i.tim] = tunda[i.tim] || []).push(i); return; }   // telat > 7 hari kerja → dirangkum
      let pr = null; if (dd <= 0) pr = 'Wajib'; else if (dd <= 3 && i.f === fase) pr = 'Opsional';
      if (!pr) return;
      const rec = {id:`dly-${d8}-${c.id}-${i.k}`, dd, judul:i.l, deskripsi:`${short(c.judul)}${i.auto && i.auto.info ? ' · ' + i.auto.info : ''}`, pic:i.pic, tim:i.tim, prioritas:pr, kelasId:c.id,
        harian:{ref:`chk:${c.id}:${i.k}`, due:iso(i.due), input:i.in ? {...i.in} : null, claude:i.cl ? {peran:i.cl, teks:'', status:'menunggu'} : null, go:i.go || '', langkah:i.langkah || [], sumber:'tools'}};
      if (pr === 'Wajib') wajib.push(rec); else out.push(rec);
    });
    wajib.sort((p, q) => p.dd - q.dd).forEach((r, n) => { if (n >= 6) r.prioritas = 'Opsional'; out.push(r); });   // maks 6 wajib per kelas
    Object.entries(tunda).forEach(([tim, L]) => out.push({id:`dly-${d8}-${c.id}-tunda-${tim}`, judul:`Bereskan ${L.length} item checklist yang tertunda`, deskripsi:`${short(c.judul)} · ${L.slice(0, 4).map(i => i.l).join(', ')}${L.length > 4 ? ', …' : ''}`, pic:A.teamPic(tim, 'product'), tim, prioritas:'Opsional', kelasId:c.id,
      harian:{ref:`tunda:${c.id}:${tim}`, input:{label:'Catatan (mana yang sudah/tidak dipakai)', tipe:'teks', aksi:'catat'}, claude:null, go:'core', langkah:['Buka Checklist Kelas › kelas ini', 'Centang yang sudah beres, arsipkan yang tidak dipakai'], sumber:'tools'}}));
    // rutin: kelas di fase marketing → update CPR harian; konten IG yang dijadwalkan hari ini
    const ph = typeof phases === 'function' ? phases(c) : null;
    if (ph && T >= ph.mkt[0] && T <= ph.prep[1] && !A.isLibur(T)) out.push({id:`dly-${d8}-${c.id}-cpr`, judul:'Update CPR & action plan iklan hari ini', deskripsi:short(c.judul), pic:A.teamPic('marketing', 'marketing'), tim:'marketing', prioritas:'Wajib', kelasId:c.id, harian:{ref:`rutin:cpr:${c.id}`, input:{label:'CPR terkini (Rp) & spend hari ini', tipe:'teks', aksi:'catat'}, claude:{peran:'bantu', teks:'', status:'menunggu'}, go:'cpr', langkah:['Upload screenshot Meta Ads ke CPR Tools', 'Jalankan action plan yang muncul'], sumber:'tools'}});
    if (typeof postsOf === 'function') postsOf(c.id).filter(p => String(p.tanggal || '').slice(0, 10) === tIso()).forEach(p => out.push({id:`dly-${d8}-${c.id}-ig-${p.id}`, judul:`Posting konten IG: ${p.label || p.judul || p.id}`, deskripsi:`${short(c.judul)} · ${p.jenis || 'Konten'} · status ${p.status || '-'}`, pic:A.teamPic('design', 'medsos'), tim:'design', prioritas:'Wajib', kelasId:c.id, harian:{ref:`ig:${p.id}`, input:{label:'Link postingan Instagram', tipe:'link', aksi:'catat'}, claude:{peran:'auto', teks:'Slide & caption sudah ada di Design › Instagram (Salin caption, unduh slide).', status:'siap'}, go:'brief', langkah:['Unduh slide & salin caption', 'Upload ke Instagram', 'Tempel link postingan di sini'], sumber:'tools'}}));
  });
  return out;
}
async function susun(diam) {
  if (DT.susun) return; const plan = rencana(), ada = new Set(S.coreTask.map(t => t.id)), baru = plan.filter(p => !ada.has(p.id));
  if (!baru.length) { if (!diam) toast('Task hari ini sudah lengkap, tidak ada yang baru.', 'info'); return; }
  DT.susun = true;
  const recs = baru.map(p => ({id:p.id, kode:nextKode('DLY', S.coreTask), sumber:'Daily', momId:'', judul:p.judul, deskripsi:p.deskripsi, pic:p.pic, collab:'', due:tIso(), status:'Open', closing:'', updates:'[]', dibuat:new Date().toISOString(), oleh:'tools', tim:p.tim, prioritas:p.prioritas, kelasId:p.kelasId, harian:JSON.stringify(p.harian)}));
  recs.forEach(r => { S.coreTask.push(r); r.kode = nextKode('DLY', S.coreTask.filter(x => x !== r)); });
  renderDailyTask();
  try { if (isLive()) await api.bulk('coreTask', recs); toast(`${recs.length} task hari ini disusun dari kelas yang berjalan`); } catch (e) { toast('Gagal menyimpan task: ' + e.message, 'err'); }
  finally { DT.susun = false; }
}

// Terapkan input tim ke data aslinya (mode admin). Mode tim: tersimpan di task, diterapkan Ali/Claude.
async function terapkan(t, nilai) {
  const h = hj(t), inp = h.input || {}, aksi = String(inp.aksi || 'catat'), c = S.classes.find(x => x.id === t.kelasId), ref = String(h.ref || '');
  const [jenis, arg] = aksi.split(':');
  if (jenis === 'aset' && c) { await saveAset(c.id, arg, {link:nilai, status:'Ada'}); return `Operasional › ${arg}`; }
  if (jenis === 'narsum' && c) { const n = typeof narsumOf === 'function' ? narsumOf(c) : null; if (!n) return ''; if (arg === 'reachout') n.reachout = nilai; if (arg === 'pks') n.pks = nilai; await api.save('db', n); return `Database Narasumber › ${arg === 'pks' ? 'Link PKS' : 'Reachout'}`; }
  if (jenis === 'kelas' && c) { if (arg === 'peserta') c.peserta = nilai; if (arg === 'pembicara') c.pembicara = nilai; await api.save('classes', c); return `Jadwal Kelas › ${arg === 'peserta' ? 'Jml Peserta Aktual' : 'Pembicara'}`; }
  if ((jenis === 'chk' || /^chk:/.test(ref)) && c && window.CHKAPI) { const k = ref.split(':')[2]; const d = CHKAPI.dataOf(c.id), s = d.items[k] || {}; s.m = true; s.note = nilai; s.by = t.pic || coreMe(); s.t = new Date().toISOString(); d.items[k] = s; await CHKAPI.saveClass(c, d); return 'Checklist Kelas (dicentang + catatan)'; }
  return '';
}
async function simpanInput(id) {
  const t = S.coreTask.find(x => x.id === id); if (!t) return; const el = $(`[data-dtin="${id}"]`); if (!el) return;
  const nilai = el.value.trim(); if (!nilai) return toast('Isi input dulu', 'err');
  const h = hj(t); h.input = Object.assign({}, h.input || {}, {nilai, oleh:coreMe(), t:new Date().toISOString()});
  if (CORE.team) {
    try { const j = await fetch(settings.url, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({action:'coreupdate', id, oleh:CORE.me, input:{nilai}})}).then(r => r.json()); if (!j.ok) throw new Error(j.error); h.input.terapkan = 'menunggu'; t.harian = JSON.stringify(h); if (t.status === 'Open') t.status = 'Ongoing'; toast('Input terkirim. Ali/Claude akan menerapkannya ke data asli.'); renderDailyTask(); }
    catch (e) { toast('Gagal mengirim: ' + e.message, 'err'); } return;
  }
  try {
    const ke = await terapkan(t, nilai); h.input.terapkan = ke ? 'ok' : 'catat'; h.input.ke = ke;
    t.harian = JSON.stringify(h); if (t.status === 'Open') t.status = 'Ongoing';
    await api.save('coreTask', t); ACT.log({jenis:'input', ket:`${t.judul.split(' · ')[0]} · ${nilai.slice(0, 120)}`, kelas:t.kelasId, ref:t.id + ':input:' + nilai.slice(0, 20), oleh:t.pic, tim:t.tim});
    toast(ke ? `Tersimpan & diterapkan ke ${ke}` : 'Input tersimpan di task'); renderDailyTask();
  } catch (e) { toast('Gagal menyimpan: ' + e.message, 'err'); }
}
async function tandai(id) {
  const t = S.coreTask.find(x => x.id === id); if (!t) return;
  if (CORE.team) {
    if (t.status === 'Closed') return;
    try { const j = await fetch(settings.url, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({action:'coreupdate', id, oleh:CORE.me, selesai:true})}).then(r => r.json()); if (!j.ok) throw new Error(j.error); t.status = j.status; if (t.status === 'Closed') { t.closing = tIso(); S.logAkt.push({id:uid('v'), tanggal:tIso(), waktu:new Date().toISOString(), oleh:CORE.me, tim:t.tim, jenis:'task', ket:t.judul, ref:t.id}); } toast(t.status === 'Closed' ? 'Task selesai ✓' : 'Diajukan ke Ali untuk ditutup'); renderDailyTask(); }
    catch (e) { toast('Gagal: ' + e.message, 'err'); } return;
  }
  const buka = t.status === 'Closed'; t.status = buka ? 'Ongoing' : 'Closed'; t.closing = buka ? '' : tIso();
  renderDailyTask();
  try { await api.save('coreTask', t); if (!buka && /^chk:/.test(hj(t).ref || '') && window.CHKAPI) { const [, cid, k] = hj(t).ref.split(':'), c = S.classes.find(x => x.id === cid); if (c) { const d = CHKAPI.dataOf(cid), s = d.items[k] || {}; if (!s.m) { s.m = true; s.by = t.pic; s.t = new Date().toISOString(); d.items[k] = s; await CHKAPI.saveClass(c, d); } } } }
  catch (e) { toast('Gagal menyimpan: ' + e.message, 'err'); }
}
function tambah() {
  const kelas = (window.CHKAPI ? CHKAPI.chkClasses(false) : []).map(x => x.c);
  openModal(`<div class="mh"><div><h3>Tambah task hari ini</h3><p>Masuk ke Daily Task hari ini dan juga ke Task &amp; MoM (sumber "Daily"). Untuk hari lain, pakai + Add Task di Task &amp; MoM.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="fld"><label for="dtJ">Task</label><input id="dtJ" placeholder="mis. Follow up narasumber kelas HEC-RAS"></div>
      <div class="frow"><div class="fld"><label for="dtP">PIC</label><select id="dtP" class="sel">${TEAM_LIST.filter(m => m.aktif).map(m => `<option value="${m.key}">${esc(m.nama)} · ${esc(timL(m.tim))}</option>`).join('')}<option value="claude@anthropic.com">Claude</option></select></div>
      <div class="fld"><label for="dtR">Prioritas</label><select id="dtR" class="sel"><option>Wajib</option><option>Opsional</option></select></div></div>
      <div class="fld"><label for="dtK">Kelas (opsional)</label><select id="dtK" class="sel"><option value="">—</option>${kelas.map(c => `<option value="${c.id}">${esc(short(c.judul))}</option>`).join('')}</select></div>
      <div class="fld"><label for="dtI">Input yang dibutuhkan dari tim (opsional)</label><input id="dtI" placeholder="mis. Link postingan / hasil konfirmasi"></div>
      <div class="fld"><label for="dtD">Catatan</label><textarea id="dtD" style="min-height:70px"></textarea></div></div>
    <div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="dtGo">Tambah</button></div>`);
  setTimeout(() => $('#dtJ') && $('#dtJ').focus(), 60);
  $('#dtGo').onclick = async () => {
    const judul = $('#dtJ').value.trim(); if (!judul) return toast('Isi nama task', 'err');
    const pic = $('#dtP').value, inp = $('#dtI').value.trim();
    const rec = {id:uid('t'), kode:nextKode('DLY', S.coreTask), sumber:'Daily', momId:'', judul, deskripsi:$('#dtD').value.trim(), pic, collab:'', due:tIso(), status:'Open', closing:'', updates:'[]', dibuat:new Date().toISOString(), oleh:coreMe(), tim:timOfPerson(pic) || (pic.startsWith('claude') ? 'product' : ''), prioritas:$('#dtR').value, kelasId:$('#dtK').value,
      harian:JSON.stringify({ref:'manual', input:inp ? {label:inp, tipe:'teks', aksi:'catat'} : null, claude:null, go:'', langkah:[], sumber:'manual'})};
    S.coreTask.push(rec); closeModal(); renderDailyTask(); renderCore();
    try { await api.save('coreTask', rec); toast('Task ditambahkan ke Daily Task & Task & MoM'); } catch (e) { toast('Gagal menyimpan: ' + e.message, 'err'); }
  };
}

/* ---------- analisis harian dari Claude (Ops Aset, Kelas ID "daily:*") ---------- */
const analisisRow = d => S.opsAset.find(r => r.kelas === 'daily:*' && r.id === 'daily-' + String(d).replace(/-/g, ''));

/* ---------- render ---------- */
function cardH(t) {
  const h = hj(t), done = t.status === 'Closed', inp = h.input, cl = h.claude, c = S.classes.find(x => x.id === t.kelasId), op = DT.open.has(t.id);
  const field = !inp ? '' : inp.tipe === 'pilih' ? `<select class="sel dt-f" data-dtin="${t.id}"><option value="">Pilih…</option>${(inp.opsi || []).map(o => `<option ${o === inp.nilai ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
    : inp.tipe === 'teks' && !/link/i.test(inp.label || '') ? `<textarea class="dt-f" data-dtin="${t.id}" rows="2" placeholder="${esc(inp.label)}">${esc(inp.nilai || '')}</textarea>`
    : `<input class="dt-f" data-dtin="${t.id}" ${inp.tipe === 'angka' ? 'type="number"' : ''} value="${esc(inp.nilai || '')}" placeholder="${inp.tipe === 'link' ? 'https://…' : esc(inp.label)}">`;
  const st = inp && inp.nilai ? (inp.terapkan === 'ok' ? `<small class="dt-ok">✓ Tersimpan ${jam(inp.t)}${inp.ke ? ' · diterapkan ke ' + esc(inp.ke) : ''}</small>` : inp.terapkan === 'menunggu' ? `<small class="dt-wait">⏳ Dari ${esc(pName(inp.oleh))} ${jam(inp.t)} · menunggu diterapkan${admin() ? ` <button class="btn soft xs" data-dt="apply:${t.id}">Terapkan</button>` : ''}</small>` : `<small class="dt-ok">✓ Tersimpan ${jam(inp.t)}</small>`) : '';
  const go = h.go && VIEW_LBL[h.go] ? `<a class="btn ghost xs" href="#${h.go}" data-dt="go:${t.id}">Buka di ${VIEW_LBL[h.go]} ↗</a>` : '';
  const tl = telatOf(t), du = dueAsli(t), kk = konteksKelas(c);
  return `<div class="dt ${done ? 'done' : ''} ${prioOf(t) === 'Wajib' ? 'wajib' : ''} ${tl ? 'late' : ''}" data-dtid="${t.id}">
    <button class="dt-ck" data-dt="tog:${t.id}" title="${done ? 'Buka lagi' : 'Tandai selesai'}">${done ? '✓' : ''}</button>
    <div class="dt-b">
      ${tl ? `<div class="dt-topw"><span class="dt-top">🔴 TOP PRIORITY</span><span class="dt-tl" title="Lewat due ${fmtD(iso(du))}, dihitung hari kerja (Sabtu–Minggu tidak dihitung)">⏰ TELAT ${tl} HARI KERJA</span><small>due ${fmtD(iso(du))}</small></div>` : ''}
      <div class="dt-t"><b>${esc(bersihJudul(t.judul))}</b><span class="dt-pr ${prioOf(t) === 'Wajib' || tl ? 'w' : 'o'}">${tl ? 'Wajib' : prioOf(t)}</span>${c ? `<span class="dt-kl">${esc(short(c.judul))}</span>` : ''}${cl ? `<span class="dt-cl ${cl.teks ? 'siap' : ''}">🤖 ${cl.teks ? 'Claude sudah siapkan' : cl.peran === 'auto' ? 'Claude bisa kerjakan' : 'dibantu Claude'}</span>` : ''}${h.sumber === 'manual' ? '<span class="dt-kl">manual</span>' : ''}</div>
      ${t.deskripsi || kk ? `<p class="dt-d">${esc(t.deskripsi || '')}${kk ? `<span class="dt-kk">${esc(kk)}</span>` : ''}${!tl && du && du > today0() ? `<span class="dt-kk">due ${fmtD(iso(du))}</span>` : ''}</p>` : ''}
      ${inp || cl || (h.langkah || []).length || go ? `<details class="dt-x" data-dtx="${t.id}" ${op ? 'open' : ''}><summary>${inp && !inp.nilai ? 'Isi input' : 'Detail'}</summary><div class="dt-io">
        ${inp ? `<div class="dt-in"><h5>Input tim</h5><label>${esc(inp.label || 'Input')}</label>${field}<div class="dt-ac"><button class="btn pri xs" data-dt="save:${t.id}">Simpan</button>${go}</div>${st}</div>` : go ? `<div class="dt-in"><h5>Kerjakan di</h5>${go}</div>` : ''}
        ${cl || (h.langkah || []).length ? `<div class="dt-cw"><h5>🤖 Bagian Claude</h5>${cl && cl.teks ? `<div class="dt-ct">${esc(cl.teks)}</div><div class="dt-ac"><button class="btn sec xs" data-dt="copy:${t.id}">Salin</button><small class="muted">${cl.t ? 'disiapkan ' + jam(cl.t) : ''}</small></div>` : cl ? `<p class="muted" style="font-size:12.5px;margin:0 0 6px">${cl.peran === 'auto' ? 'Claude mengerjakan ini saat jadwal pagi berikutnya, atau minta langsung di chat.' : 'Claude menyiapkan draft/analisis saat jadwal pagi berikutnya.'}</p>` : ''}${(h.langkah || []).length ? `<ol class="dt-lk">${h.langkah.map(z => `<li>${esc(z)}</li>`).join('')}</ol>` : ''}</div>` : ''}
      </div></details>` : ''}
    </div>
    <div class="dt-pic">${avatar(t.pic)}</div></div>`;
}
window.TEAM_LIST = window.TEAM_LIST || [];
window.renderDailyTask = function () {
  const host = $('#coreDailyPane'); if (!host || host.hidden) return;
  if (!TEAM_LIST.length) teamSync();
  const L = todayTasks().filter(t => DT.prio === 'all' || prioOf(t) === DT.prio), me = CORE.team ? CORE.me : '';
  const sel = DT.sel || (me || ''), list = sel ? L.filter(t => t.pic === sel || collabOf(t).includes(sel)) : L;
  const an = analisisRow(tIso()), ap = an ? pj(an.catatan, {}) : null;
  const orang = [...TEAM_LIST.filter(m => m.aktif).map(m => m.key), ...new Set(list.map(t => t.pic).filter(p => !TEAM_LIST.some(m => m.key === p)))];
  const grup = orang.map(k => ({k, L:list.filter(t => t.pic === k).sort((a, b) => (a.status === 'Closed') - (b.status === 'Closed') || telatOf(b) - telatOf(a) || (prioOf(a) === 'Wajib' ? 0 : 1) - (prioOf(b) === 'Wajib' ? 0 : 1))})).filter(g => g.L.length || !sel);
  const late = L.filter(t => telatOf(t) > 0), libur = window.CHKAPI && CHKAPI.isLibur(today0());
  const tot = L.length, dn = L.filter(t => t.status === 'Closed').length, wj = L.filter(t => prioOf(t) === 'Wajib' && t.status !== 'Closed').length;
  const autoOk = !CORE.team && isLive() && S.classes.length > 0 && !DT.autoDone && !(window.CHKAPI && CHKAPI.isLibur(today0()));   // Sabtu/Minggu: opsional, susun manual if (autoOk) { DT.autoDone = true; setTimeout(() => susun(true), 300); }   // tunggu data kelas termuat
  host.innerHTML = `
  <div class="card dt-head">
    <div><small>DAILY TASK</small><h3>${esc(fmtL(today0()))}</h3><p>${tot ? `${dn}/${tot} selesai · <b>${wj} wajib</b> belum beres` : 'Belum ada task hari ini'}${ap && ap.oleh ? ` · disusun ${esc(ap.oleh)} ${esc(ap.jam || '')}` : ''}</p><div class="ck-bar" style="max-width:360px"><i style="width:${tot ? Math.round(dn * 100 / tot) : 0}%"></i></div></div>
    <div class="dt-hb">${CORE.team ? '' : '<button class="btn sec sm" data-dt="susun" title="Susun task hari ini dari checklist semua kelas Fix (aturan sama dengan jadwal Claude)">↻ Susun dari kelas</button>'}<button class="btn sec sm" data-dt="add">+ Tambah task</button><button class="btn sec sm" data-dt="kal">📅 Kalender</button><button class="btn pri sm" data-dt="wa">Salin Report Harian</button>${CORE.team ? '' : '<button class="btn ghost sm" data-dt="team">👥 Our Team</button>'}</div>
  </div>
  ${libur ? `<div class="dt-libur">🌴 Hari ini akhir pekan. Tim kerja Senin–Jumat, jadi Daily Task opsional. Klik "Susun dari kelas" kalau mau tetap jalan.</div>` : ''}
  ${late.length ? `<div class="dt-latebar">🔴 <b>${late.length} task telat → Top Priority.</b> Selesaikan yang merah dulu sebelum task lain. <span>${esc([...new Set(late.map(t => t.pic ? pName(t.pic) : '').filter(x => x && x !== '–' && x !== '-'))].join(', '))}</span></div>` : ''}
  ${ap && ap.ringkas ? `<div class="dt-an"><b>🤖 Analisis hari ini</b><div>${esc(ap.ringkas)}</div></div>` : ''}
  <div class="dt-team">${TIMS().map(tm => { const M = TEAM_LIST.filter(m => m.aktif && m.tim === tm.k), T2 = L.filter(t => (t.tim || timOfPerson(t.pic)) === tm.k), d2 = T2.filter(t => t.status === 'Closed').length; return `<div class="dt-tc" style="--c:${tm.warna}"><span>${tm.ic} Tim ${tm.l}</span><b>${M.map(m => esc(m.nama)).join(', ') || '<i>belum ada anggota</i>'}</b><em>${d2}/${T2.length} task</em></div>`; }).join('')}</div>
  <div class="dt-bar"><div class="seg">${[['', 'Semua orang'], ...TEAM_LIST.filter(m => m.aktif).map(m => [m.key, m.nama])].map(([k, l]) => `<button data-dt="sel:${k}" aria-pressed="${sel === k}">${esc(l)}</button>`).join('')}</div>
    <div class="seg">${[['all', 'Semua'], ['Wajib', 'Wajib'], ['Opsional', 'Opsional']].map(([k, l]) => `<button data-dt="prio:${k}" aria-pressed="${DT.prio === k}">${l}</button>`).join('')}</div></div>
  ${grup.map(g => { const p = person(g.k) || {nama:g.k}, m = memberOf(g.k), d3 = g.L.filter(t => t.status === 'Closed').length; return `<div class="dt-g"><div class="dt-gh"><span class="av"><i style="background:${p.warna || '#8795AF'}">${esc((p.nama || '?')[0])}</i>${esc(p.nama || g.k)}</span><small>${m ? 'Tim ' + esc(timL(m.tim)) : esc(p.peran || '')}</small><em>${d3}/${g.L.length}</em></div>${g.L.map(cardH).join('') || '<p class="muted dt-kos">Tidak ada task hari ini.</p>'}</div>`; }).join('')}
  ${!tot ? `<div class="card empty"><h4>Belum ada task hari ini</h4><p>${CORE.team ? 'Task harian disusun tiap pagi.' : 'Klik "Susun dari kelas" atau tunggu Claude menyusun tiap pagi.'}</p></div>` : ''}`;
  tabBadge();
};
function tabBadge() { const D = $('#ctabD'), Lt = $('#ctabL'), P = $('#ctabP'); if (D) D.textContent = window.dailyCount(); if (Lt) { const n = window.dailyLate(); Lt.textContent = n + ' telat'; Lt.hidden = !n; } if (P && window.psCount) P.textContent = window.psCount(); }
window.coreTabBadge = tabBadge;

/* ===================== KALENDER (tab sendiri) =====================
   Per hari: semua task yang dijadwalkan (Daily, Task & MoM, Problem Solving, item checklist kelas),
   yang selesai, aktivitas di Tools, kerja Claude, dan pendaftar baru → progres tiap tim. */
const SRC_L = {Daily:'Daily', MoM:'MoM', Task:'Task', Problem:'Problem', chk:'Checklist'};
function entri(d) {   // yang dikerjakan / tercatat di hari d (untuk Report Harian juga)
  const L = S.logAkt.filter(x => String(x.tanggal || '').slice(0, 10) === d).map(x => ({oleh:x.oleh, tim:x.tim || timOfPerson(x.oleh), ket:x.ket, jenis:x.jenis, ref:x.ref, w:x.waktu}));
  S.coreTask.filter(t => t.status === 'Closed' && String(t.closing || '').slice(0, 10) === d && !L.some(x => x.ref === t.id)).forEach(t => L.push({oleh:t.pic, tim:t.tim || timOfPerson(t.pic), ket:bersihJudul(t.judul), jenis:'task', ref:t.id, w:''}));
  return L;
}
function jadwal(d) {  // semua yang dijadwalkan (due) di hari d
  const dt = dOf(d), out = [];
  S.coreTask.filter(t => String(t.due || '').slice(0, 10) === d).forEach(t => out.push({src:t.sumber || 'Task', judul:bersihJudul(t.judul), pic:t.pic, tim:t.tim || timOfPerson(t.pic), done:t.status === 'Closed', kelas:t.kelasId, oleh:t.oleh}));
  if (window.CHKAPI && dt) CHKAPI.chkClasses(false).forEach(x => { if (!x.H) return; CHKAPI.items(x.c).forEach(i => { if (!i.arsip && i.due && iso(i.due) === d && !out.some(o => o.src === 'Daily' && o.kelas === x.c.id && o.judul === i.l)) out.push({src:'chk', judul:i.l, pic:i.pic, tim:i.tim, done:i.done, kelas:x.c.id}); }); });
  return out;
}
function pendaftarHari(d) { const L = (S.daftar || []).filter(x => String(x.tglDaftar || '').slice(0, 10) === d && !/tes/i.test(x.status || '')); return {n:L.length, lunas:L.filter(x => /sudah|lunas|paid/i.test(x.status || '')).length}; }
function claudeHari(d) { const T = S.coreTask.filter(t => t.oleh === 'claude' && String(t.dibuat || '').slice(0, 10) === d), A = analisisRow(d); return {task:T.length, isi:T.filter(t => (hj(t).claude || {}).teks).length + S.coreTask.filter(t => t.oleh === 'tools' && String(t.due || '').slice(0, 10) === d && (hj(t).claude || {}).teks).length, analisis:!!A}; }
window.renderKalTab = function () {
  const host = $('#coreKalPane'); if (!host || host.hidden) return;
  if (!TEAM_LIST.length) teamSync();
  const T = today0(), b = DT.bulan || new Date(T.getFullYear(), T.getMonth(), 1), y = b.getFullYear(), mo = b.getMonth();
  const first = new Date(y, mo, 1), start = addDays(first, -((first.getDay() + 6) % 7)), sel = DT.hari || tIso();
  const cells = Array.from({length:42}, (_, i) => addDays(start, i));
  const J = jadwal(sel), E = entri(sel), PD = pendaftarHari(sel), CL = claudeHari(sel), libur = d => d.getDay() === 0 || d.getDay() === 6;
  const timBar = TIMS().map(t => { const a2 = J.filter(x => x.tim === t.k), dn = a2.filter(x => x.done).length, ak = E.filter(x => x.tim === t.k).length; return `<div class="kt" style="--c:${t.warna}"><span>${t.ic} ${t.l}</span><i><b style="width:${a2.length ? Math.round(dn * 100 / a2.length) : 0}%"></b></i><em>${dn}/${a2.length} task${ak ? ` · ${ak} aktivitas` : ''}</em></div>`; }).join('');
  const per = new Map(); J.forEach(x => { const k = x.pic || '-'; if (!per.has(k)) per.set(k, {j:[], e:[]}); per.get(k).j.push(x); }); E.forEach(x => { const k = x.oleh || '-'; if (!per.has(k)) per.set(k, {j:[], e:[]}); per.get(k).e.push(x); });
  const urut = [...per.keys()].sort((p, q) => (TEAM_LIST.findIndex(m => m.key === p) + 1 || 99) - (TEAM_LIST.findIndex(m => m.key === q) + 1 || 99));
  host.innerHTML = `<div class="card dt-head"><div><small>KALENDER TIM</small><h3>${BULAN[mo]} ${y}</h3><p>Semua task (Daily, Task &amp; MoM, Problem Solving, checklist kelas), aktivitas di Tools, kerja Claude, dan pendaftar baru. Kerja Senin–Jumat; Sabtu/Minggu opsional.</p></div>
    <div class="dt-hb"><button class="btn sec sm" data-dt="bln:-1">‹</button><button class="btn sec sm" data-dt="bln:0">Bulan ini</button><button class="btn sec sm" data-dt="bln:1">›</button><button class="btn pri sm" data-dt="wa">Salin Report Harian</button></div></div>
  <div class="kal"><div class="kal-g">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((h, i) => `<div class="kal-h ${i > 4 ? 'lb' : ''}">${h}</div>`).join('')}${cells.map(d => { const di = iso(d), jj = jadwal(di), e = entri(di), dn = jj.filter(x => x.done).length, tm = TIMS().map(t => [t, jj.filter(x => x.tim === t.k).length + e.filter(x => x.tim === t.k).length]).filter(x => x[1]), late = di < tIso() && jj.some(x => !x.done); return `<button class="kal-c ${d.getMonth() !== mo ? 'lain' : ''} ${di === tIso() ? 'now' : ''} ${di === sel ? 'sel' : ''} ${libur(d) ? 'lb' : ''}" data-dt="hari:${di}"><span>${d.getDate()}${libur(d) ? ' <small>libur</small>' : ''}</span>${jj.length ? `<b class="${late ? 'tl' : dn === jj.length ? 'ok' : ''}">${dn}/${jj.length}</b>` : ''}${e.length ? `<em>${e.length} aktivitas</em>` : ''}<i>${tm.map(([t, n]) => `<u style="background:${t.warna}" title="${t.l}: ${n}"></u>`).join('')}</i></button>`; }).join('')}</div>
  <div class="kal-d"><h4>${esc(fmtL(dOf(sel)))}${libur(dOf(sel)) ? ' · <small>akhir pekan (opsional)</small>' : ''}</h4>
    <div class="kts">${timBar}</div>
    <div class="kal-x">${PD.n ? `<span>🧾 ${PD.n} pendaftar baru · ${PD.lunas} lunas</span>` : ''}${CL.task || CL.isi || CL.analisis ? `<span>🤖 Claude: ${CL.task} task disusun · ${CL.isi} bagian Claude diisi${CL.analisis ? ' · analisis harian' : ''}</span>` : ''}</div>
    ${urut.length ? urut.map(k => { const g = per.get(k); return `<div class="kal-p"><span class="av"><i style="background:${(person(k) || {}).warna || '#8795AF'}">${esc(((person(k) || {}).nama || '?')[0])}</i>${esc(pName(k))}</span>${g.j.length ? `<ul>${g.j.map(x => `<li class="${x.done ? 'ok' : sel < tIso() ? 'tl' : ''}"><span class="kal-j">${esc(SRC_L[x.src] || x.src)}</span>${x.done ? '✓ ' : '○ '}${esc(x.judul)}${x.kelas ? ` <small>${esc(short((S.classes.find(c => c.id === x.kelas) || {}).judul))}</small>` : ''}</li>`).join('')}</ul>` : ''}${g.e.filter(e => e.jenis !== 'task').length ? `<ul class="kal-ak">${g.e.filter(e => e.jenis !== 'task').map(e => `<li><span class="kal-j">${esc(e.jenis)}</span>${esc(e.ket)}${e.w ? ` <small>${jam(e.w)}</small>` : ''}</li>`).join('')}</ul>` : ''}</div>`; }).join('') : '<p class="muted">Belum ada task atau aktivitas di hari ini.</p>'}</div></div>`;
};

/* ===================== REPORT HARIAN WA ===================== */
function reportTeks(d) {
  const [y, m, dd] = d.split('-'), E0 = entri(d), seen = new Set(), selesai = new Set(E0.filter(e => e.jenis === 'task').map(e => e.ref));
  const E = E0.filter(e => !(e.jenis === 'input' && [...selesai].some(r => r && String(e.ref || '').startsWith(r))));
  const isi = k => E.filter(e => e.oleh === k).map(e => String(e.ket || '').replace(/ · telat \d+ hari| · due \d+ hari lagi/, '').trim()).filter(x => x && !seen.has(x) && seen.add(x));
  const L = TEAM_LIST.filter(m => m.aktif).map(m => `🔵 ${m.nama}${isi(m.key).map(x => `\n* ${x}`).join('')}`).join('\n');
  return `┏🍃●●━━━━━━┓\n    Report Harian\n    ${dd}/${m}/${y}\n┗━━━━━━●●🍃┛\n \nBismillah, supaya kita saling tahu progres masing-masing, mohon dibantu report hari ini ngapain aja yaa ✨ \n${L}\n\n_Baarakallahu fiikum\n••••••••••••❁ ❁••••••••••••••`;
}
function openWA() {
  if (!TEAM_LIST.length) teamSync();
  const d = CORE.tab === 'kal' && DT.hari ? DT.hari : tIso();
  openModal(`<div class="mh"><div><h3>Report Harian</h3><p>Terisi otomatis dari task yang selesai & aktivitas tiap anggota Our Team di tanggal ini. Edit dulu kalau perlu.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><div class="fld"><label for="waD">Tanggal</label><input type="date" id="waD" value="${d}"></div><textarea id="waT" style="width:100%;min-height:360px;font-family:var(--f);font-size:13px;border:1.5px solid var(--line2);border-radius:12px;padding:12px">${esc(reportTeks(d))}</textarea></div>
    <div class="mf"><button class="btn sec" data-mclose>Tutup</button><button class="btn pri" id="waC">Salin ke grup</button></div>`);
  $('#waD').onchange = e => { $('#waT').value = reportTeks(e.target.value); };
  $('#waC').onclick = async () => { try { await navigator.clipboard.writeText($('#waT').value); toast('Report Harian disalin, tinggal tempel di grup WA'); } catch (_) { $('#waT').select(); toast('Tekan Ctrl+C untuk menyalin', 'info'); } };
}

/* ===================== STATUS KONEKSI ===================== */
const KON = {data:null, at:0, busy:false};
async function konFetch() {
  if (KON.busy || typeof LMSX === 'undefined' || !LMSX.pass || (KON.data && Date.now() - KON.at < 10 * 60e3)) return;
  KON.busy = true;
  try {
    const [j, m, p] = await Promise.all([lmsCall('adm_koneksi', {}), lmsCall('adm_meta_status', {}).catch(() => null), lmsCall('adm_daftar_status', {}).catch(() => null)]);
    KON.data = Object.assign({}, j.koneksi || {}, {meta:m ? !!(m.pixel && m.token && !/^tidak/i.test(String(m.aktif || ''))) : null, metaTes:m ? !!m.test : false, daftarAt:p ? p.at || '' : null});
  } catch (_) { KON.data = {gagal:true}; } finally { KON.at = Date.now(); KON.busy = false; renderKon(); }
}
window.renderKon = function () {
  const host = $('#coreKon'); if (!host) return;
  if (CORE.team) { host.hidden = true; return; }
  const lms = typeof LMSX !== 'undefined' && !!LMSX.pass, k = KON.data || {}, an = analisisRow(tIso()), kemarin = analisisRow(iso(addDays(today0(), -1)));
  if (lms) konFetch();
  const L = [
    ['Google Sheet', isLive(), 'Semua data & Daily Task tidak tersimpan', 'set'],
    ['LMS Pakarify', lms, 'Report kelas, status Live, form, sertifikat tidak bisa dicek', 'lms'],
    ...(lms && KON.data && !k.gagal ? [
      ['WordPress', !!k.wp, 'Publish halaman kelas & e-course otomatis tidak jalan', 'lmsset'],
      ['Midtrans', !!k.midtrans && k.midtransAktif, k.midtrans ? 'Pembayaran Midtrans belum diaktifkan (PAY_AKTIF)' : 'Pembayaran di halaman kelas tidak jalan', 'lmsset'],
      ['s.id', !!k.sid, 'Link pendek otomatis di Operasional tidak jalan', 'lmsset'],
      ['Login Google peserta', !!k.google, 'Peserta tidak bisa daftar/masuk pakai Google', 'lmsset'],
      ['Kuota email', k.emailKuota < 0 || k.emailKuota > 20, `Sisa kuota email hari ini ${k.emailKuota}`, ''],
      ...(k.meta === null ? [] : [['Meta Pixel & CAPI', !!k.meta && !k.metaTes, k.meta ? 'Masih mode tes (META_TEST_CODE terisi): event belum masuk data iklan' : 'Pixel ID/token belum diisi: Purchase dari server tidak terkirim ke Meta', 'meta']]),
      ...(k.daftarAt === null ? [] : [['Pendaftar otomatis', !!k.daftarAt && Date.now() - new Date(k.daftarAt) < 36 * 3600e3, k.daftarAt ? 'Sinkron terakhir ' + fmtD(k.daftarAt) : 'Belum pernah sinkron', 'daftar']]),
    ] : []),
    ['Instagram', false, 'Belum ada koneksi Instagram: upload postingan masih manual (slide & caption disiapkan Claude)', 'info'],
    ['Claude terjadwal', !!(an || kemarin), an ? '' : 'Belum menyusun Daily Task hari ini (jadwal tiap pagi)', 'info'],
  ];
  const bad = L.filter(x => !x[1]);
  host.hidden = false; host.className = 'corekon' + (bad.length > 1 ? ' warn' : '');
  host.innerHTML = `<details ${store.get('pkt-kon-open', false) ? 'open' : ''} id="konD"><summary><b>🔌 Status koneksi otomasi</b> · ${bad.length ? `<span class="kon-bad">${bad.length} belum tersambung: ${bad.map(x => esc(x[0])).join(', ')}</span>` : '<span class="kon-ok">semua tersambung</span>'}</summary>
    <div class="kon-l">${L.map(([n, ok2, ket, aksi]) => `<div class="kon-i ${ok2 ? 'ok' : 'no'}"><b>${ok2 ? '✓' : '✕'} ${esc(n)}</b><span>${ok2 ? 'Tersambung' : esc(ket)}</span>${!ok2 && aksi === 'lms' ? '<button class="btn soft xs" data-dt="konlms">Hubungkan</button>' : !ok2 && aksi === 'lmsset' ? '<a class="btn ghost xs" href="#lms">Atur di LMS › Pengaturan</a>' : !ok2 && aksi === 'set' ? '<button class="btn soft xs" data-dt="konset">Pengaturan</button>' : !ok2 && aksi === 'meta' ? '<a class="btn ghost xs" href="#daftar">Marketing › Pendaftar › Pelacakan Meta</a>' : !ok2 && aksi === 'daftar' ? '<a class="btn ghost xs" href="#daftar">Buka Pendaftar</a>' : ''}</div>`).join('')}</div></details>`;
};
document.addEventListener('toggle', e => { if (e.target.id === 'konD') store.set('pkt-kon-open', e.target.open); if (e.target.matches && e.target.matches('details[data-dtx]')) { const id = e.target.dataset.dtx; if (e.target.open) DT.open.add(id); else DT.open.delete(id); } }, true);

/* ===================== EVENT ===================== */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-dt]'); if (!t) return;
  const [a, v] = t.dataset.dt.split(/:(.*)/s);
  if (a === 'go') { const task = S.coreTask.find(x => x.id === v), c = task && S.classes.find(x => x.id === task.kelasId); if (c && typeof OPS !== 'undefined' && hj(task).go === 'ops') { OPS.cid = c.id; const k = String((hj(task).input || {}).aksi || '').split(':')[1]; if (k) OPS.sel = k; } return; }
  e.preventDefault();
  if (a === 'tog') return tandai(v);
  if (a === 'save') return simpanInput(v);
  if (a === 'apply') { const task = S.coreTask.find(x => x.id === v); if (!task) return; const h = hj(task); return terapkan(task, (h.input || {}).nilai || '').then(ke => { h.input.terapkan = ke ? 'ok' : 'catat'; h.input.ke = ke; task.harian = JSON.stringify(h); return api.save('coreTask', task); }).then(() => { toast('Input diterapkan'); renderDailyTask(); }).catch(er => toast(er.message, 'err')); }
  if (a === 'copy') { const task = S.coreTask.find(x => x.id === v); const tx = (hj(task).claude || {}).teks || ''; return navigator.clipboard.writeText(tx).then(() => toast('Disalin'), () => toast('Gagal menyalin', 'err')); }
  if (a === 'susun') return susun(false);
  if (a === 'add') return tambah();
  if (a === 'wa') return openWA();
  if (a === 'team') return openTeam();
  if (a === 'kal') { const b = document.querySelector('#coreTabs [data-ctab="kal"]'); if (b) b.click(); return; }
  if (a === 'list') { const b = document.querySelector('#coreTabs [data-ctab="daily"]'); if (b) b.click(); return; }
  if (a === 'bln') { const T = today0(), b = DT.bulan || new Date(T.getFullYear(), T.getMonth(), 1); DT.bulan = +v === 0 ? null : new Date(b.getFullYear(), b.getMonth() + +v, 1); return renderKalTab(); }
  if (a === 'hari') { DT.hari = v; return renderKalTab(); }
  if (a === 'sel') { DT.sel = v; return renderDailyTask(); }
  if (a === 'prio') { DT.prio = v; return renderDailyTask(); }
  if (a === 'konlms') return typeof lmsConnect === 'function' && lmsConnect(() => { KON.data = null; renderKon(); });
  if (a === 'konset') return typeof openSettings === 'function' ? openSettings() : $('#setBtn') && $('#setBtn').click();
});

/* ===================== GAYA ===================== */
const css = document.createElement('style');
css.textContent = `
.coretabs{display:flex!important;flex-wrap:wrap;gap:8px;background:linear-gradient(135deg,#EEF2FF,#F5F3FF);border:1.5px solid #C7D2FE;border-radius:20px;padding:8px;margin-top:16px!important;box-shadow:0 6px 18px rgba(37,99,235,.10);position:sticky;top:76px;z-index:20}
.coretabs button{display:inline-flex!important;align-items:center;gap:7px;padding:11px 16px!important;border-radius:14px!important;font-size:14px!important;font-weight:800!important;color:#1E3A8A!important;background:#fff!important;border:1.5px solid transparent!important;box-shadow:0 1px 2px rgba(15,23,42,.06);transition:transform .12s,box-shadow .12s}
.coretabs button:hover{transform:translateY(-1px);box-shadow:0 4px 12px rgba(37,99,235,.15)}
.coretabs button[aria-pressed="true"]{background:linear-gradient(135deg,#2563EB,#7C3AED)!important;color:#fff!important;box-shadow:0 6px 16px rgba(79,70,229,.35)}
.coretabs .cti{font-size:16px}.coretabs button b{background:#E0E7FF!important;color:#1E3A8A!important}.coretabs button[aria-pressed="true"] b{background:rgba(255,255,255,.25)!important;color:#fff!important}
.coretabs .ctl{font-style:normal;background:#E11D48;color:#fff;border-radius:99px;padding:1px 7px;font-size:11px;font-weight:800;animation:offBlink 1.6s ease-in-out infinite}
.dt.late{border-left:5px solid #E11D48;background:#FFF5F6;box-shadow:0 0 0 1px #FECDD3}@keyframes dtBlink{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(225,29,72,.55)}50%{opacity:.55;box-shadow:0 0 0 6px rgba(225,29,72,0)}}
.dt-topw{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px}.dt-topw small{font-size:11px;font-weight:700;color:#BE123C}
.dt-tl{display:inline-flex;align-items:center;gap:4px;background:#E11D48;color:#fff;font-size:12px;font-weight:900;letter-spacing:.03em;border-radius:99px;padding:4px 11px;animation:dtBlink 1.1s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.dt-tl{animation:none}}
.dt-latebar b{animation:dtBlink 1.4s ease-in-out infinite;display:inline-block;border-radius:6px}
.dt-top{display:inline-block;background:#FFE4E6;color:#BE123C;border:1.5px solid #E11D48;font-size:11px;font-weight:900;letter-spacing:.04em;border-radius:8px;padding:3px 9px}.dt-top small{font-weight:600;opacity:.85}
.dt-latebar{margin-top:10px;background:#FFF1F2;border:1.5px solid #FDA4AF;color:#9F1239;border-radius:14px;padding:10px 14px;font-size:13px}.dt-latebar span{display:block;font-size:12px;margin-top:2px;color:#BE123C}
.dt-libur{margin-top:10px;background:#F0FDF4;border:1px solid #BBF7D0;color:#166534;border-radius:14px;padding:10px 14px;font-size:13px}
.dt-kk{display:inline-block;margin-left:8px;font-size:11px;font-weight:700;color:var(--ink3);background:var(--bg2);border-radius:6px;padding:1px 6px}
.kal-h.lb{color:#B45309}.kal-c.lb{background:#FFFBEB}.kal-c span small{font-size:9.5px;color:#B45309;font-weight:700}.kal-c b.ok{color:var(--ok)}.kal-c b.tl{color:#E11D48}.kal-c em{font-style:normal;font-size:10.5px;color:var(--ink3)}
.kts{display:grid;gap:6px;margin:4px 0 10px}.kt{display:grid;grid-template-columns:120px 1fr auto;gap:8px;align-items:center;font-size:12px}.kt span{font-weight:800;color:var(--c)}.kt i{height:8px;border-radius:99px;background:var(--bg2);overflow:hidden}.kt i b{display:block;height:100%;background:var(--c)}.kt em{font-style:normal;color:var(--ink3);white-space:nowrap}
.kal-x{display:flex;flex-direction:column;gap:4px;font-size:12.5px;margin-bottom:8px}.kal-x span{background:var(--bg2);border-radius:8px;padding:5px 9px}
.kal-p li.ok{color:var(--ink3)}.kal-p li.tl{color:#BE123C}.kal-ak{opacity:.9}
.corekon{margin-top:10px;border:1px solid var(--line);background:#fff;border-radius:16px;padding:9px 14px;font-size:12.5px}.corekon.warn{border-color:#F6C77E;background:#FFFBF2}
.corekon summary{cursor:pointer;list-style:none}.corekon summary::-webkit-details-marker{display:none}.kon-bad{color:#B45309;font-weight:700}.kon-ok{color:var(--ok);font-weight:700}
.kon-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px;margin-top:10px}.kon-i{border:1px solid var(--line);border-radius:12px;padding:9px 11px;display:flex;flex-direction:column;gap:4px;background:#fff}.kon-i b{font-size:12.5px}.kon-i.ok b{color:var(--ok)}.kon-i.no b{color:#C2410C}.kon-i span{color:var(--ink2);font-size:12px}.kon-i .btn{align-self:flex-start}
.dt-head{margin-top:14px;padding:16px 18px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center}.dt-head small{font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--blue-d)}.dt-head h3{margin:2px 0 2px;font-size:19px}.dt-head p{font-size:12.5px;color:var(--ink2);margin:0 0 6px}
.dt-hb{display:flex;gap:8px;flex-wrap:wrap}
.dt-an{margin-top:10px;background:#FFF6F1;border:1px solid #F7C9B3;border-radius:14px;padding:10px 14px;font-size:13px;white-space:pre-wrap}.dt-an b{display:block;color:#B4532A;margin-bottom:3px}
.dt-team{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:10px}.dt-tc{border:1px solid var(--line);border-left:4px solid var(--c);border-radius:14px;background:#fff;padding:9px 12px;display:flex;flex-direction:column;gap:2px}.dt-tc span{font-size:11.5px;font-weight:800;color:var(--c)}.dt-tc b{font-size:13.5px}.dt-tc b i{color:var(--ink3);font-weight:500}.dt-tc em{font-style:normal;font-size:11.5px;color:var(--ink3)}
.dt-bar{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:14px 0 8px}.dt-bar .seg button{font-size:12px}
.dt-g{margin-bottom:14px}.dt-gh{display:flex;align-items:center;gap:10px;padding:6px 2px;border-bottom:1px solid var(--line);margin-bottom:8px}.dt-gh small{color:var(--ink3);font-size:12px}.dt-gh em{margin-left:auto;font-style:normal;font-weight:800;color:var(--ink3);font-size:12px}.dt-kos{font-size:12.5px;margin:4px 2px 10px}
.dt{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:start;background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin-bottom:8px;box-shadow:var(--shadow-s)}.dt.wajib{border-left:4px solid #E11D48}.dt.done{opacity:.6}.dt.done .dt-t b{text-decoration:line-through}
.dt-ck{width:24px;height:24px;border-radius:8px;border:2px solid var(--line2);background:#fff;font-weight:900;color:#fff;display:grid;place-items:center;cursor:pointer;margin-top:1px}.dt.done .dt-ck{background:var(--ok);border-color:var(--ok)}
.dt-t{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.dt-t b{font-size:14px;margin-right:2px}.dt-pr{font-size:10.5px;font-weight:800;border-radius:99px;padding:2px 8px}.dt-pr.w{background:#FFE4E6;color:#BE123C}.dt-pr.o{background:var(--bg2);color:var(--ink3)}
.dt-kl{font-size:11px;font-weight:700;background:var(--blue-l);color:var(--blue-d);border-radius:99px;padding:2px 8px}.dt-cl{font-size:11px;font-weight:700;background:#FFF1EB;color:#B4532A;border-radius:99px;padding:2px 8px}.dt-cl.siap{background:#B4532A;color:#fff}
.dt-d{font-size:12.5px;color:var(--ink2);margin:4px 0 0}
.dt-x{margin-top:6px}.dt-x summary{cursor:pointer;font-size:12.5px;font-weight:700;color:var(--blue-d);list-style:none}.dt-x summary:before{content:'▸ '}.dt-x[open] summary:before{content:'▾ '}
.dt-io{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.dt-io>div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg2)}.dt-io h5{margin:0 0 6px;font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink3)}
.dt-in label{display:block;font-size:12.5px;font-weight:700;margin-bottom:5px}.dt-f{width:100%;border:1.5px solid var(--line2);border-radius:10px;padding:8px 10px;font:13px var(--f);background:#fff}textarea.dt-f{resize:vertical}
.dt-ac{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:7px}.dt-ok{display:block;margin-top:6px;color:var(--ok);font-weight:600}.dt-wait{display:block;margin-top:6px;color:#B45309;font-weight:600}
.dt-cw{background:#FFFBF8!important}.dt-ct{white-space:pre-wrap;font-size:12.5px;background:#fff;border:1px solid #F3D9CB;border-radius:10px;padding:8px 10px;max-height:220px;overflow:auto}.dt-lk{margin:6px 0 0 18px;padding:0;font-size:12px;color:var(--ink2);display:grid;gap:2px}
.dt-pic .av{white-space:nowrap}
@media(max-width:760px){.dt-io{grid-template-columns:1fr}.dt{grid-template-columns:auto 1fr}.dt-pic{grid-column:2}}
.kal{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:12px;margin-top:12px}.kal-g{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px}
.kal-h{font-size:11px;font-weight:800;color:var(--ink3);text-align:center;padding:2px 0}.kal-c{min-height:64px;border:1px solid var(--line);border-radius:12px;background:#fff;display:flex;flex-direction:column;align-items:flex-start;padding:6px 7px;gap:3px;cursor:pointer;text-align:left}
.kal-c span{font-size:12px;font-weight:700;color:var(--ink2)}.kal-c b{font-size:15px;color:var(--blue-d)}.kal-c i{display:flex;gap:3px}.kal-c u{width:8px;height:8px;border-radius:3px;display:block}.kal-c.lain{opacity:.4}.kal-c.now{border-color:var(--blue);box-shadow:0 0 0 2px var(--blue-l)}.kal-c.sel{background:var(--blue-l)}
.kal-d{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;max-height:560px;overflow:auto}.kal-d h4{margin:0 0 8px}.kal-p{margin-bottom:10px}.kal-p ul{margin:6px 0 0 18px;padding:0;display:grid;gap:3px;font-size:12.5px}.kal-j{font-size:10.5px;font-weight:800;text-transform:uppercase;background:var(--bg2);color:var(--ink3);border-radius:6px;padding:1px 6px;margin-right:6px}.kal-p small{color:var(--ink3)}
@media(max-width:900px){.kal{grid-template-columns:1fr}}
.tm-t{min-width:860px}.tm-t td{padding:6px!important}.tm-in{width:100%;border:1.5px solid var(--line2);border-radius:9px;padding:7px 9px;font:13px var(--f);background:#fff}.tm-t input[type=color]{width:38px;height:32px;border:0;background:none}`;
document.head.appendChild(css);
})();
