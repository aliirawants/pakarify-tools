/* Report Kelas (Operasional → Recap Kelas)
   - Rekap semua angka kelas: peserta, aktivitas LMS, presensi, grup WA, nilai pretest/posttest, sertifikat, penjualan, voucher.
   - Semua jawaban form (pretest + posttest/presensi) masuk: skala, pilihan, teks, testimoni.
   - Ringkasan otomatis dari angka + ringkasan masukan (salin prompt → tempel hasil), dengan tanda kalau ada masukan baru.
   - Unduh PDF interaktif: teks asli (bisa dicari & disalin), daftar isi & bookmark yang bisa diklik, tautan aktif.
   Memakai global dari index.html: esc, $, $$, toast, openModal, closeModal, asetRow, saveAset, OPS, S, LMS_URL. */
(function () {
  const rp = x => 'Rp' + Math.round(x || 0).toLocaleString('id-ID');
  const pct = (a, b) => (b ? Math.round((a || 0) * 100 / b) + '%' : '–');
  const SKIP = /jabatan|jumlah peserta|nama instansi|^nama|e-?mail|whatsapp|nomor wa|testimoni/i;
  const num = v => (v === null || v === undefined || v === '' ? null : Number(v));

  const simpanan = cid => { const r = asetRow(cid, 'report'); try { return JSON.parse((r && r.catatan) || '{}') || {}; } catch (_) { return {}; } };
  const totalRespon = j => ((j.feedback || {}).responden || 0) + ((j.pretest || {}).responden || 0);
  const KOSONG = /^[\s\-–—.,!?0]*$|^(tidak ada|ga ada|gak ada|nggak ada|belum ada|tidak|nihil|none|no|n\/a|cukup)\.?$/i;
  const teksOf = fb => Object.entries((fb && fb.teks) || {}).filter(([t]) => !SKIP.test(t)).map(([t, a]) => [t, a.filter(x => !KOSONG.test(String(x).trim()))]).filter(([, a]) => a.length);
  const pilihanOf = fb => Object.entries((fb && fb.pilihan) || {}).filter(([t]) => !SKIP.test(t));

  /* ---------- ringkasan otomatis dari angka ---------- */
  function otomatis(j) {
    const r = j.ringkas || {}, n = j.nilai || {}, fb = j.feedback || {}, P = r.peserta || 0, L = [];
    const pk = Object.entries(j.paket || {}).map(([k, v]) => `${k} ${v}`).join(', ');
    L.push(`${P} peserta terdaftar${pk ? ` (${pk})` : ''}. ${j.aktif ?? '–'} sudah aktif di LMS dan ${j.selesai ?? '–'} menyelesaikan semua langkah.`);
    const eng = [['login LMS', r.login], ['gabung grup WA', r.grup], ['presensi', r.presensi], ['sertifikat', r.sertifikat]].filter(x => x[1] != null);
    if (P) L.push('Keterlibatan: ' + eng.map(([l, v]) => `${l} ${pct(v, P)}`).join(', ') + '.');
    if (P && (r.grup || 0) / P < .5) L.push(`Baru ${pct(r.grup, P)} peserta menandai sudah gabung grup WhatsApp. Cek ulang tautan grup atau ingatkan lewat broadcast.`);
    if (n.nPre || n.nPost) {
      if (n.pre != null && n.post != null) L.push(`Nilai rata-rata ${n.naik > 0 ? 'naik' : n.naik < 0 ? 'turun' : 'tetap'} dari ${n.pre} (pretest, ${n.nPre} peserta) ke ${n.post} (posttest, ${n.nPost} peserta)${n.naik ? `, selisih ${n.naik > 0 ? '+' : ''}${n.naik} poin` : ''}.`);
      else L.push(`Pretest dikerjakan ${n.nPre} peserta, posttest ${n.nPost} peserta.`);
      if (n.pre >= 90) L.push('Rata-rata pretest sudah sangat tinggi. Soal pretest kemungkinan terlalu mudah untuk mengukur kenaikan.');
      if (P && n.nPost < P / 2) L.push(`Posttest baru dikerjakan ${n.nPost} dari ${P} peserta. Ingatkan peserta mengisi posttest supaya nilai dan feedback lebih mewakili.`);
    }
    const sk = Object.entries(fb.skala || {});
    if (sk.length) {
      const rata = Math.round(sk.reduce((s, [, o]) => s + (o.rata || 0), 0) * 100 / sk.length) / 100, low = sk.slice().sort((a, b) => a[1].rata - b[1].rata)[0];
      L.push(`Kepuasan rata-rata ${rata} dari 5 (${fb.responden || 0} responden).${low && low[1].rata < 4 ? ` Skor terendah: "${low[0]}" (${low[1].rata}).` : ''}`);
    }
    if (P && fb.responden != null) L.push(`${fb.responden} feedback masuk dari ${P} peserta (${pct(fb.responden, P)}).`);
    pilihanOf(fb).concat(pilihanOf(j.pretest)).slice(0, 4).forEach(([t, o]) => { const top = Object.entries(o).sort((a, b) => b[1] - a[1])[0]; if (top) L.push(`"${t}": paling banyak menjawab "${top[0]}" (${top[1]}).`); });
    if (j.jual && j.jual.order) L.push(`Penjualan lewat halaman kelas ${rp(j.jual.omzet)} dari ${j.jual.order} order (${j.jual.peserta} kursi)${j.jual.diskon ? `, diskon ${rp(j.jual.diskon)}` : ''}.`);
    return L;
  }

  /* ---------- prompt ringkasan masukan ---------- */
  function promptRingkas(j) {
    const fb = j.feedback || {}, pre = j.pretest || {};
    const data = {
      kelas: j.kelas.judul, narasumber: j.kelas.pembicara, tanggal: j.kelas.tanggal,
      angka: {peserta: (j.ringkas || {}).peserta, aktif_lms: j.aktif, selesai: j.selesai, presensi: (j.ringkas || {}).presensi, grup_wa: (j.ringkas || {}).grup, sertifikat: (j.ringkas || {}).sertifikat, nilai: j.nilai},
      kepuasan_skala_1_5: fb.skala || {}, pilihan_posttest: Object.fromEntries(pilihanOf(fb)), jawaban_posttest: Object.fromEntries(teksOf(fb)),
      pilihan_pretest: Object.fromEntries(pilihanOf(pre)), jawaban_pretest: Object.fromEntries(teksOf(pre)),
      testimoni: (fb.testimoni || []).map(t => t.isi)
    };
    return `Kamu analis program pelatihan di Pakarify. Rangkum hasil kelas berikut untuk tim internal (Product Owner, tim Product & Design).

Aturan:
- Bahasa Indonesia, lugas, maksimal 260 kata.
- Hanya pakai data di bawah. Jangan mengarang angka atau kutipan. Kalau data terlalu sedikit untuk menyimpulkan, katakan.
- Kelompokkan masukan yang mirip, sebut berapa orang kalau terlihat dari data.
- Jangan menyebut nama peserta.
- Format teks biasa persis seperti ini (judul huruf kapital, butir diawali "- "):

RINGKASAN
2–3 kalimat inti hasil kelas.
YANG SUDAH BAIK
- ...
YANG PERLU DIPERBAIKI
- ...
MASUKAN UNTUK NARASUMBER
- ...
TOPIK / KELAS BERIKUTNYA YANG DIMINTA
- ...
TINDAKAN UNTUK TIM
- ...

DATA (JSON)
${JSON.stringify(data, null, 1)}`;
  }

  /* ---------- HTML di Tools ---------- */
  const ringkasHtml = teks => {
    let h = '', ul = false;
    String(teks || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean).forEach(x => {
      if (/^[-•*]\s+/.test(x)) { if (!ul) { h += '<ul class="repl">'; ul = true; } h += `<li>${esc(x.replace(/^[-•*]\s+/, ''))}</li>`; return; }
      if (ul) { h += '</ul>'; ul = false; }
      h += /^[A-Z0-9 /&()–-]{4,}$/.test(x) && x === x.toUpperCase() ? `<h4 class="rph4">${esc(x.charAt(0) + x.slice(1).toLowerCase())}</h4>` : `<p>${esc(x)}</p>`;
    });
    return h + (ul ? '</ul>' : '');
  };
  const bar = (v, max, lab, col) => `<div class="rpb"><span>${esc(lab)}</span><i><b style="width:${max ? Math.max(3, Math.round(v * 100 / max)) : 0}%${col ? ';background:' + col : ''}"></b></i><em${col ? ` style="color:${col}"` : ''}>${v}</em></div>`;
  const PALC = ['#10016f', '#daab42', '#5b2be0', '#14b8a6', '#f58230', '#388cf8', '#db4696', '#9492a8'];
  const donutH = (data, tengah, sub) => { const tot = data.reduce((x, d) => x + d.v, 0) || 1; let a = 0; const seg = data.map((d, i) => { const b = a + d.v / tot * 360, t = `${PALC[i % 8]} ${a}deg ${b}deg`; a = b; return t; }).join(',');
    return `<div class="rpdn"><div class="rpd" style="background:conic-gradient(${seg || '#eceaf7 0 360deg'})"><span><b>${tengah}</b><small>${sub}</small></span></div><ul>${data.map((d, i) => `<li><i style="background:${PALC[i % 8]}"></i><span>${esc(d.l)}</span><b>${d.v} <small>(${Math.round(d.v * 100 / tot)}%)</small></b></li>`).join('')}</ul></div>`; };
  const skorCol = v => v >= 4.5 ? '#16a34a' : v >= 3.5 ? '#c8961e' : '#dc4444';
  const funnelH = (rows, tot) => `<div class="rpfun">${rows.map(([l, v, col], i) => `<div class="rpfr"><div class="rpfb"><b style="width:${Math.max(14, Math.round((v || 0) * 100 / (tot || 1)))}%;background:${col}">${v || 0}</b></div><span>${esc(l)}<small>${i ? pct(v, tot) + ' dari terdaftar' : 'basis'}</small></span></div>`).join('')}</div>`;
  const defH = items => `<details class="rpdef"><summary>Cara membaca</summary><dl>${items.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>`;
  const yt = v => (v ? '<span class="rpy">Ya</span>' : '<span class="rpn">–</span>');

  function html(j, c) {
    const r = j.ringkas || {}, n = j.nilai || {}, fb = j.feedback || {}, pre = j.pretest || {}, P = r.peserta || 0;
    const kartu = (l, v, s2) => `<div class="repk"><small>${l}</small><b>${v}</b>${s2 ? `<span>${s2}</span>` : ''}</div>`;
    const sv = simpanan(c.id).ringkasan || null, baru = sv ? totalRespon(j) - (sv.responden || 0) : 0;
    const skala = Object.entries(fb.skala || {}), daftar = j.daftar || [];
    const pil = [...pilihanOf(pre).map(x => ['Pretest', ...x]), ...pilihanOf(fb).map(x => ['Posttest', ...x])];
    const tks = [...teksOf(pre).map(x => ['Pretest', ...x]), ...teksOf(fb).map(x => ['Posttest/feedback', ...x])];
    return `<div class="rep"><div class="reph"><div><small>REPORT KELAS · PAKARIFY</small><h2>${esc(j.kelas.judul)}</h2><p>${esc(j.kelas.pembicara || '')} · ${esc(j.kelas.tanggal || '')}</p></div><small>Diperbarui ${esc(j.dibuat)}<br>${totalRespon(j)} jawaban form</small></div>
    <div class="rpsec"><h3>Ringkasan masukan</h3>
      ${sv && sv.teks ? `<div class="rpai">${ringkasHtml(sv.teks)}</div><p class="muted rpmeta">Dirangkum ${esc(sv.dibuat || '')} dari ${sv.responden || 0} jawaban form.${baru > 0 ? ` <b class="rpnew">${baru} masukan baru sejak ringkasan ini. Perbarui ringkasan.</b>` : ''}</p>` : `<p class="muted">Belum ada ringkasan masukan. Klik "Salin prompt ringkasan", tempel di ChatGPT atau Claude, lalu tempel hasilnya di sini.</p>`}
      <div class="autoa" style="margin-top:8px"><button class="btn ${sv && baru <= 0 ? 'sec' : 'pri'} sm" data-rpprompt>Salin prompt ringkasan</button><button class="btn sec sm" data-rptempel>${sv ? 'Perbarui ringkasan' : 'Tempel ringkasan'}</button></div>
      <h4 class="rph4">Dari angka (otomatis)</h4><ul class="repl">${otomatis(j).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <h3>Angka utama</h3>
    <div class="repg">${kartu('Peserta terdaftar', P, Object.entries(j.paket || {}).map(([k, v]) => `${k} ${v}`).join(' · '))}${kartu('Aktif di LMS', j.aktif ?? '–', pct(j.aktif, P))}${kartu('Selesai semua langkah', j.selesai ?? '–', pct(j.selesai, P))}${kartu('Login LMS', r.login || 0, pct(r.login, P))}
      ${kartu('Presensi', r.presensi || 0, pct(r.presensi, P))}${kartu('Gabung grup WA', r.grup || 0, pct(r.grup, P))}${kartu('Sertifikat', r.sertifikat || 0, pct(r.sertifikat, P))}${kartu('Responden feedback', fb.responden || 0, pct(fb.responden, P))}
      ${kartu('Rata-rata pretest', n.pre ?? '–', (n.nPre || 0) + ' peserta')}${kartu('Rata-rata posttest', n.post ?? '–', (n.nPost || 0) + ' peserta')}${kartu('Kenaikan nilai', n.naik != null ? (n.naik > 0 ? '+' : '') + n.naik : '–', 'poin rata-rata')}${kartu('Jawaban pretest (form)', pre.responden || 0, '')}
      ${kartu('Penjualan (Midtrans)', rp((j.jual || {}).omzet), `${(j.jual || {}).order || 0} order · ${(j.jual || {}).peserta || 0} kursi`)}${kartu('Diskon diberikan', rp((j.jual || {}).diskon), '')}${j.voucher ? kartu('Voucher ' + esc(j.voucher.kode), j.voucher.terpakai + '/' + (j.voucher.kuota || '∞'), 'potongan ' + rp(j.voucher.potongan)) : ''}</div>
    <h3>Peserta & keterlibatan</h3>${defH([['Aktif di LMS', 'Sudah menyelesaikan minimal satu langkah (progres di atas 0%).'], ['Selesai', 'Menandai selesai semua langkah kelas (progres 100%).'], ['Presensi', 'Mengisi presensi atau menandai hadir di LMS.'], ['Sertifikat', 'Nomor sertifikat sudah terbit.']])}
    <div class="rpviz"><div class="rpcard"><h4 class="rph4">Komposisi paket</h4>${donutH(Object.entries(j.paket || {}).map(([l, v]) => ({l, v})), P, 'peserta')}</div>
      <div class="rpcard"><h4 class="rph4">Corong keterlibatan</h4>${funnelH([['Terdaftar', P, '#10016f'], ['Login LMS', r.login, '#5b2be0'], ['Aktif di LMS', j.aktif, '#388cf8'], ['Presensi', r.presensi, '#14b8a6'], ['Selesai semua langkah', j.selesai, '#daab42'], ['Sertifikat', r.sertifikat, '#16a34a']], P)}</div></div>
    ${n.nPre || n.nPost ? `<h3>Nilai pretest & posttest</h3><div class="rpviz"><div class="rpcard"><div class="rpvb">${[['Pretest', n.pre, '#9492a8', n.nPre], ['Posttest', n.post, '#10016f', n.nPost]].map(([l, v, col, k]) => `<div><em style="color:${col}">${v ?? '–'}</em><i><b style="height:${v == null ? 0 : v}%;background:${col}"></b></i><span>${l}<small>${k || 0} peserta</small></span></div>`).join('')}</div></div><div class="rpcard rpnaik ${n.naik > 0 ? 'up' : ''}"><small>Kenaikan rata-rata</small><b>${n.naik != null ? (n.naik > 0 ? '+' : '') + n.naik : '–'}</b><p>${n.naik > 0 ? 'Pemahaman peserta meningkat setelah kelas.' : n.naik != null ? 'Belum terlihat kenaikan, cek tingkat kesulitan soal.' : 'Belum ada peserta yang mengerjakan keduanya.'}</p></div></div>` : ''}
    ${daftar.length ? `<h3>Peserta (${daftar.length})</h3><div class="rptw"><table class="jt rpt"><thead><tr><th>Nama</th><th>Paket</th><th>Progres</th><th>Login</th><th>Grup WA</th><th>Presensi</th><th>Pretest</th><th>Posttest</th><th>Sertifikat</th></tr></thead><tbody>${daftar.map(p => `<tr><td>${esc(p.nama)}</td><td>${esc(p.paket)}</td><td><div class="rpprog"><b style="width:${Math.min(100, p.progres)}%"></b></div><small>${p.progres}%</small></td><td>${yt(p.login)}</td><td>${yt(p.grup)}</td><td>${yt(p.presensi)}</td><td>${p.pre ?? '–'}</td><td>${p.post ?? '–'}${p.pre != null && p.post != null ? ` <small class="muted">(${p.post - p.pre >= 0 ? '+' : ''}${p.post - p.pre})</small>` : ''}</td><td>${yt(p.sertifikat)}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${skala.length ? `<h3>Kepuasan (skala 1–5)</h3><div class="rpbars">${skala.map(([t, o]) => bar(o.rata, 5, t, skorCol(o.rata)).replace(`>${o.rata}</em>`, `>${o.rata} <small>(${o.n})</small></em>`)).join('')}</div><p class="muted" style="font-size:11.5px;margin:2px 0 0">Hijau ≥4,5 sangat baik · emas 3,5–4,4 baik · merah &lt;3,5 perlu perbaikan.</p>` : ''}
    ${pil.length ? `<h3>Pilihan jawaban</h3>${pil.map(([src, t, o]) => { const e = Object.entries(o).sort((a, b) => b[1] - a[1]), mx = Math.max(...e.map(x => x[1])); return `<h4 class="rph4">${esc(t)} <small class="muted">· ${src}</small></h4>${donutH(e.slice(0, 8).map(([l, v]) => ({l, v})), e.reduce((x, y2) => x + y2[1], 0), 'jawaban')}`; }).join('')}` : ''}
    ${(fb.testimoni || []).length ? `<h3>Testimoni (boleh ditampilkan)</h3>${fb.testimoni.map(t => `<blockquote>"${esc(t.isi)}"<cite>${esc(t.nama || '')}${t.instansi ? ' · ' + esc(t.instansi) : ''}</cite></blockquote>`).join('')}` : ''}
    ${tks.length ? `<h3>Semua jawaban teks</h3>${tks.map(([src, t, a]) => `<h4 class="rph4">${esc(t)} <small class="muted">· ${src} · ${a.length} jawaban</small></h4><ul class="repl">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}` : ''}
    </div>`;
  }

  /* ---------- tempel ringkasan ---------- */
  function tempel(j, c) {
    const sv = simpanan(c.id).ringkasan || {};
    openModal(`<div class="mh"><div><h3>Ringkasan masukan</h3><p>Tempel jawaban ChatGPT/Claude dari "Salin prompt ringkasan". Boleh diedit sebelum disimpan.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">×</button></div>
      <div class="mb"><textarea id="rpIn" class="ta" style="width:100%;min-height:320px;font:13px/1.55 inherit" placeholder="RINGKASAN&#10;…">${esc(sv.teks || '')}</textarea></div>
      <div class="mf"><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="rpSave">Simpan ringkasan</button></div>`);
    $('#rpSave').onclick = async () => {
      const teks = $('#rpIn').value.replace(/```[a-z]*\n?|```/g, '').trim(); if (!teks) return toast('Tempel ringkasannya dulu', 'err');
      const now = new Date(), tgl = `${now.getDate()} ${['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][now.getMonth()]} ${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
      const o = simpanan(c.id); o.ringkasan = {teks, dibuat:tgl, responden:totalRespon(j)};
      closeModal(); await saveAset(c.id, 'report', {catatan:JSON.stringify(o), status:'Ada'}); toast('Ringkasan disimpan', 'ok');
    };
  }

  /* ---------- PDF interaktif (jsPDF + autotable): teks asli, grafik vektor, daftar isi & bookmark bisa diklik ---------- */
  const LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'];
  const loadJs = u => new Promise((ok, no) => { if ([...document.scripts].some(s => s.src === u)) return ok(); const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => no(new Error('Gagal memuat ' + u)); document.head.appendChild(s); });
  // font standar PDF hanya mengenal huruf Latin dasar: ganti tanda yang tidak dikenal supaya tidak jadi huruf acak
  const T = s => String(s ?? '').replace(/[✓✔]/g, 'Ya').replace(/[→⇒]/g, '->').replace(/[∞]/g, 'tanpa batas').replace(/[^\x00-\xFF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC]/g, '');
  const C = {navy:[16, 1, 111], ungu:[91, 43, 224], emas:[218, 171, 66], hijau:[22, 163, 74], merah:[220, 68, 68], tosca:[20, 184, 166], biru:[56, 140, 248], oranye:[245, 130, 48], pink:[219, 70, 150], abu:[148, 146, 168], ink:[28, 26, 52], mut:[108, 106, 128], line:[229, 227, 243], soft:[245, 243, 252]};
  const PAL = [C.navy, C.emas, C.ungu, C.tosca, C.oranye, C.biru, C.pink, C.abu];
  const tint = (c, k = .88) => c.map(v => Math.round(v + (255 - v) * k));
  const nilaiStatus = (v, baik, cukup) => v == null ? null : v >= baik ? ['Baik', C.hijau] : v >= cukup ? ['Cukup', C.emas] : ['Perlu perhatian', C.merah];

  async function pdf(j, c) {
    toast('Menyusun PDF…', 'info');
    if (!(window.jspdf && window.jspdf.jsPDF)) await loadJs(LIBS[0]);
    if (!(window.jspdf.jsPDF.API && window.jspdf.jsPDF.API.autoTable)) await loadJs(LIBS[1]);
    const {jsPDF} = window.jspdf, doc = new jsPDF({unit:'mm', format:'a4'}), W = 210, H = 297, M = 15, CW = W - 2 * M;
    const r = j.ringkas || {}, n = j.nilai || {}, fb = j.feedback || {}, pre = j.pretest || {}, P = r.peserta || 0, sv = simpanan(c.id).ringkasan || null;
    doc.setProperties({title:'Report Kelas - ' + T(j.kelas.judul), subject:'Report Kelas Pakarify', author:'Pakarify', creator:'Hcelerate x Pakarify Tools'});
    let y = 0; const toc = [];
    const font = (sz, st = 'normal', col = C.ink) => { doc.setFont('helvetica', st); doc.setFontSize(sz); doc.setTextColor(...col); };
    const need = h => { if (y + h > H - 17) { doc.addPage(); y = 18; return true; } return false; };
    const lines = (txt, w, sz) => { font(sz); return doc.splitTextToSize(T(txt), w); };
    const para = (txt, sz = 9.5, st = 'normal', col = C.ink, ind = 0, gap = 1.6) => { font(sz, st, col); doc.splitTextToSize(T(txt), CW - ind).forEach(l => { need(sz * .45); doc.text(l, M + ind, y); y += sz * .43; }); y += gap; };
    const sub = (t, col = C.navy) => { need(12); font(10.5, 'bold', col); doc.splitTextToSize(T(t), CW).forEach(l => { doc.text(l, M, y); y += 4.6; }); y += .6; };
    const sec = (t, kat, minH = 70) => {
      if (y > 18 + 2) need(minH); y += 2; const no = toc.length + 1;
      doc.setFillColor(...C.navy); doc.roundedRect(M, y - 5.2, 8.5, 8.5, 1.6, 1.6, 'F'); font(10, 'bold', [255, 255, 255]); doc.text(String(no), M + 4.25, y + .7, {align:'center'});
      font(14, 'bold', C.navy); doc.text(T(t), M + 11.5, y + 1); if (kat) { font(8, 'normal', C.mut); doc.text(T(kat), W - M, y + 1, {align:'right'}); }
      doc.setDrawColor(...C.emas); doc.setLineWidth(.6); doc.line(M, y + 5.2, W - M, y + 5.2); doc.setLineWidth(.2);
      toc.push({t, page:doc.getNumberOfPages()}); doc.outline.add(null, `${no}. ${t}`, {pageNumber:doc.getNumberOfPages()}); y += 11;
    };
    // kotak definisi: istilah yang dipakai di bagian ini
    const defin = (items, judul = 'Cara membaca') => {
      const rows = items.map(([k, v]) => ({k:T(k), L:lines(v, CW - 46, 8.2)})); const h = rows.reduce((s, x) => s + Math.max(1, x.L.length) * 3.6 + 1.2, 0) + 9;
      need(h + 2); doc.setFillColor(...C.soft); doc.roundedRect(M, y, CW, h, 2, 2, 'F');
      doc.setFillColor(...C.ungu); doc.circle(M + 5, y + 4.8, 2.1, 'F'); font(8, 'bold', [255, 255, 255]); doc.text('i', M + 5, y + 5.9, {align:'center'});
      font(8.6, 'bold', C.ungu); doc.text(T(judul), M + 9, y + 5.8); let yy = y + 10.6;
      rows.forEach(x => { font(8.2, 'bold', C.navy); doc.text(x.k, M + 5, yy); font(8.2, 'normal', C.ink); x.L.forEach((l, i) => doc.text(l, M + 42, yy + i * 3.6)); yy += Math.max(1, x.L.length) * 3.6 + 1.2; });
      y += h + 5;
    };
    // kartu insight berwarna
    const insight = (judul, butir, col) => {
      if (!butir.length) return; const L = butir.map(b => lines(b, CW - 14, 8.8)); const h = L.reduce((s, x) => s + x.length * 3.9 + 1.4, 0) + 10;
      need(Math.min(h, 120) + 3); doc.setFillColor(...tint(col, .9)); doc.roundedRect(M, y, CW, h, 2, 2, 'F'); doc.setFillColor(...col); doc.roundedRect(M, y, 1.6, h, .8, .8, 'F');
      font(9.4, 'bold', col); doc.text(T(judul), M + 5, y + 6); let yy = y + 11.5;
      L.forEach(x => { if (yy + x.length * 3.9 > H - 17) { doc.addPage(); yy = 22; } doc.setFillColor(...col); doc.circle(M + 6.2, yy - 1.2, .75, 'F'); font(8.8, 'normal', C.ink); x.forEach((l, i) => doc.text(l, M + 9, yy + i * 3.9)); yy += x.length * 3.9 + 1.4; });
      y = Math.max(y + h, yy - 4) + 4;
    };
    const kartu = (x, yy, w, h, lab, val, ket, col, st) => {
      doc.setFillColor(255, 255, 255); doc.setDrawColor(...C.line); doc.roundedRect(x, yy, w, h, 2, 2, 'FD'); doc.setFillColor(...col); doc.roundedRect(x, yy, w, 1.6, .8, .8, 'F');
      font(7.4, 'normal', C.mut); doc.text(T(lab), x + 3, yy + 6.2); font(15, 'bold', col); doc.text(T(String(val)), x + 3, yy + 13.6);
      if (ket) { font(7.2, 'normal', C.mut); doc.text(T(ket).slice(0, 34), x + 3, yy + h - 2.8); }
      if (st) { font(6.4, 'bold', st[1]); const tw = doc.getTextWidth(T(st[0])) + 3; doc.setFillColor(...tint(st[1], .85)); doc.roundedRect(x + w - tw - 2.4, yy + 3.4, tw, 4, 1.6, 1.6, 'F'); doc.text(T(st[0]), x + w - 2.4 - tw / 2, yy + 6.3, {align:'center'}); }
    };
    const grid = (items, cols = 4, h = 21) => { const gw = (CW - (cols - 1) * 3) / cols; const rows = Math.ceil(items.length / cols); need(rows * (h + 3)); items.forEach((k, i) => kartu(M + (i % cols) * (gw + 3), y + Math.floor(i / cols) * (h + 3), gw, h, ...k)); y += rows * (h + 3) + 3; };
    // donut chart (vektor) + legenda
    const donut = (cx, cy, R, rr, data, tengah, bawah) => {
      const tot = data.reduce((s, d) => s + d.v, 0) || 1; let a0 = -Math.PI / 2;
      data.forEach(d => { if (!d.v) return; const a1 = a0 + 2 * Math.PI * d.v / tot, st = Math.max(2, Math.ceil((a1 - a0) / .06)), pts = [[cx, cy]];
        for (let i = 0; i <= st; i++) { const a = a0 + (a1 - a0) * i / st; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
        doc.setFillColor(...d.col); doc.lines(pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]), cx, cy, [1, 1], 'F', true); a0 = a1; });
      doc.setFillColor(255, 255, 255); doc.circle(cx, cy, rr, 'F');
      if (tengah != null) { font(R > 14 ? 15 : 11.5, 'bold', C.navy); doc.text(T(String(tengah)), cx, cy + 1.2, {align:'center'}); }
      if (bawah) { font(6.8, 'normal', C.mut); doc.text(T(bawah), cx, cy + (R > 14 ? 5.4 : 4.4), {align:'center'}); }
    };
    const legend = (x, yy, data, w) => { const tot = data.reduce((s, d) => s + d.v, 0) || 1; data.forEach((d, i) => { const L = lines(d.l, w - 22, 8.2); doc.setFillColor(...d.col); doc.roundedRect(x, yy - 2.6, 3, 3, .6, .6, 'F'); font(8.2, 'normal', C.ink); L.forEach((l, k) => doc.text(l, x + 4.8, yy + k * 3.5)); font(8.2, 'bold', C.navy); doc.text(`${d.v} (${Math.round(d.v * 100 / tot)}%)`, x + w, yy, {align:'right'}); yy += L.length * 3.5 + 2; }); return yy; };
    // bar horizontal dengan sumbu
    const hbar = (rows, max, opt = {}) => {
      const lw = opt.lw || 70, bx = M + lw + 3, bw = CW - lw - 3 - 16;
      if (opt.skala) { need(6); font(6.8, 'normal', C.mut); for (let t = 0; t <= opt.skala; t++) { const xx = bx + bw * t / opt.skala; doc.text(String(t), xx, y, {align:'center'}); } y += 2.5; }
      rows.forEach(([lab, v, col, ket]) => { const L = lines(lab, lw, 8.4); const hh = Math.max(L.length * 3.6, 5.2); need(hh + 2.4); font(8.4, 'normal', C.ink); L.forEach((l, i) => doc.text(l, M, y + 2.6 + i * 3.6 - (L.length - 1) * 1.8 + (hh - 5.2) / 2));
        const yb = y + (hh - 5.2) / 2; doc.setFillColor(...C.soft); doc.roundedRect(bx, yb, bw, 5.2, 1.4, 1.4, 'F');
        if (opt.skala) { doc.setDrawColor(255, 255, 255); doc.setLineWidth(.35); for (let t = 1; t < opt.skala; t++) doc.line(bx + bw * t / opt.skala, yb, bx + bw * t / opt.skala, yb + 5.2); doc.setLineWidth(.2); }
        if (v) { doc.setFillColor(...(col || C.navy)); doc.roundedRect(bx, yb, Math.max(2.2, bw * v / (max || 1)), 5.2, 1.4, 1.4, 'F'); }
        font(8.4, 'bold', col || C.navy); doc.text(T(v == null ? '-' : `${v}${ket || ''}`), bx + bw + 2, yb + 3.8); y += hh + 2.4; });
      y += 2;
    };
    // funnel keterlibatan
    const funnel = rows => { const tot = rows[0][1] || 1, h = 8.2; need(rows.length * (h + 2) + 4);
      rows.forEach(([lab, v, col], i) => { const w = Math.max(30, CW * .62 * (v / tot)) , x = M + (CW * .62 - w) / 2; doc.setFillColor(...col); doc.roundedRect(x, y, w, h, 1.6, 1.6, 'F'); font(8.6, 'bold', [255, 255, 255]); doc.text(String(v), x + w / 2, y + 5.6, {align:'center'});
        font(8.6, 'bold', C.ink); doc.text(T(lab), M + CW * .62 + 5, y + 4); font(7.6, 'normal', C.mut); doc.text(i ? `${Math.round(v * 100 / tot)}% dari terdaftar` : 'basis 100%', M + CW * .62 + 5, y + 7.4); y += h + 2; });
      y += 3; };
    // bar vertikal pretest vs posttest
    const vbars = (data, max, h = 46) => { need(h + 14); const x0 = M + 10, w0 = CW * .5, y0 = y + h; font(6.8, 'normal', C.mut); doc.setDrawColor(...C.line);
      for (let t = 0; t <= 4; t++) { const yy = y0 - h * t / 4; doc.line(x0, yy, x0 + w0, yy); doc.text(String(Math.round(max * t / 4)), x0 - 2, yy + 1, {align:'right'}); }
      const bw = Math.min(24, w0 / data.length * .55); data.forEach((d, i) => { const cx = x0 + w0 * (i + .5) / data.length, hh = d.v == null ? 0 : h * d.v / max; doc.setFillColor(...d.col); if (hh) doc.roundedRect(cx - bw / 2, y0 - hh, bw, hh, 1.2, 1.2, 'F'); font(10, 'bold', d.col); doc.text(d.v == null ? '-' : String(d.v), cx, y0 - hh - 2, {align:'center'}); font(8, 'normal', C.ink); doc.text(T(d.l), cx, y0 + 4.4, {align:'center'}); font(6.8, 'normal', C.mut); doc.text(T(d.k || ''), cx, y0 + 7.8, {align:'center'}); });
      return {x:x0 + w0 + 8, y0:y, h}; };

    /* ===== halaman 1: sampul, sekilas, daftar isi ===== */
    doc.setFillColor(...C.navy); doc.rect(0, 0, W, 58, 'F'); doc.setFillColor(...C.ungu); doc.circle(W - 12, 6, 30, 'F'); doc.setFillColor(...C.navy); doc.circle(W - 12, 6, 22, 'F'); doc.setFillColor(...C.emas); doc.rect(0, 58, W, 1.6, 'F');
    font(8.4, 'bold', C.emas); doc.text('REPORT KELAS  ·  PAKARIFY', M, 15);
    font(19, 'bold', [255, 255, 255]); const tl = doc.splitTextToSize(T(j.kelas.judul), CW - 20); tl.slice(0, 3).forEach((l, i) => doc.text(l, M, 25 + i * 7.8));
    const ym = 25 + Math.min(3, tl.length) * 7.8;
    font(9.4, 'normal', [222, 220, 245]); doc.text(T(`Narasumber: ${j.kelas.pembicara || '-'}`), M, ym + 1); doc.text(T(`Jadwal: ${j.kelas.tanggal || '-'}`), M, ym + 6);
    font(7.6, 'normal', [190, 186, 225]); doc.text(T(`Data per ${j.dibuat}  ·  ${totalRespon(j)} jawaban form  ·  dibuat otomatis dari LMS & Google Form`), M, 53);
    y = 68; font(11, 'bold', C.navy); doc.text('Sekilas', M, y); y += 4;
    const stP = v => nilaiStatus(P ? v / P * 100 : null, 70, 40);
    grid([
      ['Peserta terdaftar', P, Object.entries(j.paket || {}).map(([k, v]) => `${k} ${v}`).join(' · '), C.navy],
      ['Aktif di LMS', j.aktif ?? '-', pct(j.aktif, P) + ' dari peserta', C.ungu, stP(j.aktif)],
      ['Selesai semua langkah', j.selesai ?? '-', pct(j.selesai, P) + ' dari peserta', C.tosca, stP(j.selesai)],
      ['Feedback masuk', fb.responden || 0, pct(fb.responden, P) + ' dari peserta', C.oranye, stP(fb.responden)],
      ['Rata-rata pretest', n.pre ?? '-', `${n.nPre || 0} peserta · skala 0-100`, C.abu],
      ['Rata-rata posttest', n.post ?? '-', `${n.nPost || 0} peserta · skala 0-100`, C.biru],
      ['Kenaikan nilai', n.naik != null ? (n.naik > 0 ? '+' : '') + n.naik : '-', 'poin rata-rata', n.naik > 0 ? C.hijau : C.abu],
      ['Kepuasan rata-rata', (() => { const s = Object.values(fb.skala || {}); return s.length ? (Math.round(s.reduce((a, o) => a + o.rata, 0) * 10 / s.length) / 10) + ' / 5' : '-'; })(), 'skala 1-5', C.emas, (() => { const s = Object.values(fb.skala || {}); return s.length ? nilaiStatus(s.reduce((a, o) => a + o.rata, 0) / s.length, 4.5, 3.5) : null; })()]
    ]);
    font(11, 'bold', C.navy); doc.text('Daftar isi', M, y + 2); y += 4; const tocY = y + 4;
    const bagian = ['Ringkasan eksekutif', 'Peserta & keterlibatan', 'Nilai pretest & posttest', Object.keys(fb.skala || {}).length && 'Kepuasan peserta', (pilihanOf(fb).length || pilihanOf(pre).length) && 'Pilihan jawaban', (teksOf(fb).length || teksOf(pre).length || (fb.testimoni || []).length) && 'Masukan & testimoni', 'Penjualan', 'Daftar peserta'].filter(Boolean);
    y = tocY + bagian.length * 6.6 + 2;
    font(7.6, 'italic', C.mut); doc.text('Klik judul di daftar isi atau gunakan panel bookmark untuk melompat ke bagian.', M, y); y += 4;

    /* ===== 1. Ringkasan eksekutif ===== */
    doc.addPage(); y = 20;
    sec('Ringkasan eksekutif', sv ? `dirangkum ${sv.dibuat || ''}` : 'otomatis');
    if (sv && sv.teks) {
      const blok = []; let cur = null;
      String(sv.teks).split(/\r?\n/).map(x => x.trim()).filter(Boolean).forEach(x => { if (x === x.toUpperCase() && /[A-Z]{4}/.test(x) && !/^[-•*]/.test(x)) { cur = {j:x, b:[]}; blok.push(cur); } else { if (!cur) { cur = {j:'RINGKASAN', b:[]}; blok.push(cur); } cur.b.push(x.replace(/^[-•*]\s+/, '')); } });
      const warna = j2 => /BAIK/.test(j2) ? C.hijau : /PERBAIK|KURANG|MASALAH/.test(j2) ? C.merah : /NARASUMBER/.test(j2) ? C.ungu : /TOPIK|KELAS BERIKUT/.test(j2) ? C.emas : /TINDAK/.test(j2) ? C.navy : C.biru;
      blok.forEach(b => { if (/^RINGKASAN/.test(b.j)) { need(14); doc.setFillColor(...C.navy); const L = lines(b.b.join(' '), CW - 10, 9.6); const h = L.length * 4.3 + 8; doc.roundedRect(M, y, CW, h, 2, 2, 'F'); font(9.6, 'normal', [255, 255, 255]); L.forEach((l, i) => doc.text(l, M + 5, y + 6.4 + i * 4.3)); y += h + 5; } else insight(b.j.charAt(0) + b.j.slice(1).toLowerCase(), b.b, warna(b.j)); });
      const baru = totalRespon(j) - (sv.responden || 0); para(`Ringkasan disusun dari ${sv.responden || 0} jawaban form${baru > 0 ? `; ada ${baru} masukan baru yang belum masuk ringkasan (perbarui di Tools)` : ''}.`, 7.8, 'italic', C.mut);
    } else para('Ringkasan masukan belum dibuat. Di Tools klik "Salin prompt ringkasan", tempel di ChatGPT/Claude, lalu "Tempel ringkasan". Di bawah ini temuan otomatis dari angka.', 8.6, 'italic', C.mut);
    insight('Temuan otomatis dari angka', otomatis(j), C.biru);

    /* ===== 2. Peserta & keterlibatan ===== */
    sec('Peserta & keterlibatan', `${P} peserta`);
    defin([['Peserta terdaftar', 'Pemilik akses kelas yang aktif (tidak dicabut), dihitung unik per email/nomor HP.'], ['Login LMS', 'Pernah masuk ke LMS Pakarify minimal sekali.'], ['Aktif di LMS', 'Sudah menyelesaikan minimal satu langkah (progres di atas 0%).'], ['Presensi', 'Mengisi form presensi atau menandai hadir di LMS.'], ['Selesai', 'Menandai selesai semua langkah kelas (progres 100%).'], ['Sertifikat', 'Nomor sertifikat sudah terbit untuk peserta.']]);
    const pk = Object.entries(j.paket || {}).map(([l, v], i) => ({l, v, col:PAL[i % PAL.length]}));
    need(52); const yTop = y; sub('Komposisi paket'); const yD = y;
    if (pk.length) { donut(M + 24, yD + 19, 19, 11, pk, P, 'peserta'); legend(M + 48, yD + 8, pk, 38); }
    y = yTop; const xF = M + CW * .52; font(10.5, 'bold', C.navy); doc.text('Status singkat', xF, y + 3.5); let ys = y + 10;
    [['Login LMS', r.login], ['Gabung grup WA', r.grup], ['Presensi', r.presensi], ['Sertifikat', r.sertifikat]].forEach(([l, v]) => { const p2 = P ? Math.round((v || 0) * 100 / P) : 0, stt = nilaiStatus(p2, 70, 40) || ['-', C.abu]; font(8.4, 'normal', C.ink); doc.text(T(l), xF, ys); font(8.4, 'bold', stt[1]); doc.text(`${v || 0} (${p2}%)`, W - M, ys, {align:'right'}); doc.setFillColor(...C.soft); doc.roundedRect(xF, ys + 1.4, CW * .48, 2.6, 1.2, 1.2, 'F'); doc.setFillColor(...stt[1]); doc.roundedRect(xF, ys + 1.4, Math.max(1.5, CW * .48 * p2 / 100), 2.6, 1.2, 1.2, 'F'); ys += 9; });
    y = Math.max(yD + 42, ys) + 2;
    sub('Corong keterlibatan'); para('Dari terdaftar sampai sertifikat: semakin sempit batangnya, semakin banyak peserta yang berhenti di tahap itu.', 8, 'italic', C.mut);
    funnel([['Terdaftar', P, C.navy], ['Login LMS', r.login || 0, C.ungu], ['Aktif di LMS', j.aktif || 0, C.biru], ['Presensi', r.presensi || 0, C.tosca], ['Selesai semua langkah', j.selesai || 0, C.emas], ['Sertifikat', r.sertifikat || 0, C.hijau]]);

    /* ===== 3. Nilai ===== */
    sec('Nilai pretest & posttest', 'skala 0-100', 120);
    defin([['Pretest', 'Kuis di LMS sebelum kelas untuk mengukur pemahaman awal.'], ['Posttest', 'Kuis yang sama/sejenis sesudah kelas.'], ['Kenaikan', 'Rata-rata selisih posttest dikurangi pretest, hanya dari peserta yang mengerjakan keduanya.']]);
    const vb = vbars([{l:'Pretest', v:n.pre, col:C.abu, k:`${n.nPre || 0} peserta`}, {l:'Posttest', v:n.post, col:C.navy, k:`${n.nPost || 0} peserta`}], 100);
    { const bx = vb.x, by = vb.y0 + 4, bw = W - M - bx; doc.setFillColor(...(n.naik > 0 ? tint(C.hijau, .88) : C.soft)); doc.roundedRect(bx, by, bw, 34, 2, 2, 'F'); font(8, 'normal', C.mut); doc.text('Kenaikan rata-rata', bx + 5, by + 7); font(24, 'bold', n.naik > 0 ? C.hijau : C.mut); doc.text(n.naik != null ? `${n.naik > 0 ? '+' : ''}${n.naik}` : '-', bx + 5, by + 20); font(8, 'normal', C.ink); doc.splitTextToSize(T(n.naik > 0 ? 'Pemahaman peserta meningkat setelah kelas.' : n.naik != null ? 'Belum terlihat kenaikan; cek tingkat kesulitan soal.' : 'Belum ada peserta yang mengerjakan keduanya.'), bw - 10).forEach((l, i) => doc.text(l, bx + 5, by + 27 + i * 3.6)); }
    y = vb.y0 + vb.h + 14;
    const dua = (j.daftar || []).filter(p => p.pre != null || p.post != null);
    if (dua.length) { sub('Per peserta'); hbar(dua.flatMap(p => [[`${p.nama} · pre`, p.pre, C.abu], [`${p.nama} · post`, p.post, C.navy]]).slice(0, 40), 100, {lw:62}); }

    /* ===== 4. Kepuasan ===== */
    const sk = Object.entries(fb.skala || {});
    if (sk.length) {
      sec('Kepuasan peserta', `${fb.responden || 0} responden`);
      defin([['Skala 1-5', '1 = sangat kurang, 5 = sangat baik. Angka dalam kurung = jumlah responden.'], ['Warna', 'Hijau 4,5 ke atas (sangat baik) · emas 3,5-4,4 (baik) · merah di bawah 3,5 (perlu perbaikan).']]);
      hbar(sk.map(([t, o]) => [t, o.rata, (nilaiStatus(o.rata, 4.5, 3.5) || [0, C.abu])[1], ` (${o.n})`]), 5, {lw:78, skala:5});
    }

    /* ===== 5. Pilihan jawaban ===== */
    const pil = [...pilihanOf(pre).map(x => ['Pretest', ...x]), ...pilihanOf(fb).map(x => ['Posttest', ...x])];
    if (pil.length) {
      sec('Pilihan jawaban', 'distribusi jawaban');
      defin([['Isi', 'Pertanyaan pilihan di form pretest dan posttest/feedback (di luar soal kuis), dengan jumlah dan persentase tiap jawaban.']]);
      pil.forEach(([src, t, o], i) => {
        const e = Object.entries(o).sort((a, b) => b[1] - a[1]), data = e.slice(0, 7).map(([l, v], k) => ({l, v, col:PAL[k % PAL.length]}));
        if (e.length > 7) data.push({l:'Lainnya', v:e.slice(7).reduce((s, x) => s + x[1], 0), col:C.abu});
        const tot = data.reduce((s, d) => s + d.v, 0), hL = data.reduce((s, d) => s + lines(d.l, 78, 8.2).length * 3.5 + 2, 0);
        need(Math.max(44, hL + 14)); font(9.6, 'bold', C.navy); const TL = doc.splitTextToSize(T(t), CW - 30); TL.forEach((l, k) => doc.text(l, M, y + k * 4.4)); font(7.4, 'bold', src === 'Pretest' ? C.abu : C.ungu); doc.text(T(src.toUpperCase()), W - M, y, {align:'right'}); y += TL.length * 4.4 + 2;
        donut(M + 19, y + 16, 15, 8.5, data, tot, 'jawaban'); const ye = legend(M + 44, y + 5, data, CW - 44); y = Math.max(y + 36, ye) + 4;
        if (i < pil.length - 1) { doc.setDrawColor(...C.line); doc.line(M, y - 2, W - M, y - 2); y += 2; }
      });
    }

    /* ===== 6. Masukan & testimoni ===== */
    const tks = [...teksOf(pre).map(x => ['Pretest', ...x]), ...teksOf(fb).map(x => ['Posttest/feedback', ...x])];
    if (tks.length || (fb.testimoni || []).length) {
      sec('Masukan & testimoni', 'jawaban terbuka');
      defin([['Isi', 'Jawaban terbuka peserta apa adanya. Jawaban kosong seperti "-" atau "tidak ada" disembunyikan. Testimoni hanya dari peserta yang mengizinkan.']]);
      (fb.testimoni || []).forEach(t => { const L = lines(`"${t.isi}"`, CW - 16, 9.4); const h = L.length * 4.3 + 12; need(h + 3); doc.setFillColor(...tint(C.emas, .86)); doc.roundedRect(M, y, CW, h, 2, 2, 'F'); font(26, 'bold', C.emas); doc.text('"', M + 3, y + 11); font(9.4, 'italic', C.ink); L.forEach((l, i) => doc.text(l, M + 11, y + 7 + i * 4.3)); font(8.2, 'bold', C.navy); doc.text(T(`${t.nama || 'Peserta'}${t.instansi ? ' · ' + t.instansi : ''}`), M + 11, y + h - 3.4); y += h + 3; });
      tks.forEach(([src, t, a]) => { const L = a.map(x => lines(x, CW - 12, 8.8)); const h = L.reduce((s, x) => s + x.length * 3.9 + 2, 0) + 12; need(Math.min(h, 60));
        const y0 = y; doc.setDrawColor(...C.line); doc.setFillColor(255, 255, 255); font(9.4, 'bold', C.navy); const TL = doc.splitTextToSize(T(t), CW - 40); TL.forEach((l, k) => doc.text(l, M, y + 4 + k * 4.3)); font(7.4, 'bold', src === 'Pretest' ? C.abu : C.ungu); doc.text(T(`${src.toUpperCase()} · ${a.length}`), W - M, y + 4, {align:'right'}); y += TL.length * 4.3 + 4;
        y += 1.5; L.forEach(x => { need(x.length * 3.9 + 5); doc.setFillColor(...C.soft); doc.roundedRect(M, y - 3.9, CW, x.length * 3.9 + 3.6, 1.4, 1.4, 'F'); doc.setFillColor(...(src === 'Pretest' ? C.abu : C.ungu)); doc.roundedRect(M, y - 3.9, 1.1, x.length * 3.9 + 3.6, .5, .5, 'F'); font(8.8, 'normal', C.ink); x.forEach((l, i) => doc.text(l, M + 4.5, y + i * 3.9)); y += x.length * 3.9 + 4.4; }); y += 3; void y0; });
    }

    /* ===== 7. Penjualan ===== */
    sec('Penjualan', 'halaman kelas');
    defin([['Sumber', 'Order berstatus Lunas dari halaman kelas (Midtrans). Pembayaran manual/transfer di luar halaman kelas tidak ikut terhitung.']]);
    grid([['Omzet', rp((j.jual || {}).omzet), 'order lunas', C.navy], ['Order lunas', (j.jual || {}).order || 0, '', C.ungu], ['Kursi terjual', (j.jual || {}).peserta || 0, '', C.tosca], ['Diskon diberikan', rp((j.jual || {}).diskon), '', C.oranye]].concat(j.voucher ? [[`Voucher ${j.voucher.kode}`, `${j.voucher.terpakai}/${j.voucher.kuota || '-'}`, `potongan ${rp(j.voucher.potongan)}`, C.emas]] : []), 4);
    const link = (lab, url) => { need(6); font(9.2, 'bold', C.ungu); doc.textWithLink(T(lab), M, y, {url}); const w2 = doc.getTextWidth(T(lab)); doc.setDrawColor(...C.ungu); doc.line(M, y + .7, M + w2, y + .7); y += 6; };
    link('Buka LMS Pakarify  ->', LMS_URL); link('Buka Operasional Kelas di Tools untuk memperbarui report  ->', 'https://aliirawants.github.io/pakarify-tools/#ops');

    /* ===== 8. Daftar peserta ===== */
    if ((j.daftar || []).length) {
      sec('Daftar peserta', `${j.daftar.length} orang`);
      doc.autoTable({startY:y, head:[['Nama', 'Paket', 'Progres', 'Login', 'Grup WA', 'Presensi', 'Pre', 'Post', 'Sertifikat']], body:j.daftar.map(p => [T(p.nama), T(p.paket), p.progres + '%', p.login ? 'Ya' : '-', p.grup ? 'Ya' : '-', p.presensi ? 'Ya' : '-', p.pre ?? '-', p.post ?? '-', p.sertifikat ? 'Ya' : '-']),
        margin:{left:M, right:M, top:18, bottom:18}, theme:'plain', styles:{font:'helvetica', fontSize:8.2, cellPadding:{top:2.2, bottom:2.2, left:1.8, right:1.8}, textColor:C.ink, valign:'middle'}, headStyles:{fillColor:C.navy, textColor:255, fontStyle:'bold'}, alternateRowStyles:{fillColor:[249, 248, 254]},
        columnStyles:{0:{cellWidth:42, fontStyle:'bold'}, 2:{cellWidth:30}, 3:{halign:'center'}, 4:{halign:'center'}, 5:{halign:'center'}, 6:{halign:'center'}, 7:{halign:'center'}, 8:{halign:'center'}},
        didParseCell:d => { if (d.section === 'body' && d.column.index >= 3 && d.column.index !== 6 && d.column.index !== 7) d.cell.styles.textColor = d.cell.raw === 'Ya' ? C.hijau : [180, 178, 195]; if (d.section === 'body' && d.column.index === 2) d.cell.styles.textColor = [255, 255, 255, 0]; },
        didDrawCell:d => { if (d.section !== 'body' || d.column.index !== 2) return; const v = parseFloat(d.cell.raw) || 0, x = d.cell.x + 1.8, yy = d.cell.y + d.cell.height / 2 - 1.3, w = d.cell.width - 13; doc.setFillColor(...C.soft); doc.roundedRect(x, yy, w, 2.6, 1.2, 1.2, 'F'); doc.setFillColor(...(v >= 100 ? C.hijau : v >= 50 ? C.biru : C.emas)); doc.roundedRect(x, yy, Math.max(1.2, w * Math.min(100, v) / 100), 2.6, 1.2, 1.2, 'F'); font(7.4, 'bold', C.ink); doc.text(`${v}%`, d.cell.x + d.cell.width - 1.6, yy + 2.3, {align:'right'}); }});
      y = doc.lastAutoTable.finalY + 6;
    }

    /* ===== daftar isi (bisa diklik) + kaki halaman ===== */
    doc.setPage(1); let ty = tocY;
    toc.forEach((s, i) => { doc.setFillColor(...(i % 2 ? [255, 255, 255] : C.soft)); doc.rect(M, ty - 4.4, CW, 6.6, 'F'); font(9.6, 'bold', C.emas); doc.text(String(i + 1).padStart(2, '0'), M + 3, ty); font(9.6, 'normal', C.ink); doc.textWithLink(T(s.t), M + 12, ty, {pageNumber:s.page}); font(9.6, 'bold', C.navy); doc.text(`hal. ${s.page}`, W - M - 3, ty, {align:'right'}); doc.link(M, ty - 4.4, CW, 6.6, {pageNumber:s.page}); ty += 6.6; });
    const N = doc.getNumberOfPages();
    for (let i = 1; i <= N; i++) { doc.setPage(i); doc.setDrawColor(...C.line); doc.setLineWidth(.2); doc.line(M, H - 12, W - M, H - 12); font(7.4, 'normal', C.mut); const ft = T(`Report Kelas · ${j.kelas.judul}`); doc.text(ft.length > 78 ? ft.slice(0, 76) + '…' : ft, M, H - 7.5); doc.text(`Halaman ${i} dari ${N}`, W - M, H - 7.5, {align:'right'}); if (i > 1) { font(7.4, 'bold', C.ungu); const hw = doc.getTextWidth(`Halaman ${i} dari ${N}`); font(7.4, 'bold', C.ungu); doc.textWithLink('Daftar isi', W - M - hw - 6, H - 7.5, {pageNumber:1, align:'right'}); } }
    doc.save(`Report Kelas - ${T(j.kelas.judul).replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 80)}.pdf`);
    toast('PDF report terunduh', 'ok');
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-rpprompt],[data-rptempel],[data-rppdf]'); if (!t) return;
    const c = S.classes.find(x => x.id === OPS.cid), j = c && OPS.rep[c.id]; if (!j || j.err) return toast('Report belum siap', 'err');
    if (t.hasAttribute('data-rpprompt')) { const txt = promptRingkas(j); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Prompt ringkasan disalin. Tempel di ChatGPT/Claude, lalu klik "Tempel ringkasan".', 'ok'), () => { openModal(`<div class="mh"><div><h3>Salin manual</h3></div><button class="icon-btn" data-mclose aria-label="Tutup">×</button></div><div class="mb"><textarea class="ta" style="width:100%;min-height:340px" readonly>${esc(txt)}</textarea></div>`); }); return; }
    if (t.hasAttribute('data-rptempel')) return tempel(j, c);
    if (t.hasAttribute('data-rppdf')) return pdf(j, c).catch(er => toast('PDF gagal dibuat: ' + er.message, 'err'));
  });
  const css = document.createElement('style');
  css.textContent = `.rpsec{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:#fbfaff;margin:6px 0 4px}.rpsec h3{margin-top:0}
.rpai p{margin:4px 0;font-size:13.5px;line-height:1.55}.rph4{margin:12px 0 4px;font-size:13px;color:#10016f}.rpmeta{font-size:12px;margin:8px 0 0}.rpnew{color:#c0262d}
.rpbars{display:grid;gap:6px;margin:4px 0 6px}.rpb{display:grid;grid-template-columns:minmax(0,1fr) 34% 56px;gap:10px;align-items:center;font-size:12.5px}.rpb i{display:block;height:9px;border-radius:99px;background:#eceaf7;overflow:hidden}.rpb i b{display:block;height:100%;background:#10016f;border-radius:99px}.rpb em{font-style:normal;font-weight:700;color:#10016f}
.rptw{overflow-x:auto}.rpt th{font-size:11.5px;white-space:nowrap}.rpt td{font-size:12.5px;white-space:nowrap}.rpprog{display:inline-block;width:54px;height:6px;border-radius:99px;background:#eceaf7;overflow:hidden;vertical-align:middle;margin-right:5px}.rpprog b{display:block;height:100%;background:#16a34a}
.rpy{color:#15803d;font-weight:700}.rpn{color:#a3a3b5}
.rpviz{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:6px 0}.rpcard{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:#fff}.rpcard .rph4{margin-top:0}
.rpdn{display:flex;gap:16px;align-items:center;margin:6px 0 10px}.rpd{width:112px;height:112px;border-radius:50%;flex:none;display:grid;place-items:center}.rpd span{width:66px;height:66px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center}.rpd b{font-size:20px;color:#10016f;line-height:1}.rpd small{font-size:10.5px;color:var(--ink3)}
.rpdn ul{list-style:none;margin:0;padding:0;display:grid;gap:6px;flex:1;min-width:0;max-width:460px}.rpdn li{display:flex;gap:8px;align-items:center;font-size:12.5px}.rpdn li i{width:10px;height:10px;border-radius:3px;flex:none}.rpdn li span{flex:1;min-width:0}.rpdn li b{color:#10016f;white-space:nowrap}.rpdn li small{color:var(--ink3);font-weight:500}
.rpfun{display:grid;gap:6px}.rpfr{display:grid;grid-template-columns:1fr 150px;gap:10px;align-items:center}.rpfb{display:flex;justify-content:center}.rpfb b{display:block;color:#fff;font-size:12px;text-align:center;padding:5px 0;border-radius:7px}.rpfr span{font-size:12.5px;font-weight:600}.rpfr small{display:block;font-weight:400;color:var(--ink3);font-size:11px}
.rpvb{display:flex;gap:26px;justify-content:center;align-items:flex-end;height:170px}.rpvb>div{display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}.rpvb em{font-style:normal;font-weight:800;font-size:18px}.rpvb i{display:flex;align-items:flex-end;width:54px;height:110px;background:#f3f1fb;border-radius:8px;overflow:hidden}.rpvb i b{display:block;width:100%;border-radius:8px}.rpvb span{font-size:12.5px;font-weight:700;text-align:center}.rpvb small{display:block;font-weight:400;color:var(--ink3);font-size:11px}
.rpnaik{display:flex;flex-direction:column;justify-content:center;background:#f6f5fb}.rpnaik.up{background:#ecfdf3}.rpnaik small{color:var(--ink3)}.rpnaik b{font-size:40px;color:#9492a8;line-height:1.1}.rpnaik.up b{color:#16a34a}.rpnaik p{margin:4px 0 0;font-size:12.5px}
.rpdef{margin:2px 0 8px;font-size:12.5px}.rpdef summary{cursor:pointer;color:#5b2be0;font-weight:700}.rpdef dl{display:grid;grid-template-columns:140px 1fr;gap:4px 12px;margin:8px 0 0;background:#f6f5fb;border-radius:10px;padding:10px 12px}.rpdef dt{font-weight:700;color:#10016f}.rpdef dd{margin:0}
@media(max-width:760px){.rpviz{grid-template-columns:1fr}}`;
  document.head.appendChild(css);
  window.RPT = {html, pdf, otomatis, promptRingkas};
})();
