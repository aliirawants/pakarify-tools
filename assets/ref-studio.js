/* Upload / Prompting gambar halaman kelas dari library referensi desain (assets/ref-library.js).
   Satu gambar referensi = satu prompt. Prompt + gambar referensi ditempel ke ChatGPT, hasilnya diupload lagi di sini. */
(function () {
  const L = window.REFLIB; if (!L) return;
  const e = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const KX = 'pkt-reflib-extra', KP = 'pkt-reflib-pal';
  const IMG = (r, s) => r.src || ('https://i.pinimg.com/' + (s || '474x') + '/' + r.img);
  const PIN = r => r.pin ? 'https://id.pinterest.com/pin/' + r.pin + '/' : (r.link || '');
  const LBL = Object.fromEntries(L.kat);
  const extra = () => { try { return JSON.parse(localStorage.getItem(KX) || '[]'); } catch (_) { return []; } };
  const semua = () => L.refs.concat(extra());
  const byId = id => semua().find(r => r.id === id);
  const nama = r => r.nama || (LBL[r.kat] || 'Referensi') + ' ' + String(r.no || '').padStart(2, '0');
  // rekomendasi kategori per tempat gambar
  const SLOT = {
    hero: {t:'Gambar utama', l:'gambar utama', ratio:'landscape lebar 16:9 (subjek di tengah, sisakan ruang di kiri-kanan karena akan dipotong sedikit)', kat:['template', 'fav', 'cover', 'dashboard', 'app']},
    out: {t:'Gambar hasil kerja', l:'gambar hasil kerja', ratio:'persegi 1:1', kat:['template', 'dashboard', 'app', 'web', 'tools', 'fav']}
  };
  const ST = {kat:'template', pilih:null, pal:localStorage.getItem(KP) !== '0', ctx:null, tambah:false};

  function prompt(sel) {
    const c = ST.ctx, s = SLOT[c.slot], t = sel.tpl;
    const ok = v => v && !/^(output|hasil|gambar|judul|deskripsi)\s*\d*$/i.test(String(v).trim()) && !/^klik untuk/i.test(String(v).trim());
    const isi = [c.judul, c.deskripsi].filter(ok).join(' — ');
    const gaya = t ? t.gaya : sel.r.gaya;
    const warna = t || ST.pal ? `Warna: ganti warna referensi ke palet brand Pakarify, tapi pertahankan kontras dan mood-nya. ${L.pal}.` : 'Warna: ikuti palet gambar referensi.';
    return `Buatkan SATU gambar untuk ${s.l} halaman kelas Pakarify (platform kelas online skill digital).

Kelas: ${c.kelas || '-'}
Hasil yang dibawa pulang peserta: ${isi || c.kelas || '-'}
Tampilkan hasil ini lewat SATU benda saja (misalnya layar laptop atau HP yang menampilkan hasilnya). Jangan jadikan daftar fitur atau papan berisi banyak kartu.

Referensi: aku lampirkan SATU gambar referensi utama. Tiru komposisinya, sudut kamera, proporsi karakter, pencahayaan, material, dan tingkat detailnya semirip mungkin. Isinya diganti sesuai kelas di atas.
Arah gambar: ${gaya}
${warna}

Wajib:
- SATU ide visual yang langsung kebaca dalam 1 detik. Maksimal 3 elemen utama, sisanya ruang kosong.
- Rasio ${s.ratio}.
- Karakter, objek, dan isi layar orisinal. Jangan menyalin karakter, logo, merek, atau teks dari referensi.
- Tulisan di gambar paling banyak 3 label pendek bahasa Indonesia, ejaan benar dan diawali huruf besar. Tanpa judul atau kalimat panjang.

Jangan:
- Papan tulis, slide, atau infografik berisi banyak kartu dan ikon kecil.
- Karakter 3D "default AI" (cowok kacamata dengan lanyard dan senyum template, pose pembawa acara yang mempersilakan).
- Kamera datar dari depan dengan cahaya rata di semua sisi.
- Dekorasi tambahan yang tidak diminta: badge, coretan, bintang, dan konfeti berlebihan.
- Blur, tangan atau jari aneh, teks rusak, watermark.`;
  }

  function grid() {
    const k = ST.kat;
    if (k === 'template') return `<div class="rf-grid tpl">${L.tpl.map(t => `<button class="rf-it ${ST.pilih === t.id ? 'on' : ''}" data-rfpick="${t.id}"><span class="rf-col">${t.refs.slice(0, 3).map(id => { const r = byId(id); return r ? `<img src="${e(IMG(r, '236x'))}" alt="" loading="lazy">` : ''; }).join('')}</span><b>${e(t.nama)}</b><small>${e(t.untuk)}</small></button>`).join('')}</div>`;
    const list = semua().filter(r => k === 'fav' ? r.fav : r.kat === k);
    return `<div class="rf-grid">${list.map(r => `<button class="rf-it ${ST.pilih === r.id ? 'on' : ''}" data-rfpick="${r.id}" title="${e(r.gaya)}">${r.img || r.src ? `<img src="${e(IMG(r))}" alt="" loading="lazy" onerror="this.style.opacity=.15">` : '<span class="rf-noimg">Lihat di Pinterest</span>'}<b>#${String(r.no || '').padStart(2, '0')}${r.fav ? ' ★' : ''}${r.id[0] === 'x' ? ' · tambahan' : ''}</b></button>`).join('') || '<p class="muted">Belum ada referensi di kategori ini.</p>'}</div>`;
  }

  function detail() {
    if (ST.tambah) return `<div class="rf-det"><h4 style="margin:0 0 6px">Tambah referensi</h4><p class="muted" style="font-size:12.5px;margin:0 0 8px">Tersimpan di browser ini. Di Pinterest: klik kanan gambar › Salin alamat gambar.</p>
      <label for="rfL">Link pin Pinterest</label><input id="rfL" type="url" placeholder="https://id.pinterest.com/pin/…">
      <label for="rfS">Link gambar (opsional)</label><input id="rfS" type="url" placeholder="https://i.pinimg.com/…">
      <label for="rfK">Kategori</label><select id="rfK">${L.kat.filter(x => x[0] !== 'template' && x[0] !== 'fav').map(x => `<option value="${x[0]}">${e(x[1])}</option>`).join('')}</select>
      <label for="rfG">Gaya yang disuka (bahasa bebas, mis. "karakter 3D lucu, latar biru, ada HP besar")</label><textarea id="rfG" style="min-height:70px"></textarea>
      <div class="oth-row" style="margin-top:10px;display:flex;gap:8px"><button class="btn pri sm" data-rfadd>Simpan referensi</button><button class="btn soft sm" data-rftambah>Batal</button></div></div>`;
    const id = ST.pilih; if (!id) return `<div class="rf-det rf-kosong"><b>Pilih satu gaya di kiri</b><p class="muted">Mulai dari <b>Template Pakarify</b>: sudah disesuaikan dengan warna dan kebutuhan halaman kelas. Atau pilih satu referensi, nanti prompt-nya dibuat khusus dari gambar itu.</p></div>`;
    const t = L.tpl.find(x => x.id === id), r = t ? null : byId(id); if (!t && !r) return '';
    const sel = {tpl:t, r}, refs = t ? t.refs.map(byId).filter(Boolean) : [r];
    const lampir = refs[0];
    return `<div class="rf-det"><div class="rf-big ${refs.length > 1 ? 'multi' : ''}">${refs.map((x, i) => x.img || x.src ? `<a href="${e(IMG(x, '736x'))}" target="_blank" rel="noopener" title="Buka gambar ukuran penuh" class="${i ? 'mood' : 'main'}"><img src="${e(IMG(x, '736x'))}" alt="">${refs.length > 1 ? `<em>${i ? 'Mood saja' : 'Lampirkan ini'}</em>` : ''}</a>` : '').join('')}</div>
      <div class="rf-meta"><b>${e(t ? t.nama : nama(r))}</b><span class="chip">${e(t ? 'Template Pakarify' : LBL[r.kat] || '')}</span>${refs.map((x, i) => PIN(x) ? `<a class="chip" href="${e(PIN(x))}" target="_blank" rel="noopener">Pinterest${refs.length > 1 ? ' ' + (i + 1) : ''} ↗</a>` : '').join('')}</div>
      ${t ? `<p class="muted" style="font-size:12.5px;margin:4px 0 0">Cocok untuk: ${e(t.untuk)}</p>` : `<label class="oth-chk" style="margin-top:6px"><input type="checkbox" data-rfpal ${ST.pal ? 'checked' : ''}> Ubah ke warna Pakarify</label>`}
      <label for="rfP" style="margin-top:8px">Prompt (bisa diedit)</label><textarea id="rfP" style="min-height:200px;font-size:12.5px">${e(prompt(sel))}</textarea>
      <div class="rf-acts"><button class="btn pri sm" data-rfcopy>Salin prompt</button><button class="btn sec sm" data-rfimg>Buka gambar referensi</button><button class="btn soft sm" data-rfup>Upload hasil</button></div>
      <p class="muted" style="font-size:12px;margin:6px 0 0">Cara pakai: salin prompt, tempel di ChatGPT, lalu lampirkan SATU gambar referensi ${refs.length > 1 ? 'yang bertanda \"Lampirkan ini\"' : 'ini'} (ChatGPT tidak bisa membuka link Pinterest). Satu referensi hasilnya lebih tajam daripada banyak. Klik Buka gambar referensi, lalu salin atau simpan gambarnya dan lampirkan. Hasilnya upload di sini.</p></div>`;
  }

  function paint() {
    const host = document.getElementById('rfBody'); if (!host) return;
    const s = SLOT[ST.ctx.slot], ex = extra().length;
    const kat = s.kat.concat(L.kat.map(x => x[0]).filter(k => !s.kat.includes(k)));
    const n = k => k === 'template' ? L.tpl.length : k === 'fav' ? semua().filter(r => r.fav).length : semua().filter(r => r.kat === k).length;
    host.innerHTML = `<div class="rf-kat">${kat.filter(k => n(k)).map(k => `<button data-rfkat="${k}" aria-pressed="${ST.kat === k}">${e(LBL[k])} <i>${n(k)}</i></button>`).join('')}<button data-rftambah class="rf-add">+ Tambah referensi${ex ? ' (' + ex + ')' : ''}</button></div>
      <div class="rf-wrap"><div class="rf-left">${grid()}</div>${detail()}</div>`;
  }

  async function salinGambar(urls) {
    try {
      const blobs = await Promise.all(urls.map(async u => { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = u; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; cv.getContext('2d').drawImage(im, 0, 0); return new Promise(r => cv.toBlob(r, 'image/png')); }));
      await navigator.clipboard.write([new ClipboardItem({'image/png': blobs[0]})]);
      toast(urls.length > 1 ? 'Gambar referensi 1 tersalin. Tempel di ChatGPT, lalu buka gambar lainnya dan lampirkan juga.' : 'Gambar referensi tersalin. Tempel (Ctrl/Cmd + V) di ChatGPT.');
      if (urls.length > 1) urls.slice(1).forEach(u => window.open(u, '_blank', 'noopener'));
    } catch (_) { urls.forEach(u => window.open(u, '_blank', 'noopener')); toast('Gambar dibuka di tab baru. Simpan, lalu lampirkan di ChatGPT.', 'info'); }
  }

  function klik(ev) {
    const box = ev.target.closest('#rfBody'); if (!box) return;
    const b = ev.target.closest('button,input'); if (!b) return;
    if (b.dataset.rfkat) { ST.kat = b.dataset.rfkat; ST.tambah = false; return paint(); }
    if (b.dataset.rfpick) { ST.pilih = b.dataset.rfpick; ST.tambah = false; paint(); if (innerWidth < 760) document.querySelector('#rfBody .rf-det')?.scrollIntoView({behavior:'smooth'}); return; }
    if (b.hasAttribute('data-rfpal')) { ST.pal = b.checked; localStorage.setItem(KP, ST.pal ? '1' : '0'); const p = document.getElementById('rfP'), id = ST.pilih; if (p) p.value = prompt({r:byId(id)}); return; }
    if (b.hasAttribute('data-rftambah')) { ST.tambah = !ST.tambah; return paint(); }
    if (b.hasAttribute('data-rfadd')) {
      const link = document.getElementById('rfL').value.trim(), src = document.getElementById('rfS').value.trim(), kat = document.getElementById('rfK').value, gaya = document.getElementById('rfG').value.trim();
      if (!link && !src) return toast('Isi link pin atau link gambar dulu', 'err');
      const m = link.match(/\/pin\/(\d+)/), x = extra(), no = semua().filter(r => r.kat === kat).length + 1;
      const r = {id:'x' + Date.now().toString(36), pin:m ? m[1] : '', link, src, kat, no, gaya:gaya || 'follow the attached reference image closely', nama:(LBL[kat] || 'Referensi') + ' ' + String(no).padStart(2, '0') + ' (tambahan)'};
      x.push(r); localStorage.setItem(KX, JSON.stringify(x)); ST.tambah = false; ST.kat = kat; ST.pilih = r.id; toast('Referensi ditambahkan'); return paint();
    }
    if (b.hasAttribute('data-rfcopy')) { const t = document.getElementById('rfP').value; return navigator.clipboard.writeText(t).then(() => toast('Prompt tersalin. Tempel di ChatGPT bersama gambar referensinya.')).catch(() => { const p = document.getElementById('rfP'); p.select(); toast('Teks sudah dipilih. Tekan Ctrl/Cmd + C.', 'info'); }); }
    if (b.hasAttribute('data-rfimg')) { const t = L.tpl.find(x => x.id === ST.pilih), r = t ? byId(t.refs[0]) : byId(ST.pilih); return r && (r.img || r.src) ? salinGambar([IMG(r, '736x')]) : toast('Referensi ini belum punya link gambar', 'err'); }
    if (b.hasAttribute('data-rfup') || b.hasAttribute('data-rfupload')) { const f = ST.ctx.onUpload; closeModal(); f && f(); }
  }
  document.addEventListener('click', klik);

  // tempel gambar (Ctrl+V) atau seret file ke jendela library: langsung diunggah
  const buka = () => { const m = document.getElementById('modal'); return !!(document.getElementById('rfBody') && m && m.classList.contains('on')); };
  const ambil = (f, dari) => { if (!f || !/^image\//.test(f.type) || !buka() || !(ST.ctx && ST.ctx.onFile)) return false; const cb = ST.ctx.onFile; closeModal(); toast(dari + ', mengunggah…', 'info'); cb(f); return true; };
  document.addEventListener('paste', ev => { if (!buka()) return; const it = [...((ev.clipboardData && ev.clipboardData.items) || [])].find(x => x.kind === 'file' && /^image\//.test(x.type));
    if (it) { ev.preventDefault(); ambil(it.getAsFile(), 'Gambar ditempel'); } else if (!/INPUT|TEXTAREA/.test((ev.target && ev.target.tagName) || '')) toast('Clipboard belum berisi gambar. Salin gambarnya dulu (klik kanan › Salin gambar), lalu Ctrl+V lagi.', 'info'); });
  document.addEventListener('dragover', ev => { if (buka() && [...(ev.dataTransfer.types || [])].includes('Files')) { ev.preventDefault(); document.getElementById('mbox').classList.add('rf-drop'); } });
  document.addEventListener('dragleave', ev => { const m = document.getElementById('mbox'); if (m && !ev.relatedTarget) m.classList.remove('rf-drop'); });
  document.addEventListener('drop', ev => { if (!buka()) return; const f = [...(ev.dataTransfer.files || [])].find(x => /^image\//.test(x.type)); if (f) { ev.preventDefault(); ambil(f, 'Gambar diterima'); } });

  window.REFS = {
    open(ctx) {
      ST.ctx = ctx; ST.tambah = false; if (!SLOT[ctx.slot].kat.includes(ST.kat) && ST.kat !== 'template') ST.kat = 'template';
      openModal(`<div class="mh"><div><h3>${e(SLOT[ctx.slot].t)}: upload atau prompting</h3><p>${ctx.judul && !/^output\s*\d+$/i.test(ctx.judul) ? 'Untuk: <b>' + e(ctx.judul) + '</b>. ' : ''}Pilih gaya dari library referensi, salin prompt-nya ke ChatGPT, lalu upload hasilnya. Sudah punya gambar? Langsung upload.</p></div><button class="icon-btn" data-mclose aria-label="Tutup">${(window.ICON && ICON.x) || '×'}</button></div>
        <div class="mb" id="rfBody"></div><div class="mf">${ctx.onFile ? '<span class="rf-paste">Punya gambar di clipboard? Tekan <kbd>Ctrl</kbd>+<kbd>V</kbd> di sini, atau seret file ke jendela ini</span>' : ''}<button class="btn sec" data-mclose>Tutup</button><button class="btn pri" data-rfupload>Upload gambar</button></div>`);
      document.getElementById('mbox').classList.add('wide');
      document.querySelector('#mbox [data-rfupload]').onclick = () => { const f = ST.ctx.onUpload; closeModal(); f && f(); };
      paint();
    }
  };

  const css = document.createElement('style');
  css.textContent = `#rfBody{gap:12px}
.rf-paste{margin-right:auto;font-size:12.5px;color:#6B6680;align-self:center}.rf-paste kbd{font:600 11px/1 inherit;border:1px solid #D9D4E8;border-bottom-width:2px;border-radius:5px;padding:2px 5px;background:#fff;color:#2A2540}
#mbox.rf-drop{outline:3px dashed #5C39DC;outline-offset:-10px}
.rf-kat{display:flex;gap:6px;flex-wrap:wrap}.rf-kat button{border:1px solid var(--line,#E8E5F0);background:#fff;border-radius:999px;padding:6px 12px;font:600 12.5px/1.2 inherit;color:inherit;cursor:pointer}.rf-kat button i{font-style:normal;opacity:.55;margin-left:3px}.rf-kat button[aria-pressed=true]{background:#5C39DC;border-color:#5C39DC;color:#fff}.rf-kat .rf-add{border-style:dashed;color:#5C39DC}
.rf-wrap{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(300px,1fr);gap:16px;align-items:start}
.rf-left{max-height:min(62vh,640px);overflow:auto;padding-right:4px}
.rf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px}.rf-grid.tpl{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
.rf-it{border:2px solid transparent;background:#F6F5FA;border-radius:14px;padding:6px;text-align:left;cursor:pointer;display:grid;gap:5px;font:inherit;color:inherit}.rf-it:hover{border-color:#CFC4FF}.rf-it.on{border-color:#5C39DC;background:#F2EEFF}
.rf-it>img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:9px;background:#E8E5F0}.rf-it b{font-size:12px;line-height:1.3}.rf-it small{font-size:11.5px;color:#8E89A0;line-height:1.35}
.rf-col{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}.rf-col img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:7px;background:#E8E5F0}
.rf-noimg{aspect-ratio:3/4;display:grid;place-items:center;border-radius:9px;background:#fff;font-size:11px;color:#8E89A0;text-align:center}
.rf-det{position:sticky;top:0;display:grid;gap:4px;background:#fff;border:1px solid var(--line,#E8E5F0);border-radius:18px;padding:14px}.rf-det label{font-size:12.5px;font-weight:600;margin-top:4px}.rf-kosong{text-align:center;padding:40px 18px;color:#55516A}
.rf-big{display:grid;gap:6px}.rf-big.multi{grid-template-columns:repeat(3,1fr)}.rf-big img{width:100%;max-height:300px;object-fit:contain;border-radius:12px;background:#F6F5FA;display:block}.rf-big.multi img{aspect-ratio:3/4;object-fit:cover;max-height:none}.rf-big a{position:relative;display:block}.rf-big em{position:absolute;left:6px;bottom:6px;font:700 10.5px/1 inherit;font-style:normal;background:#fff;color:#26006F;padding:4px 7px;border-radius:99px}.rf-big a.main{outline:3px solid #5C39DC;border-radius:12px}.rf-big a.mood{opacity:.55}
.rf-meta{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px}.rf-meta b{font-size:14px;margin-right:2px}.rf-meta a.chip{text-decoration:none;color:#5C39DC;background:#F2EEFF}
.rf-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
@media(max-width:760px){.rf-kat{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;margin:0 -4px}.rf-kat button{flex:none}.rf-wrap{grid-template-columns:1fr}.rf-left{max-height:none}.rf-det{position:static}.rf-grid{grid-template-columns:repeat(3,1fr)}.rf-grid.tpl{grid-template-columns:1fr 1fr}}`;
  document.head.appendChild(css);
})();
