/* =====================================================================
   Meta Ads · draft iklan otomatis dari data kelas (Marketing → CPR → Meta Ads, Halaman Kelas, setelah Publish)
   ---------------------------------------------------------------------
   - Satu System User token untuk semuanya, disimpan di Script Properties Apps Script (META_ADS_TOKEN).
     Token tidak pernah disimpan di browser dan tidak pernah dikirim balik.
   - "Buat draft iklan" membuat campaign Sales + 1 ad set + 1 iklan per gambar di akun pakarify_01,
     SEMUA berstatus PAUSED. Pola mengikuti campaign yang sudah ada (mis. "gee2 kurniawan"):
     objective Sales, budget harian di campaign (bawaan Rp130.000), pixel "ai1" event Purchase,
     Indonesia 18+, Advantage+ audience & placement, saran minat dari Target Ads riset topik.
   - Backend: backend/meta-ads/MetaAds.gs (action metaAds*).
   ===================================================================== */
(function () {
  const MA = {st: null, bisnis: '1470952367936534'};
  const CTA = [['SIGN_UP', 'Daftar'], ['LEARN_MORE', 'Pelajari selengkapnya'], ['APPLY_NOW', 'Ajukan sekarang'], ['BOOK_NOW', 'Pesan sekarang'], ['SHOP_NOW', 'Beli sekarang']];
  const rp = n => 'Rp' + Math.round(+n || 0).toLocaleString('id-ID');
  const butuhLive = () => { if (isLive()) return true; toast('Fitur Meta Ads butuh Tools terhubung ke Sheet (passcode).', 'err'); return false; };

  async function status(paksa) {
    if (MA.st && !paksa) return MA.st;
    MA.st = await call('metaAdsStatus'); return MA.st;
  }

  /* ---------- Koneksi: tempel token ---------- */
  async function openKoneksi(lanjut) {
    if (!butuhLive()) return;
    openModal(`<div class="mh"><div><h3>Meta Ads · koneksi</h3><p>Satu System User token untuk semua kelas dan iklan. Disimpan di server Apps Script, tidak di browser.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
      <div class="mb"><div class="parse wait" id="maSt">Memeriksa koneksi…</div>
        <details class="setup" style="margin-top:12px"><summary class="btn ghost sm" style="display:inline-flex">Cara membuat token (sekali saja)</summary><ol style="margin-top:10px;font-size:13px;line-height:1.6">
          <li>Buat app (sekali): <a href="https://developers.facebook.com/apps/creation/" target="_blank" rel="noopener">developers.facebook.com → Create app</a> → tipe <b>Business</b> / "Other", nama "Pakarify Tools", portofolio bisnis <b>BM Pakarify</b> → tambahkan produk <b>Marketing API</b>.</li>
          <li>Buka <a href="https://business.facebook.com/latest/settings/system_users?business_id=${MA.bisnis}" target="_blank" rel="noopener">Business Settings → System users</a> → pilih <b>Conversions API System User</b> (atau buat baru, role Admin) → <b>Assign assets</b>: akun iklan <b>pakarify_01</b> (Full control), Page <b>Pakarify Indonesia</b>, dataset <b>ai1</b>, dan app <b>Pakarify Tools</b>.</li>
          <li><b>Generate token</b> → pilih app <b>Pakarify Tools</b> → masa berlaku <b>Never</b> → centang <code>ads_management</code>, <code>ads_read</code>, <code>business_management</code>, <code>pages_show_list</code>, <code>pages_read_engagement</code> → Generate.</li>
          <li>Salin token, tempel di bawah, tekan <b>Simpan token</b>.</li></ol></details>
        <div class="fld" style="margin-top:12px"><label for="maTok">System User token</label><input id="maTok" type="password" autocomplete="off" spellcheck="false" placeholder="Tempel token di sini"><span class="hint">Dikirim langsung ke Apps Script dan dicek ke Meta sebelum disimpan.</span></div>
        <div id="maPage"></div></div>
      <div class="mf"><button class="btn ghost" id="maOff">Putuskan</button><button class="btn sec" data-mclose>Tutup</button><button class="btn pri" id="maSave">Simpan token</button></div>`);
    const tampil = st => {
      const o = $('#maSt'); if (!o) return;
      if (!st.terhubung) { o.className = 'parse bad'; o.textContent = 'Belum terhubung. Tempel System User token.'; $('#maPage').innerHTML = ''; return; }
      o.className = 'parse ok';
      o.innerHTML = `Terhubung sebagai <b>${esc(st.user || '')}</b> · akun iklan <b>${esc(st.akunNama || st.akun)}</b> (${esc(st.mataUang || '')}) · pixel <b>${esc(st.pixelNama || st.pixel)}</b> · Page <b>${esc((st.page && st.page.name) || 'belum ada')}</b>${st.ig ? ` · Instagram <b>${esc(st.ig.username || st.ig.id)}</b>` : ''}`;
      $('#maPage').innerHTML = (st.pages || []).length > 1 ? `<div class="fld" style="margin-top:10px"><label for="maPg">Facebook Page untuk iklan</label><select id="maPg">${st.pages.map(p => `<option value="${esc(p.id)}" ${st.page && st.page.id === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>` : '';
      if ($('#maPg')) $('#maPg').onchange = async e => { try { MA.st = await call('metaAdsToken', {pageId:e.target.value}); toast('Page iklan diganti'); tampil(MA.st); } catch (err) { toast(err.message, 'err'); } };
    };
    try { tampil(await status(true)); } catch (e) { const o = $('#maSt'); if (o) { o.className = 'parse bad'; o.textContent = e.message; } }
    $('#maSave').onclick = async () => {
      const t = $('#maTok').value.trim(); if (!t) return toast('Tempel token dulu', 'err');
      const b = $('#maSave'); b.disabled = true; b.textContent = 'Mengecek ke Meta…';
      try { MA.st = await call('metaAdsToken', {token:t}); $('#maTok').value = ''; tampil(MA.st); toast('Token Meta tersimpan'); if (lanjut) { closeModal(); lanjut(); } }
      catch (e) { toast(e.message, 'err'); } finally { b.disabled = false; b.textContent = 'Simpan token'; }
    };
    $('#maOff').onclick = async () => { try { MA.st = await call('metaAdsToken', {hapus:true}); tampil(MA.st); toast('Token Meta dihapus dari server'); } catch (e) { toast(e.message, 'err'); } };
  }

  /* ---------- Data default dari kelas ---------- */
  function brief(c) { let a = {}; try { a = JSON.parse(c.briefData || '{}') || {}; } catch (_) {} return a.kelas || a.ecourse || null; }
  function namaNarsum(c) { const n = narsumOf(c), s = String((n && n.nama) || c.pembicara || '').replace(/^(dr|prof|ir|drs?)\.?\s+/i, '').replace(/,.*$/, '').trim(); return (s.split(/\s+/).pop() || '').toLowerCase(); }
  const namaCampaignDasar = x => { const t = torTopik(x, torOfClass(x) || {}), w = String((t && t.tool) || '').toLowerCase().replace(/\(.*?\)/g, '').split(/[+/,]/)[0].replace(/[^a-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean); return w.length > 1 ? w.map(v => v[0]).join('') : w[0] || ''; };
  function namaCampaign(c) {
    const kata = String(c.judul || '').replace(/^Masterclass\s*/i, '').split(':')[0].toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !/^(dan|untuk|dengan|dari|di|ke|yang|the|for|and)$/.test(w));
    const t = torTopik(c, torOfClass(c) || {}), tool = String((t && t.tool) || '').toLowerCase().replace(/\(.*?\)/g, '').split(/[+/,]/)[0].replace(/[^a-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
    const dasar = tool.length > 1 ? tool.map(w => w[0]).join('') : tool[0] || (kata.length > 2 ? kata.slice(0, 3).map(w => w[0]).join('') : kata.join('')), ada = S.classes.filter(x => x !== c && namaCampaignDasar(x) === dasar).length;
    return `${dasar}${ada + 1} ${namaNarsum(c)}`.trim();
  }
  function teksIklan(c, d) {
    const judul = String(c.judul || '').replace(/^Masterclass\s*/i, ''), n = narsumOf(c), sub = (d && d.subjudul) || '';
    const ben = ((d && d.benefit) || []).filter(Boolean).slice(0, 5);
    const hook = (d && d.deskripsi) ? String(d.deskripsi).split(/(?<=[.!?])\s/)[0] : sub;
    return [hook ? `🔥 ${hook}` : '', `Lewat *Masterclass ${judul.split(':')[0]}*, Bapak/Ibu belajar praktik langsung dari nol sampai punya output yang bisa dipakai kerja.`,
      `📅 ${torTanggal(c)} · 19.00–21.00 WIB via Zoom`, (n || c.pembicara) ? `👤 Narasumber: ${(n && n.nama) || c.pembicara}` : '',
      ben.length ? ben.map(b => `✅ ${b}`).join('\n') : '', 'Kuota terbatas, daftar sekarang 👇'].filter(Boolean).join('\n\n');
  }
  function gambarKandidat(d) {
    const L = []; const add = (u, l) => { if (/^https?:\/\//.test(String(u || '')) && !L.some(x => x.url === u)) L.push({url:u, label:l}); };
    if (d) { add(d.lp && d.lp.heroImg, 'Gambar utama halaman'); (d.outputs || []).forEach((o, i) => add(o.img, 'Hasil kerja ' + (i + 1))); add(d.narsum && d.narsum.foto, 'Foto narasumber'); }
    return L;
  }
  const kataMinat = t => String(t || '').replace(/\b(minat|jabatan|interest|job title|usia)\b\s*:?/gi, ',').split(/[,;/\n]| dan /).map(s => s.replace(/[()]/g, '').trim()).filter(s => s.length > 2 && s.length < 40).slice(0, 10);
  const tglIso = d => d ? iso(d) : '';

  /* ---------- Modal buat draft ---------- */
  async function openDraft(cid) {
    if (!butuhLive()) return;
    const c = S.classes.find(x => x.id === cid); if (!c) return toast('Pilih kelas dulu', 'err');
    let st; try { st = await status(); } catch (e) { return toast('Meta Ads: ' + e.message, 'err'); }
    if (!st.terhubung) return openKoneksi(() => openDraft(cid));
    const d = brief(c), url = (d && d.lp && d.lp.url) || '', topik = torTopik(c, torOfClass(c) || {}), mulai = startOf(c);
    const hari = mulai ? new Date(mulai.getTime() - 864e5) : null, hariIni = today0();
    const G = gambarKandidat(d), up = [];   // up: {b64, nama, src}
    openModal(`<div class="mh"><div><h3>Draft iklan Meta · ${esc(shortT(c.judul, 60))}</h3><p>Dibuat di akun <b>${esc(st.akunNama || st.akun)}</b> dengan status <b>Paused</b>. Cek lalu publish sendiri di Ads Manager.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
      <div class="mb ma-form">
        <div id="maRiw"></div>
        <div class="grid2"><div class="fld"><label for="maNm">Nama campaign</label><input id="maNm" value="${esc(namaCampaign(c))}"></div>
          <div class="fld"><label for="maBud">Budget harian (campaign)</label><input id="maBud" type="number" min="20000" step="5000" value="130000"><span class="hint" id="maBudH"></span></div></div>
        <div class="fld"><label for="maUrl">Link halaman kelas</label><input id="maUrl" value="${esc(url)}" placeholder="https://pakarify.com/kelas/…">${url ? '' : '<span class="hint" style="color:#B4231B">Halaman kelas belum di-publish. Publish dulu di Design → Halaman Kelas, atau tempel link manual.</span>'}<span class="hint">UTM ditambahkan otomatis.</span></div>
        <div class="grid2"><div class="fld"><label for="maMul">Mulai tayang</label><input id="maMul" type="date" value="${tglIso(hariIni)}"></div>
          <div class="fld"><label for="maSel">Berhenti (18.00 WIB)</label><input id="maSel" type="date" value="${tglIso(hari && hari >= hariIni ? hari : null)}"><span class="hint">${hari ? 'Bawaan: H-1 kelas' : 'Kelas belum punya tanggal di Jadwal'}</span></div></div>
        <div class="fld"><label for="maJdl">Judul (headline)</label><input id="maJdl" maxlength="255" value="${esc(String(c.judul || '').replace(/^Masterclass\s*/i, 'Masterclass '))}"></div>
        <div class="fld"><label for="maTks">Teks utama</label><textarea id="maTks" style="min-height:190px;font-family:var(--f)">${esc(teksIklan(c, d))}</textarea></div>
        <div class="grid2"><div class="fld"><label for="maCta">Tombol</label><select id="maCta">${CTA.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
          <div class="fld"><label>Saran umur (Advantage+ audience)</label><div style="display:flex;gap:6px;align-items:center"><input id="maU1" type="number" min="18" max="25" value="18" style="width:80px"> – <input id="maU2" type="number" min="25" max="65" value="35" style="width:80px"></div></div></div>
        <div class="fld"><label>Saran minat <span class="muted" style="font-weight:500">· dari Target Ads riset topik, Meta tetap boleh menjangkau di luarnya</span></label>
          <div style="display:flex;gap:8px"><input id="maQ" style="flex:1" value="${esc(kataMinat(topik && topik.targetAds).join(', '))}" placeholder="mis. GIS, remote sensing, kehutanan"><button class="btn sec sm" id="maCari" type="button">Cari minat</button></div><div id="maMinat" class="ma-minat"></div></div>
        <div class="fld"><label>Gambar iklan <span class="muted" style="font-weight:500">· 1 iklan per gambar, maks 8. Rasio 1:1 atau 4:5 paling aman.</span></label>
          <div class="ma-img" id="maImg"></div>
          <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><label class="btn sec sm" style="cursor:pointer">Upload gambar<input type="file" class="sr" id="maUp" accept="image/jpeg,image/png,image/webp" multiple></label><input id="maImgUrl" style="flex:1;min-width:200px" placeholder="atau tempel link gambar lalu Enter"></div></div>
      </div>
      <div class="mf"><button class="btn ghost" id="maKon">Koneksi</button><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="maGo">Buat draft (Paused)</button></div>`);
    $('#mbox').classList.add('wide');
    const pilih = new Set(G.slice(0, 1).map(g => g.url));
    const minatPilih = new Map();
    const rImg = () => { $('#maImg').innerHTML = G.map(g => `<label class="${pilih.has(g.url) ? 'on' : ''}" title="${esc(g.label)}"><input type="checkbox" data-maimg="${esc(g.url)}" ${pilih.has(g.url) ? 'checked' : ''}><img src="${esc(g.url)}" alt="" referrerpolicy="no-referrer" loading="lazy"><span>${esc(g.label)}</span></label>`).join('')
      + up.map((u, i) => `<label class="on"><input type="checkbox" checked data-maup="${i}"><img src="${u.src}" alt=""><span>${esc(u.nama)}</span></label>`).join('') || '<p class="muted" style="font-size:12.5px">Belum ada gambar dari halaman kelas. Upload gambar iklan (mis. hasil Instagram Studio).</p>'; };
    rImg();
    $('#maImg').addEventListener('change', e => { const t = e.target; if (t.dataset.maimg) { t.checked ? pilih.add(t.dataset.maimg) : pilih.delete(t.dataset.maimg); } if (t.dataset.maup) up.splice(+t.dataset.maup, 1); rImg(); });
    $('#maUp').onchange = async e => { for (const f0 of [...e.target.files]) { try { const f = await fotoKecil(f0, 1440); const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f); }); up.push({b64, nama:f0.name, src:URL.createObjectURL(f)}); } catch (err) { toast(err.message, 'err'); } } e.target.value = ''; rImg(); };
    $('#maImgUrl').onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); const u = e.target.value.trim(); if (!/^https?:\/\//.test(u)) return toast('Tempel link gambar (https://…)', 'err'); G.push({url:u, label:'Link'}); pilih.add(u); e.target.value = ''; rImg(); };
    const budH = () => { const b = +$('#maBud').value || 0, a = $('#maMul').value, z = $('#maSel').value; const n = a && z ? Math.max(1, Math.round((new Date(z) - new Date(a)) / 864e5) + 1) : 0; $('#maBudH').textContent = n ? `${n} hari × ${rp(b)} ≈ ${rp(n * b)} maksimal` : ''; };
    ['#maBud', '#maMul', '#maSel'].forEach(s => $(s).addEventListener('input', budH)); budH();
    const rMinat = L => { $('#maMinat').innerHTML = L.length ? L.map(m => `<label><input type="checkbox" data-mamin="${esc(m.id)}" ${minatPilih.has(m.id) ? 'checked' : ''}> ${esc(m.name)}${m.size ? ` <small>${(m.size / 1e6).toFixed(1)} jt</small>` : ''}</label>`).join('') : '<span class="muted" style="font-size:12.5px">Tidak ada minat yang cocok. Coba kata kunci lain (bahasa Inggris sering lebih banyak hasil).</span>';
      $$('#maMinat [data-mamin]').forEach(i => i.onchange = () => { const m = L.find(x => x.id === i.dataset.mamin); i.checked ? minatPilih.set(m.id, m) : minatPilih.delete(m.id); }); };
    $('#maCari').onclick = async () => { const q = $('#maQ').value.split(',').map(s => s.trim()).filter(Boolean); if (!q.length) return; const b = $('#maCari'); b.disabled = true; b.textContent = 'Mencari…';
      try { const j = await call('metaAdsMinat', {q}); const seen = new Set(); j.minat.forEach(m => { if (!seen.has(m.dari)) { seen.add(m.dari); minatPilih.set(m.id, m); } }); rMinat(j.minat); } catch (e) { toast(e.message, 'err'); } finally { b.disabled = false; b.textContent = 'Cari minat'; } };
    if ($('#maQ').value) $('#maCari').click();
    $('#maKon').onclick = () => { closeModal(); openKoneksi(() => openDraft(cid)); };
    call('metaAdsRiwayat', {kelasId:c.id}).then(j => { const L = j.riwayat || []; if (L.length && $('#maRiw')) $('#maRiw').innerHTML = `<div class="kode-warn" style="margin:0 0 10px">Kelas ini sudah punya ${L.length} draft iklan: ${L.slice(0, 3).map(x => `<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.nama)}</a> (${fmt(new Date(x.waktu))})`).join(', ')}. Membuat lagi akan menambah campaign baru.</div>`; }).catch(() => {});
    $('#maGo').onclick = async () => {
      const gambar = [...pilih].map(u => ({url:u, nama:'pakarify-' + c.id})).concat(up.map(u => ({b64:u.b64, nama:u.nama})));
      const p = {kelasId:c.id, nama:$('#maNm').value.trim(), url:$('#maUrl').value.trim(), budget:+$('#maBud').value, mulai:$('#maMul').value, selesai:$('#maSel').value,
        judul:$('#maJdl').value.trim(), teks:$('#maTks').value.trim(), cta:$('#maCta').value, umurMin:+$('#maU1').value, umurMax:+$('#maU2').value, minat:[...minatPilih.values()].map(m => ({id:m.id, name:m.name})), gambar};
      if (!p.nama) return toast('Isi nama campaign', 'err'); if (!/^https:\/\//.test(p.url)) return toast('Link halaman kelas belum ada', 'err');
      if (!gambar.length) return toast('Pilih minimal satu gambar', 'err'); if (!p.selesai) return toast('Isi tanggal berhenti tayang', 'err');
      if (p.selesai < p.mulai) return toast('Tanggal berhenti sebelum tanggal mulai', 'err');
      const b = $('#maGo'); b.disabled = true; b.textContent = `Membuat ${gambar.length} iklan…`;
      try {
        const r = await call('metaAdsBuat', p);
        openModal(`<div class="mh"><div><h3>Draft iklan sudah dibuat</h3><p>${esc(r.nama)} · ${r.iklan.length} iklan · status Paused</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
          <div class="mb"><p style="font-size:13.5px">Belum ada biaya yang keluar. Cek gambar, teks, Page/Instagram, dan budget di Ads Manager, lalu aktifkan campaign-nya kalau sudah oke.</p>${r.catatan ? `<p class="muted" style="font-size:12.5px;margin-top:8px">Catatan: ${esc(r.catatan)}</p>` : ''}</div>
          <div class="mf"><button class="btn sec" data-mclose>Tutup</button><a class="btn pri" href="${esc(r.link)}" target="_blank" rel="noopener">Buka di Ads Manager ↗</a></div>`);
        toast('Draft iklan Meta dibuat (Paused)');
      } catch (e) { toast(e.message, 'err'); b.disabled = false; b.textContent = 'Coba lagi'; }
    };
  }

  /* ---------- Pilih kelas (dari Marketing) ---------- */
  function openPilih() {
    if (!butuhLive()) return;
    const L = ordered().filter(c => ACTIVE(c));
    openModal(`<div class="mh"><div><h3>Meta Ads · buat draft iklan</h3><p>Pilih kelas. Iklan dibuat dengan status Paused.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${ICON.x}</button></div>
      <div class="mb"><div class="fld"><label for="maCls">Kelas</label><select id="maCls">${L.map(c => `<option value="${esc(c.id)}">${esc(shortT(c.judul, 90))}${brief(c) && brief(c).lp && brief(c).lp.url ? '' : ' · halaman belum publish'}</option>`).join('')}</select></div></div>
      <div class="mf"><button class="btn ghost" id="maKon2">Koneksi Meta</button><button class="btn sec" data-mclose>Batal</button><button class="btn pri" id="maNext">Lanjut</button></div>`);
    $('#maNext').onclick = () => { const id = $('#maCls').value; closeModal(); openDraft(id); };
    $('#maKon2').onclick = () => { closeModal(); openKoneksi(); };
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-metaads]'); if (!t) return; e.preventDefault();
    const v = t.dataset.metaads; if (v === 'koneksi') return openKoneksi(); if (v === 'pilih') return openPilih();
    closeModal(); openDraft(v || (typeof bfC === 'function' && bfC() && bfC().id));
  });

  window.MetaAds = {openDraft, openKoneksi, openPilih, status};
})();
