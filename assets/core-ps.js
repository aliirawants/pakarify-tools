/* =====================================================================
   CORE HCE · Problem Solving (5 Why + Fishbone → PDCA → task tim)
   ---------------------------------------------------------------------
   Masalah krusial Pakarify dicatat di sini (manual, atau diusulkan Claude terjadwal),
   dianalisis dari semua sisi, lalu rencana PDCA dijadikan task tim yang otomatis muncul
   di Daily Task pada tanggalnya (Core Tasks, Sumber "Problem").
   Penyimpanan: Ops Aset, ID ps-<id>, Kelas ID "ps:*", Jenis "Problem Solving",
   Label = judul, Status = tahap, Catatan = JSON (lihat blank()).
   ===================================================================== */
(function () {
const KAT = [
  {k:'produk', l:'Produk & Materi', ic:'📚', hint:'topik, level, kurikulum, modul, TOR, output peserta'},
  {k:'narasumber', l:'Narasumber', ic:'🎤', hint:'kualitas, komitmen, komunikasi, fee, persiapan'},
  {k:'marketing', l:'Marketing & Iklan', ic:'📣', hint:'targeting, CPR, budget, waktu promosi, channel'},
  {k:'konten', l:'Konten & Design', ic:'🎨', hint:'halaman kelas, konten IG, visual, copywriting, trust'},
  {k:'operasional', l:'Operasional & Teknologi', ic:'⚙️', hint:'LMS, Zoom, grup WA, form, alur daftar & bayar'},
  {k:'harga', l:'Harga & Finance', ic:'💰', hint:'harga paket, diskon, BEP, cashflow, fee'},
];
const TAHAP = ['Usulan Claude', 'Baru', 'Dianalisis', 'Dijalankan', 'Dicek', 'Selesai'];
const TAHAP_C = {'Usulan Claude':'#B4532A', Baru:'#64748B', Dianalisis:'#2563EB', Dijalankan:'#7C3AED', Dicek:'#D9930B', Selesai:'#16A34A'};
const DAMPAK = ['Tinggi', 'Sedang', 'Rendah'];
const pj = (s, d) => { try { return s ? JSON.parse(s) : d; } catch (_) { return d; } };
const PS = {id:'', f:'aktif', teori:store.get('pkt-ps-teori', true)};
const admin = () => !CORE.team;
const rows = () => S.opsAset.filter(r => r.kelas === 'ps:*' && r.jenis === 'Problem Solving');
const blank = () => ({judul:'', gejala:'', data:'', dampak:'Tinggi', kelasId:'', sumber:'manual', dibuat:new Date().toISOString(), oleh:coreMe(), why:['', '', '', '', ''], akar:'', fishbone:Object.fromEntries(KAT.map(k => [k.k, []])), plan:[], check:{indikator:'', hasil:'', status:''}, act:{keputusan:'', sop:false}, catatan:''});
const dataOf = r => { const d = Object.assign(blank(), pj(r && r.catatan, {})); d.why = [...(d.why || []), '', '', '', '', ''].slice(0, 5); KAT.forEach(k => { if (!Array.isArray(d.fishbone[k.k])) d.fishbone[k.k] = []; }); return d; };
const tahapOf = r => r.status && TAHAP.includes(r.status) ? r.status : 'Baru';
const timL = k => ((window.CHKAPI && CHKAPI.TIM) || []).find(t => t.k === k) || {l:k, ic:'', warna:'#8795AF'};
const teamOf = tim => (window.TEAM_LIST || []).filter(m => m.aktif !== false && (!tim || m.tim === tim));
const taskOf = (id, n) => S.coreTask.find(t => t.id === `ps-${id}-${n}`);
window.psCount = () => rows().filter(r => tahapOf(r) !== 'Selesai').length;

async function simpan(r, d, tahap, msg) {
  if (!admin()) return toast('Mode tim hanya bisa melihat. Minta Ali mengubah.', 'info');
  const row = r || {id:uid('ps'), kelas:'ps:*', jenis:'Problem Solving', link:'', paket:'', dibuat:new Date().toISOString()};
  row.label = d.judul || 'Masalah tanpa judul'; row.status = tahap || tahapOf(row); row.catatan = JSON.stringify(d);
  const i = S.opsAset.findIndex(x => x.id === row.id); if (i < 0) S.opsAset.push(row); else S.opsAset[i] = row;
  try { await api.save('opsAset', row); if (msg) toast(msg); } catch (e) { toast('Gagal menyimpan: ' + e.message, 'err'); }
  return row;
}

/* ---------- teori ---------- */
const TEORI = `<div class="ps-teori">
  <div class="ps-tc"><h4>❓ 5 Why</h4><p>Tanya "kenapa?" berulang (biasanya 5 kali) sampai ketemu <b>akar masalah</b> yang bisa diubah tim, bukan sekadar gejala.</p>
    <ol class="ps-ex"><li>Pendaftar kelas GEE rendah. <i>Kenapa?</i></li><li>Klik iklan banyak tapi sedikit yang daftar. <i>Kenapa?</i></li><li>Orang ragu setelah buka halaman kelas. <i>Kenapa?</i></li><li>Output peserta & profil narasumber kurang meyakinkan. <i>Kenapa?</i></li><li>Halaman tayang sebelum gambar hasil kerja & testimoni siap.</li></ol>
    <p class="ps-akar">Akar: belum ada standar "halaman siap tayang". Jangan berhenti di "iklan kurang bagus".</p></div>
  <div class="ps-tc"><h4>🐟 Fishbone (Ishikawa)</h4><p>Petakan semua kemungkinan penyebab dari 6 sisi Pakarify supaya tidak ada yang terlewat, lalu pilih yang paling berpengaruh untuk 5 Why.</p>
    <div class="ps-mini">${KAT.map(k => `<span>${k.ic} <b>${k.l}</b><small>${k.hint}</small></span>`).join('')}</div></div>
  <div class="ps-tc"><h4>🔁 PDCA → Daily Task</h4><ul class="ps-pdca"><li><b>Plan</b> aksi perbaikan dari akar masalah: siapa, tim apa, mulai kapan, indikatornya apa.</li><li><b>Do</b> klik "Jadikan task tim": aksi masuk Task &amp; MoM dan muncul di Daily Task pada tanggalnya.</li><li><b>Check</b> bandingkan hasil dengan indikator (data CPR, pendaftar, report kelas).</li><li><b>Act</b> kalau berhasil jadikan standar/SOP; kalau belum, ulangi PDCA dengan rencana baru.</li></ul></div>
  <div class="ps-tc ps-how"><h4>⚙️ Alur semi otomatis</h4><ol><li>Tulis masalah (atau Claude mengusulkan masalah krusial tiap pagi kerja).</li><li>Klik <b>Salin prompt analisis</b> → tempel di Claude/ChatGPT. Prompt sudah memuat data kelas, angka iklan & pendaftar.</li><li>Klik <b>Tempel hasil</b> → 5 Why, Fishbone & rencana PDCA terisi.</li><li>Cek & edit, lalu <b>Jadikan task tim</b>.</li><li>Isi Check & Act setelah aksi selesai.</li></ol></div>
</div>`;

/* ---------- daftar ---------- */
function kartu(r) {
  const d = dataOf(r), t = tahapOf(r), c = S.classes.find(x => x.id === d.kelasId), T = d.plan.map((p, n) => taskOf(r.id.replace(/^ps-?/, ''), n)).filter(Boolean), dn = T.filter(x => x.status === 'Closed').length;
  return `<button class="ps-k" data-ps="buka:${r.id}"><div class="ps-kt"><span class="ps-th" style="--c:${TAHAP_C[t]}">${t}</span><span class="ps-dp ${d.dampak}">${d.dampak}</span>${d.sumber === 'claude' ? '<span class="ps-cl">🤖 dari Claude</span>' : ''}</div>
    <b>${esc(d.judul || 'Masalah tanpa judul')}</b><p>${esc((d.akar ? 'Akar: ' + d.akar : d.gejala || '').slice(0, 150))}</p>
    <div class="ps-km">${c ? `<span>${esc(c.judul.replace(/^Masterclass\s*/i, '').slice(0, 30))}</span>` : ''}${d.plan.length ? `<span>PDCA ${dn}/${d.plan.length} task selesai</span>` : '<span>Belum ada rencana</span>'}<span>${fmtD(d.dibuat)}</span></div></button>`;
}
window.renderPs = function () {
  if (window.coreTabBadge) coreTabBadge();
  const host = $('#corePsPane'); if (!host || host.hidden) return;
  const R = rows(), cur = PS.id && R.find(r => r.id === PS.id);
  if (cur) return detail(host, cur);
  const L = R.filter(r => PS.f === 'semua' || (PS.f === 'aktif' ? tahapOf(r) !== 'Selesai' : tahapOf(r) === 'Selesai')).sort((a, b) => TAHAP.indexOf(tahapOf(a)) - TAHAP.indexOf(tahapOf(b)) || String(b.dibuat).localeCompare(String(a.dibuat)));
  host.innerHTML = `<div class="card dt-head"><div><small>PROBLEM SOLVING</small><h3>Masalah krusial Pakarify</h3><p>Analisis dengan 5 Why &amp; Fishbone dari semua sisi, lalu jalankan perbaikan lewat PDCA. Aksi PDCA otomatis jadi task tim di Daily Task.</p></div>
    <div class="dt-hb"><button class="btn ghost sm" data-ps="teori">${PS.teori ? 'Sembunyikan teori' : '📘 Teori 5 Why & Fishbone'}</button>${admin() ? '<button class="btn pri sm" data-ps="baru">+ Masalah baru</button>' : ''}</div></div>
  ${PS.teori ? TEORI : ''}
  <div class="dt-bar"><div class="seg">${[['aktif', 'Aktif'], ['selesai', 'Selesai'], ['semua', 'Semua']].map(([k, l]) => `<button data-ps="f:${k}" aria-pressed="${PS.f === k}">${l}<b>${R.filter(r => k === 'semua' || (k === 'aktif' ? tahapOf(r) !== 'Selesai' : tahapOf(r) === 'Selesai')).length}</b></button>`).join('')}</div>
    <div class="ps-step">${TAHAP.map(t => `<span style="--c:${TAHAP_C[t]}">${t} <b>${R.filter(r => tahapOf(r) === t).length}</b></span>`).join('<i>›</i>')}</div></div>
  <div class="ps-list">${L.map(kartu).join('') || `<div class="card empty"><h4>Belum ada masalah ${PS.f === 'selesai' ? 'yang selesai' : 'aktif'}</h4><p>Catat masalah krusial (mis. "Pendaftar kelas X jauh di bawah target") atau tunggu usulan Claude di pagi hari kerja.</p></div>`}</div>`;
};

/* ---------- detail ---------- */
function detail(host, r) {
  const d = dataOf(r), t = tahapOf(r), ro = admin() ? '' : 'disabled', kid = r.id.replace(/^ps-?/, '');
  const kelas = (window.CHKAPI ? CHKAPI.chkClasses(true) : []).map(x => x.c).concat(S.classes.filter(c => !/^fix$/i.test(c.progress || ''))).filter((c, i, a) => a.findIndex(z => z.id === c.id) === i);
  const T = d.plan.map((p, n) => taskOf(kid, n));
  const fish = KAT.map((k, i) => `<div class="fb-b ${i % 2 ? 'bawah' : 'atas'}"><h5>${k.ic} ${k.l}</h5><ul>${(d.fishbone[k.k] || []).map(x => `<li>${esc(x)}</li>`).join('') || '<li class="muted">—</li>'}</ul></div>`).join('');
  host.innerHTML = `<div class="card dt-head ps-dh"><div><button class="btn ghost xs" data-ps="tutup">← Semua masalah</button><h3 style="margin-top:6px">${esc(d.judul || 'Masalah baru')}</h3>
      <div class="ps-step">${TAHAP.map(x => `<button data-ps="tahap:${x}" ${ro} class="${x === t ? 'on' : ''}" style="--c:${TAHAP_C[x]}">${x}</button>`).join('<i>›</i>')}</div></div>
    <div class="dt-hb">${admin() ? `<button class="btn sec sm" data-ps="prompt">🤖 Salin prompt analisis</button><button class="btn sec sm" data-ps="tempel">Tempel hasil</button><button class="btn pri sm" data-ps="simpan">Simpan</button>` : ''}</div></div>
  ${d.sumber === 'claude' && t === 'Usulan Claude' ? `<div class="dt-an"><b>🤖 Diusulkan Claude</b><div>${esc(d.catatan || 'Claude menemukan pola ini dari data. Cek analisisnya, ubah tahap ke "Dianalisis" kalau setuju, lalu jadikan task tim.')}</div></div>` : ''}
  <div class="ps-sec"><h4>1 · Masalah</h4><div class="ps-g2">
    <div class="fld"><label>Judul masalah</label><input id="psJ" ${ro} value="${esc(d.judul)}" placeholder="mis. Pendaftar Masterclass GEE baru 30% target di H-7"></div>
    <div class="frow"><div class="fld"><label>Dampak</label><select id="psD" class="sel" ${ro}>${DAMPAK.map(x => `<option ${x === d.dampak ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <div class="fld"><label>Kelas terkait</label><select id="psK" class="sel" ${ro}><option value="">— umum —</option>${kelas.map(c => `<option value="${c.id}" ${c.id === d.kelasId ? 'selected' : ''}>${esc(c.judul.replace(/^Masterclass\s*/i, '').slice(0, 50))}</option>`).join('')}</select></div></div>
    <div class="fld"><label>Gejala / apa yang terjadi</label><textarea id="psG" ${ro} rows="3">${esc(d.gejala)}</textarea></div>
    <div class="fld"><label>Data / bukti (angka, link, screenshot)</label><textarea id="psB" ${ro} rows="3">${esc(d.data)}</textarea></div></div></div>
  <div class="ps-sec"><h4>2 · 5 Why <small>cari akar masalah, bukan gejala</small></h4><div class="ps-why">${d.why.map((w, n) => `<div><span>Kenapa ${n + 1}?</span><input data-why="${n}" ${ro} value="${esc(w)}" placeholder="${n === 0 ? 'Kenapa masalah ini terjadi?' : 'Kenapa jawaban sebelumnya terjadi?'}"></div>`).join('')}
    <div class="ps-akr"><span>🎯 Akar masalah</span><input id="psA" ${ro} value="${esc(d.akar)}" placeholder="Penyebab paling dasar yang bisa diubah tim"></div></div></div>
  <div class="ps-sec"><h4>3 · Fishbone <small>kemungkinan penyebab dari 6 sisi</small></h4>
    <div class="fb"><div class="fb-sp"></div>${fish}<div class="fb-hd">${esc(d.judul || 'Masalah')}</div></div>
    ${admin() ? `<details class="ps-ed"><summary>Edit penyebab per sisi</summary><div class="ps-g3">${KAT.map(k => `<div class="fld"><label>${k.ic} ${k.l}</label><textarea data-fb="${k.k}" rows="3" placeholder="${esc(k.hint)} (satu per baris)">${esc((d.fishbone[k.k] || []).join('\n'))}</textarea></div>`).join('')}</div></details>` : ''}</div>
  <div class="ps-sec"><h4>4 · PDCA</h4>
    <div class="ps-pd"><div class="ps-p"><h5>P · Plan <small>aksi perbaikan → task tim</small></h5>
      <div class="xscroll"><table class="ct ps-t"><thead><tr><th>Aksi</th><th>Tim</th><th>PIC</th><th>Due</th><th>Indikator</th><th>Task</th><th></th></tr></thead><tbody>${d.plan.map((p, n) => { const tk = T[n]; return `<tr data-pl="${n}"><td><input data-pf="aksi" ${ro} value="${esc(p.aksi || '')}" placeholder="Aksi spesifik"></td>
        <td><select data-pf="tim" ${ro}>${((window.CHKAPI && CHKAPI.TIM) || []).map(x => `<option value="${x.k}" ${x.k === p.tim ? 'selected' : ''}>${x.ic} ${x.l}</option>`).join('')}</select></td>
        <td><select data-pf="pic" ${ro}><option value="">otomatis</option>${teamOf().map(m => `<option value="${m.key}" ${m.key === p.pic ? 'selected' : ''}>${esc(m.nama)}</option>`).join('')}<option value="claude@anthropic.com" ${p.pic === 'claude@anthropic.com' ? 'selected' : ''}>Claude</option></select></td>
        <td><input type="date" data-pf="mulai" ${ro} value="${esc(p.mulai || '')}"></td><td><input data-pf="indikator" ${ro} value="${esc(p.indikator || '')}" placeholder="Ukuran berhasil"></td>
        <td>${tk ? `<span class="ps-tk ${tk.status === 'Closed' ? 'ok' : ''}">${tk.status === 'Closed' ? '✓ selesai' : esc(tk.status)}</span>` : '<span class="muted">belum</span>'}</td><td>${admin() && !tk ? `<button class="btn ghost xs" data-ps="hapusp:${n}">✕</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="7" class="muted" style="padding:12px">Belum ada aksi. Tambah manual atau tempel hasil analisis.</td></tr>'}</tbody></table></div>
      ${admin() ? `<div class="dt-ac"><button class="btn soft xs" data-ps="tambahp">+ Aksi</button><button class="btn pri xs" data-ps="jadikan">Jadikan task tim →</button></div>` : ''}</div>
    <div class="ps-p"><h5>D · Do <small>progres otomatis dari task</small></h5>${T.filter(Boolean).length ? `<div class="ck-bar"><i style="width:${Math.round(T.filter(x => x && x.status === 'Closed').length * 100 / Math.max(1, T.filter(Boolean).length))}%"></i></div><p class="muted" style="font-size:12.5px">${T.filter(x => x && x.status === 'Closed').length}/${T.filter(Boolean).length} aksi selesai · muncul di Daily Task pada tanggal due-nya (lewat due → Top Priority merah).</p>` : '<p class="muted" style="font-size:12.5px">Belum ada task. Klik "Jadikan task tim".</p>'}</div>
    <div class="ps-p"><h5>C · Check</h5><div class="fld"><label>Indikator & target</label><input id="psCi" ${ro} value="${esc(d.check.indikator)}" placeholder="mis. Pendaftar lunas ≥ 20 sebelum H-1"></div><div class="fld"><label>Hasil aktual</label><textarea id="psCh" ${ro} rows="2">${esc(d.check.hasil)}</textarea></div>
      <div class="fld"><label>Berhasil?</label><select id="psCs" class="sel" ${ro}>${['', 'Ya', 'Sebagian', 'Belum'].map(x => `<option ${x === d.check.status ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
    <div class="ps-p"><h5>A · Act</h5><div class="fld"><label>Keputusan / standar baru</label><textarea id="psAk" ${ro} rows="3" placeholder="Kalau berhasil: jadikan SOP/checklist. Kalau belum: rencana PDCA berikutnya.">${esc(d.act.keputusan)}</textarea></div>
      <label style="display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600"><input type="checkbox" id="psSop" ${ro} ${d.act.sop ? 'checked' : ''}> Jadikan item template Checklist Kelas (semua kelas)</label></div></div></div>
  ${admin() ? `<div class="dt-ac" style="justify-content:space-between;margin-top:6px"><button class="btn ghost sm" data-ps="hapus" style="color:var(--bad)">Hapus masalah</button><button class="btn pri sm" data-ps="simpan">Simpan</button></div>` : ''}`;
}
function baca(r) {
  const d = dataOf(r);
  d.judul = $('#psJ').value.trim(); d.dampak = $('#psD').value; d.kelasId = $('#psK').value; d.gejala = $('#psG').value.trim(); d.data = $('#psB').value.trim();
  d.why = $$('[data-why]').map(i => i.value.trim()); d.akar = $('#psA').value.trim();
  $$('[data-fb]').forEach(x => { d.fishbone[x.dataset.fb] = x.value.split('\n').map(z => z.trim()).filter(Boolean); });
  d.plan = $$('[data-pl]').map(tr => { const o = {...(d.plan[+tr.dataset.pl] || {})}; tr.querySelectorAll('[data-pf]').forEach(el => { o[el.dataset.pf] = el.value.trim(); }); return o; });
  d.check = {indikator:$('#psCi').value.trim(), hasil:$('#psCh').value.trim(), status:$('#psCs').value}; d.act = {keputusan:$('#psAk').value.trim(), sop:$('#psSop').checked};
  return d;
}

/* ---------- prompt & tempel hasil ---------- */
function prompt(r) {
  const d = baca(r), c = S.classes.find(x => x.id === d.kelasId);
  let ctx = '';
  if (c) {
    const ph = typeof phases === 'function' ? phases(c) : null, st = window.CHKAPI ? CHKAPI.stats(c, CHKAPI.dataOf(c.id)) : null;
    const cpr = S.cpr.filter(x => normJudul(x.kelas) === normJudul(c.judul)).sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)))[0];
    const daf = (S.daftar || []).filter(x => x.kelasId === c.id), lunas = daf.filter(x => /sudah|lunas|paid/i.test(x.status || '')).length;
    const rep = pj((S.opsAset.find(x => x.kelas === c.id && x.jenis === 'report') || {}).catatan, {});
    ctx = `DATA KELAS
- Judul: ${c.judul}
- Narasumber: ${c.pembicara || '-'} · Kategori: ${c.kategori || '-'} · Progress: ${c.progress || '-'}
- Jadwal: ${torTanggal(c)}${ph ? ` (H ${iso(ph.H)})` : ''}
- Checklist: ${st ? `${st.done}/${st.total} selesai, ${st.late} telat` : '-'}
- Pendaftar: ${daf.length} (lunas ${lunas})${cpr ? `\n- CPR terkini Rp${cpr.last || '-'} vs target Rp${cpr.target || '-'}, spend Rp${cpr.spend || '-'}, target peserta ${cpr.targetPeserta || '-'}` : ''}${rep && rep.ringkasan ? `\n- Ringkasan masukan peserta: ${String(rep.ringkasan.teks).slice(0, 900)}` : ''}\n`;
  }
  return `Kamu konsultan perbaikan proses untuk Pakarify (kelas online live via Zoom + e-course; pembeli utama profesional yang bayar sendiri; akuisisi lewat Meta Ads). Analisis masalah berikut dengan 5 Why dan Fishbone dari semua sisi, lalu susun rencana PDCA yang bisa langsung dijalankan tim.

MASALAH
- Judul: ${d.judul || '-'}
- Dampak: ${d.dampak}
- Gejala: ${d.gejala || '-'}
- Data/bukti: ${d.data || '-'}
${ctx}
TIM (tim: anggota)
${((window.CHKAPI && CHKAPI.TIM) || []).map(t => `- ${t.k} (${t.l}): ${teamOf(t.k).map(m => m.nama).join(', ') || '-'}`).join('\n')}

ATURAN
- Bahasa Indonesia, lugas. Hanya pakai data di atas; tandai asumsi sebagai asumsi.
- 5 Why: tiap jawaban menjelaskan jawaban sebelumnya; berhenti di akar yang bisa diubah tim Pakarify sendiri.
- Fishbone: 1–4 kemungkinan penyebab di tiap sisi: produk, narasumber, marketing, konten, operasional, harga.
- Rencana: 3–7 aksi spesifik, tiap aksi satu tim, mulai_hari = berapa hari kerja dari sekarang (0 = hari ini), indikator terukur.

FORMAT JAWABAN: satu blok kode JSON saja:
\`\`\`json
{"why":["…","…","…","…","…"],"akar":"…","fishbone":{"produk":["…"],"narasumber":["…"],"marketing":["…"],"konten":["…"],"operasional":["…"],"harga":["…"]},"plan":[{"aksi":"…","tim":"product|design|marketing|ops","mulai_hari":0,"indikator":"…"}],"check":"indikator keberhasilan utama + target","catatan":"asumsi/risiko singkat"}
\`\`\``;
}
function tempel(r) {
  openModal(`<div class="mh"><div><h3>Tempel hasil analisis</h3><p>Tempel jawaban Claude/ChatGPT (JSON). 5 Why, Fishbone, dan rencana PDCA akan terisi; bisa diedit sebelum disimpan.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
    <div class="mb"><textarea id="psIn" class="ta" style="width:100%;min-height:300px;font:12.5px/1.5 ui-monospace,monospace"></textarea><p id="psOut" class="muted" style="font-size:12.5px"></p></div>
    <div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="psGo">Terapkan</button></div>`);
  $('#psGo').onclick = async () => {
    const raw = $('#psIn').value, m = raw.match(/```(?:json)?\s*([\s\S]*?)```/), txt = (m ? m[1] : raw).trim();
    let o; try { o = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); } catch (e) { $('#psOut').textContent = 'JSON tidak terbaca: ' + e.message; return; }
    const d = baca(r);
    if (Array.isArray(o.why)) d.why = [...o.why.map(String), '', '', '', '', ''].slice(0, 5);
    if (o.akar) d.akar = String(o.akar);
    if (o.fishbone && typeof o.fishbone === 'object') KAT.forEach(k => { if (Array.isArray(o.fishbone[k.k])) d.fishbone[k.k] = o.fishbone[k.k].map(String).filter(Boolean); });
    if (Array.isArray(o.plan)) { const lama = d.plan.filter((p, n) => taskOf(r.id.replace(/^ps-?/, ''), n)); d.plan = lama.concat(o.plan.map(p => ({aksi:String(p.aksi || ''), tim:/^(product|design|marketing|ops)$/.test(p.tim) ? p.tim : 'product', pic:'', mulai:iso(window.CHKAPI ? CHKAPI.addWork(today0(), Math.max(0, +p.mulai_hari || 0)) : today0()), indikator:String(p.indikator || '')}))); }
    if (o.check) d.check.indikator = String(o.check);
    if (o.catatan) d.catatan = String(o.catatan);
    closeModal(); await simpan(r, d, ['Usulan Claude', 'Baru'].includes(tahapOf(r)) ? 'Dianalisis' : tahapOf(r), 'Hasil analisis diterapkan'); renderPs();
  };
}
async function jadikan(r) {
  const d = baca(r), kid = r.id.replace(/^ps-?/, ''), baru = [];
  d.plan.forEach((p, n) => {
    if (!p.aksi || taskOf(kid, n)) return;
    const pic = p.pic || (window.CHKAPI ? CHKAPI.teamPic(p.tim || 'product', 'product') : coreMe());
    baru.push({id:`ps-${kid}-${n}`, kode:nextKode('PS', S.coreTask.concat(baru)), sumber:'Problem', momId:'', judul:p.aksi, deskripsi:`Problem Solving: ${d.judul}${p.indikator ? ' · indikator: ' + p.indikator : ''}`, pic, collab:'', due:p.mulai || iso(today0()), status:'Open', closing:'', updates:'[]', dibuat:new Date().toISOString(), oleh:coreMe(), tim:p.tim || 'product', prioritas:'Wajib', kelasId:d.kelasId,
      harian:JSON.stringify({ref:`ps:${r.id}:${n}`, input:{label:'Hasil / bukti aksi ini', tipe:'teks', aksi:'catat'}, claude:null, go:'core', langkah:p.indikator ? ['Indikator: ' + p.indikator] : [], sumber:'problem'})});
  });
  if (!baru.length) return toast('Semua aksi sudah jadi task (atau aksi masih kosong).', 'info');
  S.coreTask.push(...baru);
  try { await api.bulk('coreTask', baru); await simpan(r, d, 'Dijalankan', `${baru.length} aksi jadi task tim · muncul di Daily Task pada tanggal due-nya`); if (window.ACT) ACT.log({jenis:'problem', ket:`PDCA dijalankan: ${d.judul} (${baru.length} aksi)`, kelas:d.kelasId, ref:'ps:' + r.id + ':do'}); } catch (e) { toast('Gagal membuat task: ' + e.message, 'err'); }
  renderPs(); renderCore();
}

/* ---------- event ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-ps]'); if (!t) return;
  const [a, v] = t.dataset.ps.split(/:(.*)/s), r = PS.id && rows().find(x => x.id === PS.id);
  if (a === 'teori') { PS.teori = !PS.teori; store.set('pkt-ps-teori', PS.teori); return renderPs(); }
  if (a === 'f') { PS.f = v; return renderPs(); }
  if (a === 'buka') { PS.id = v; renderPs(); return $('#corePsPane').scrollIntoView({block:'start'}); }
  if (a === 'tutup') { PS.id = ''; return renderPs(); }
  if (a === 'baru') { const row = await simpan(null, Object.assign(blank(), {judul:'Masalah baru'}), 'Baru'); PS.id = row.id; return renderPs(); }
  if (!r) return;
  if (a === 'simpan') { const d = baca(r); await simpan(r, d, null, 'Problem Solving disimpan'); if (d.act.sop && d.act.keputusan && window.CHKAPI) { /* catat sebagai item template: dibuat manual lewat Checklist › Tambah item › Semua kelas */ } return renderPs(); }
  if (a === 'tahap') { const d = baca(r); await simpan(r, d, v, 'Tahap: ' + v); if (v === 'Selesai' && window.ACT) ACT.log({jenis:'problem', ket:`Masalah selesai: ${d.judul}`, kelas:d.kelasId, ref:'ps:' + r.id + ':selesai'}); return renderPs(); }
  if (a === 'tambahp') { const d = baca(r); d.plan.push({aksi:'', tim:'product', pic:'', mulai:iso(today0()), indikator:''}); await simpan(r, d); return renderPs(); }
  if (a === 'hapusp') { const d = baca(r); d.plan.splice(+v, 1); await simpan(r, d); return renderPs(); }
  if (a === 'jadikan') return jadikan(r);
  if (a === 'prompt') { const txt = prompt(r); try { await navigator.clipboard.writeText(txt); toast('Prompt analisis disalin. Tempel di Claude/ChatGPT, lalu klik "Tempel hasil".'); } catch (_) { openModal(`<div class="mh"><div><h3>Salin manual</h3></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div><div class="mb"><textarea class="ta" style="width:100%;min-height:340px" readonly>${esc(txt)}</textarea></div>`); } return; }
  if (a === 'tempel') return tempel(r);
  if (a === 'hapus') { if (!confirm('Hapus masalah ini? Task yang sudah dibuat tetap ada di Task & MoM.')) return; const i = S.opsAset.findIndex(x => x.id === r.id); S.opsAset.splice(i, 1); PS.id = ''; renderPs(); try { await api.remove('opsAset', r.id); toast('Masalah dihapus', 'info'); } catch (er) { toast(er.message, 'err'); } }
});

/* ---------- gaya ---------- */
const css = document.createElement('style');
css.textContent = `
.ps-teori{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;margin-top:10px}.ps-tc{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;font-size:13px}.ps-tc h4{margin:0 0 6px;font-size:14px;color:#1E3A8A}.ps-tc p{margin:0 0 6px;color:var(--ink2)}
.ps-ex{margin:6px 0;padding-left:18px;display:grid;gap:2px;font-size:12.5px}.ps-ex i{color:#B45309;font-style:normal;font-weight:700}.ps-akar{background:#FFF7ED;border-radius:10px;padding:6px 9px;font-size:12.5px;color:#9A3412!important}
.ps-mini{display:grid;grid-template-columns:1fr 1fr;gap:6px}.ps-mini span{background:var(--bg2);border-radius:10px;padding:6px 8px;font-size:12px}.ps-mini small{display:block;color:var(--ink3);font-size:11px}
.ps-pdca{margin:0;padding-left:16px;display:grid;gap:4px;font-size:12.5px}.ps-how{background:#F5F3FF}.ps-how ol{margin:0;padding-left:18px;display:grid;gap:3px;font-size:12.5px}
.ps-step{display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:11.5px}.ps-step i{color:var(--ink3);font-style:normal}.ps-step span,.ps-step button{border:1.5px solid var(--c);color:var(--c);background:#fff;border-radius:99px;padding:3px 9px;font-weight:700;font-size:11.5px}.ps-step button{cursor:pointer}.ps-step button.on{background:var(--c);color:#fff}.ps-step span b{margin-left:3px}
.ps-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}.ps-k{text-align:left;background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;cursor:pointer;display:flex;flex-direction:column;gap:6px;box-shadow:var(--shadow-s)}.ps-k:hover{border-color:#A5B4FC}.ps-k b{font-size:14px}.ps-k p{margin:0;font-size:12.5px;color:var(--ink2)}
.ps-kt{display:flex;gap:6px;flex-wrap:wrap}.ps-th{background:var(--c);color:#fff;border-radius:99px;padding:2px 8px;font-size:11px;font-weight:800}.ps-dp{border-radius:99px;padding:2px 8px;font-size:11px;font-weight:800;background:var(--bg2);color:var(--ink3)}.ps-dp.Tinggi{background:#FFE4E6;color:#BE123C}.ps-dp.Sedang{background:#FEF3C7;color:#92400E}.ps-cl{background:#FFF1EB;color:#B4532A;border-radius:99px;padding:2px 8px;font-size:11px;font-weight:700}
.ps-km{display:flex;gap:6px;flex-wrap:wrap}.ps-km span{font-size:11px;color:var(--ink3);background:var(--bg2);border-radius:6px;padding:1px 6px}
.ps-sec{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-top:10px}.ps-sec h4{margin:0 0 10px;font-size:15px;color:#1E3A8A}.ps-sec h4 small{font-weight:600;color:var(--ink3);font-size:12px;margin-left:6px}
.ps-g2{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}.ps-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:0 12px;margin-top:8px}.ps-sec .fld textarea,.ps-sec .fld input{width:100%}
.ps-why{display:grid;gap:6px}.ps-why>div{display:grid;grid-template-columns:110px 1fr;gap:8px;align-items:center}.ps-why span{font-size:12.5px;font-weight:800;color:#B45309}.ps-why input,.ps-t input,.ps-t select{border:1.5px solid var(--line2);border-radius:10px;padding:8px 10px;font:13px var(--f);width:100%;background:#fff}
.ps-akr{background:#FFF7ED;border-radius:12px;padding:8px}.ps-akr span{color:#9A3412!important}
.fb{position:relative;display:grid;grid-template-columns:repeat(3,1fr) 160px;grid-template-rows:auto 26px auto;gap:0 12px;padding:6px 0}
.fb-sp{grid-column:1/4;grid-row:2;align-self:center;height:4px;background:linear-gradient(90deg,#CBD5E1,#1E3A8A);border-radius:4px}
.fb-hd{grid-column:4;grid-row:1/4;align-self:center;background:#1E3A8A;color:#fff;border-radius:14px;padding:12px;font-weight:800;font-size:13px;text-align:center;clip-path:polygon(0 0,88% 0,100% 50%,88% 100%,0 100%)}
.fb-b{background:#F8FAFC;border:1px solid var(--line);border-radius:12px;padding:8px 10px;font-size:12px;position:relative}.fb-b.atas{grid-row:1;margin-bottom:4px}.fb-b.bawah{grid-row:3;margin-top:4px}
.fb-b:nth-of-type(2),.fb-b:nth-of-type(3){grid-column:1}.fb-b:nth-of-type(4),.fb-b:nth-of-type(5){grid-column:2}.fb-b:nth-of-type(6),.fb-b:nth-of-type(7){grid-column:3}
.fb-b h5{margin:0 0 4px;font-size:12px;color:#1E3A8A}.fb-b ul{margin:0;padding-left:16px;display:grid;gap:2px}.ps-ed{margin-top:8px}.ps-ed summary{cursor:pointer;color:var(--blue-d);font-weight:700;font-size:12.5px}
.ps-pd{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}.ps-p{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg2)}.ps-p:first-child{grid-column:1/3;background:#fff}.ps-p h5{margin:0 0 8px;font-size:13px;color:#1E3A8A}.ps-p h5 small{font-weight:600;color:var(--ink3)}
.ps-t{min-width:820px}.ps-t td{padding:6px!important;vertical-align:middle}.ps-tk{font-size:11.5px;font-weight:700;color:var(--blue-d)}.ps-tk.ok{color:var(--ok)}
@media(max-width:860px){.ps-g2,.ps-g3,.ps-pd{grid-template-columns:1fr}.ps-p:first-child{grid-column:auto}.fb{grid-template-columns:1fr;grid-template-rows:auto}.fb-sp,.fb-hd{display:none}.fb-b{grid-column:1!important;grid-row:auto!important}}`;
document.head.appendChild(css);
})();
