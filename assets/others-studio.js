/* =====================================================================
   DESIGN › OTHERS — 4 desain otomatis dari data kelas:
   Poster 4:5, Thumbnail LMS 16:9, Virtual Background Zoom, Cover Rekaman Zoom.
   Data: Jadwal Kelas + brief Halaman Kelas (judul, narasumber, harga, hasil kerja, gambar)
   + Database Narasumber (foto). Semua teks bisa diedit; disimpan di browser per kelas.
   Poster: 2 gambar melayang (upload) yang bisa digeser, diubah ukuran, hapus latar,
   bayangan, dan efek melayang. Render PNG di browser (assets/vendor/html-to-image.js).
   VBG bisa dikirim ke LMS (item "Virtual Background Zoom" di tahap Saat Kelas).
   ===================================================================== */
(function () {
  const SIZE = {poster:[1080, 1350], thumb:[1280, 720], ecthumb:[1080, 1350], vbg:[1920, 1080], cover:[1920, 1080]};
  const LBL = {poster:'Poster 4:5', thumb:'Thumbnail LMS', ecthumb:'Thumbnail E-course', vbg:'Virtual Background Zoom', cover:'Cover Rekaman Zoom'};
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const ST = {cid:'', tab:store.get('pkt-oth-tab', 'poster'), cut:{}, busy:{}, drag:null};
  const BASE = () => location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
  const e2 = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[m]));
  const PROXY = u => /^https?:\/\//i.test(u || '') && !String(u).startsWith(location.origin) && !/wsrv\.nl|^blob:|^data:/.test(u) ? 'https://wsrv.nl/?url=' + encodeURIComponent(u) + '&w=2000&we' : u;

  /* ---------- data otomatis dari kelas ---------- */
  // Sumber data brief: yang sedang dibuka di Design (belum disimpan pun) → draf di browser → yang tersimpan di Sheet
  function briefAll(c) {
    try { if (typeof BF !== 'undefined' && BF && BF.cid === c.id && BF.all && (BF.all.kelas || BF.all.ecourse)) return {b:BF.all, src:BF.fromDraft ? 'draf' : 'buka'}; } catch (_) {}
    try { const dr = store.get('pkt-brief-' + c.id, null); if (dr && (dr.kelas || dr.ecourse)) return {b:dr, src:'draf'}; } catch (_) {}
    let b = {}; try { b = JSON.parse(c.briefData || '{}') || {}; } catch (_) {}
    if (!b.kelas && typeof bfBase === 'function') { try { return {b:Object.assign({}, b, {kelas:bfBase(c, 'kelas')}), src:'bawaan'}; } catch (_) {} }   // Halaman Kelas belum dibuat: pakai isi bawaannya (dari TOR & Jadwal)
    return {b, src:'sheet'};
  }
  // hasil kerja cadangan dari TOR (judul modul) kalau Halaman Kelas belum punya hasil kerja
  function hasilTor(c) {
    try { const t = typeof torOfClass === 'function' ? torOfClass(c) : null; return ((t && t.modul) || []).map(m => ({judul:String(m.judul || '').replace(/^modul\s*\d+\s*[—–:-]\s*/i, '').trim(), deskripsi:''})).filter(o => o.judul); } catch (_) { return []; }
  }
  // link s.id halaman (kelas / e-course): ambil dari sumber mana pun yang sudah punya (yang dibuka, draf, atau Sheet)
  function sidOf(c, ec) {
    const k = ec ? 'ecourse' : 'kelas', src = [];
    try { if (typeof BF !== 'undefined' && BF && BF.cid === c.id && BF.all) src.push(BF.all); } catch (_) {}
    try { src.push(store.get('pkt-brief-' + c.id, null)); } catch (_) {}
    try { src.push(JSON.parse(c.briefData || '{}')); } catch (_) {}
    for (const b of src) { const l = b && b[k] && b[k].lp; if (l && l.sid) return String(l.sid); }
    return '';
  }
  function kelasBrief(c) { return briefAll(c).b.kelas || null; }
  function ecBrief(c) { return briefAll(c).b.ecourse || null; }
  // versi desain: kelas live atau e-course. Bawaan: e-course kalau kelas sudah Done/lewat dan halaman e-course sudah ada.
  function ecBawaan(c) {
    const e = ecBrief(c); if (!e) return false;
    const st = typeof startOf === 'function' ? startOf(c) : null, n = Math.max(1, +c.sesi || 1), lewat = st && (new Date(st.getTime() + n * 864e5) < new Date());
    return /done|selesai/i.test(String(c.progress || '')) || !!lewat;
  }
  // Thumbnail E-course selalu memakai data e-course, apa pun versi desain yang dipilih
  function withT(t, fn) { const p = ST.forT; ST.forT = t; try { return fn(); } finally { ST.forT = p; } }
  function modeOf(c, o) { if ((ST.forT || ST.tab) === 'ecthumb') return 'ecourse'; o = o || cfg(c.id); return o.mode === 'ecourse' || o.mode === 'live' ? o.mode : (ecBawaan(c) ? 'ecourse' : 'live'); }
  function TK(o, c) {   // teks ubahan untuk versi yang aktif
    if (modeOf(c, o) !== 'ecourse') return (o.teks = o.teks || {});
    if (!o.teksEc) o.teksEc = /e-?course/i.test(String((o.teks || {}).tag || '') + (o.teks || {}).label) ? Object.assign({}, o.teks) : {};
    return o.teksEc;
  }
  function rpK(n) { n = Math.round(+n || 0); if (!n) return ''; return n >= 1000 ? (Math.round(n / 100) / 10).toString().replace(/\.0$/, '') + 'K' : String(n); }
  function hargaOf(k, ec) {
    const rp = v => { const m = String(v || '').toLowerCase().replace(/\s/g, '').match(/(\d+(?:[.,]\d+)*)(rb|k|jt)?/); if (!m) return 0; let n = +m[1].replace(/[.,]/g, ''); if (m[2] === 'rb' || m[2] === 'k') n *= 1000; if (m[2] === 'jt') n *= 1e6; return n; };
    if (!k || !k.lp || !k.lp.harga) { const P = ((k && k.paket) || []).filter(p => p && !p.off && rp(p.harga) > 0).map(p => ({tampil:rp(p.harga), normal:rp(p.coret)})).sort((a, b) => a.tampil - b.tampil)[0];
      return P ? {harga:rpK(P.tampil), coret:P.normal > P.tampil ? rpK(P.normal) : ''} : {harga:'[HARGA]K', coret:'[CORET]K'}; }
    const H = k.lp.harga, tg = /^\d{4}-\d{2}-\d{2}$/.test(H.eb || k.lp.earlyBird || '') ? (H.eb || k.lp.earlyBird) : '';
    if (ec) { const h = H.ecourse || {}, n = +h.normal || 0, e = +h.eb || 0; if (!n) return {harga:'[HARGA]K', coret:''}; return e > 0 && e < n ? {harga:rpK(e), coret:rpK(n)} : {harga:rpK(n), coret:''}; }
    const rows = ['starter', 'professional'].map(x => H[x]).filter(Boolean).map(h => { const n = +h.normal || 0, e = +h.eb || 0, on = !!tg && e > 0 && e < n; return {tampil:on ? e : n, normal:n}; }).filter(r => r.tampil > 0);
    if (!rows.length) return {harga:'[HARGA]K', coret:'[CORET]K'};
    const m = rows.sort((a, b) => a.tampil - b.tampil)[0];
    return {harga:rpK(m.tampil), coret:m.normal > m.tampil ? rpK(m.normal) : ''};
  }
  function tanggalOf(c) {
    const d = typeof startOf === 'function' ? startOf(c) : null; const t = typeof torTanggal === 'function' ? torTanggal(c) : '';
    if (!d) return t || 'Tanggal menyusul';
    const n = Math.max(1, +c.sesi || 1), e = new Date(d); e.setDate(e.getDate() + n - 1);
    return (n > 1 ? `${HARI[d.getDay()]}–${HARI[e.getDay()]}` : HARI[d.getDay()]) + ', ' + t;
  }
  // keterangan hasil kerja: cukup frasa pertama yang pendek, tanpa titik-titik panjang
  const ringkasHasil = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (!s) return '';
    const hk = s.match(/^([^.!?]{8,64})[.!?](\s|$)/); if (hk && /^(dapatkan|kuasai|pelajari|bangun|bawa|otomasi|otomatiskan|hemat|raih|pamerkan|kantongi|buat|susun|miliki|punya|pahami|ciptakan|rancang|hasilkan|percepat|tingkatkan|siapkan|kuasai)/i.test(hk[1].trim())) return hk[1].trim();   // hook manfaat dari prompt brief   // hook manfaat dari prompt brief
    const f = s.split(/[,.;:()–—]| - /)[0].trim(); if (f.length <= 34) return f; const w = f.split(' '); let o = ''; for (const x of w) { if ((o + ' ' + x).trim().length > 30) break; o = (o + ' ' + x).trim(); } return o; };
  const pendek = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const t = s.slice(0, n); return t.slice(0, Math.max(t.lastIndexOf(' '), n - 12)).replace(/[,;:\s]+$/, '') + '…'; };
  function auto(c, mode) {
    const ec = (mode || modeOf(c)) === 'ecourse', kk = kelasBrief(c) || {}, ke = ec ? (ecBrief(c) || {}) : null;
    const k = ec ? Object.assign({}, kk, ke, {narsum:Object.assign({}, kk.narsum || {}, (ke && ke.narsum) || {}), lp:Object.assign({}, kk.lp || {}, (ke && ke.lp) || {}), outputs:(ke && (ke.outputs || []).some(o => o && o.judul) ? ke.outputs : kk.outputs)}) : kk;
    const n = typeof narsumOf === 'function' ? narsumOf(c) : null, judulPenuh = String(c.judul || '');
    const label0 = /:/.test(judulPenuh) ? judulPenuh.split(':')[0].trim() : 'Masterclass', label = ec ? 'E-course ' + label0.replace(/^(masterclass|e-?course)\s*/i, '').trim() : label0;
    const judul = String(k.judul || (/:/.test(judulPenuh) ? judulPenuh.split(':').slice(1).join(':') : judulPenuh.replace(/^Masterclass\s*/i, ''))).trim();
    const ns = k.narsum || {}, h = ec ? hargaOf(ke, true) : hargaOf(k), outs0 = (k.outputs || []).filter(o => o && String(o.judul || '').trim() && !/^output\s*\d+$/i.test(o.judul)), outs = outs0.length ? outs0 : hasilTor(c);
    const lpL = ec ? ((ke && ke.lp) || {}) : (k.lp || {}), url = String(sidOf(c, ec) || lpL.sid || lpL.url || '').replace(/^https?:\/\//, '').replace(/\/$/, '');   // link s.id dipakai kalau sudah dibuat saat Publish
    const ilus = (k.lp && k.lp.heroImg) || ((k.outputs || []).find(o => o && o.img) || {}).img || '';
    return {
      ec, tag:ec ? ('E-course ' + String(c.kategori || '')).trim().toUpperCase() : String(c.kategori || 'Kelas Live').toUpperCase(), label, judul,
      tanggal:ec ? 'Akses kapan saja' : tanggalOf(c), jam:ec ? `Video rekaman ${Math.max(1, +c.sesi || 1)} sesi` : ((typeof opsJam === 'function' && opsJam(c)) || '19.00 – 21.00 WIB'),
      harga:h.harga, coret:h.coret, benefit:ec ? 'Dapatkan Rekaman, Materi, Ebook & Sertifikat Terverifikasi!' : 'Dapatkan Recording, Ebook Modul & Sertifikat Terverifikasi!',
      link:url || 'pakarify.com/kelas', narsum:ns.nama || (n && n.nama) || c.pembicara || '[Nama narasumber]',
      peran:ns.peran || ns.jabatan || (n && n.jabatan) || '', foto:ns.foto || (n && typeof fotoList === 'function' && fotoList(n)[0]) || '',
      hashtag:'#UpgradeSkillbersamaPakar', tahun:String((typeof startOf === 'function' && startOf(c) || new Date()).getFullYear()),
      hasil:(outs.length ? outs : [{judul:'Hasil kerja 1'}, {judul:'Hasil kerja 2'}, {judul:'Hasil kerja 3'}]).slice(0, 6).map(o => ({t:String(o.judul).trim(), d:ringkasHasil(o.deskripsi)})),
      ilus, _ok:{harga:h.harga !== '[HARGA]K', hasil:outs.length > 0, link:!!url, ilus:!!ilus, foto:!!(ns.foto || (n && typeof fotoList === 'function' && fotoList(n)[0])), peran:!!(ns.peran || ns.jabatan || (n && n.jabatan)), tanggal:ec || !!(typeof startOf === 'function' && startOf(c)), narsum:!!(ns.nama || (n && n.nama) || c.pembicara)}};
  }
  // data yang belum ada di sumbernya: tampil sebagai pemberitahuan + tombol ke tempat mengisinya
  const KURANG = [
    {k:'tanggal', t:['poster', 'cover'], l:'Tanggal kelas', di:'Jadwal › edit kelas › Tanggal Mulai', go:'jadwal'},
    {k:'narsum', t:['poster', 'thumb', 'ecthumb', 'cover'], l:'Nama narasumber', di:'Jadwal › edit kelas › Pembicara, atau Halaman Kelas', go:'jadwal'},
    {k:'foto', t:['poster', 'cover'], l:'Foto narasumber', di:'Narasumber › Database Narasumber (foto), atau Halaman Kelas', go:'narsum'},
    {k:'peran', t:['poster', 'thumb', 'ecthumb', 'cover'], l:'Peran/jabatan narasumber', di:'Narasumber › Database Narasumber (jabatan)', go:'narsum'},
    {k:'harga', t:['poster'], l:'Harga & harga coret', di:'Halaman Kelas › Pengaturan Harga Kelas', go:'harga'},
    {k:'hasil', t:['poster'], l:'Hasil yang dibawa pulang', di:'Halaman Kelas › bagian Hasil kerja', go:'halaman'},
    {k:'link', t:['poster'], l:'Link daftar', di:'Halaman Kelas › Publish halaman kelas', go:'halaman'},
    {k:'ilus', t:['poster', 'thumb', 'ecthumb', 'vbg'], l:'Ilustrasi/ikon kelas', di:'Halaman Kelas › gambar hero atau gambar Hasil kerja (atau upload di bawah)', go:'halaman'}];
  const GO_LBL = {jadwal:'Buka Jadwal', narsum:'Buka Narasumber', harga:'Buka Pengaturan Harga', halaman:'Buka Halaman Kelas'};
  function kurangHtml(c, t, a, o) {
    let draf = '';
    try { const ba = briefAll(c), saved = JSON.parse(c.briefData || '{}') || {}; if (ba.src === 'bawaan') draf = '<div class="oth-warn" style="background:#EEF4FF;border-color:#C9D8FF;color:#1E3A8A"><b>Halaman Kelas kelas ini belum dibuat.</b> Sementara desain memakai isi bawaan dari TOR & Jadwal (harga bawaan, hasil dari judul modul TOR). Buat & simpan Halaman Kelas supaya isinya sesuai.</div>'; else if (ba.src !== 'sheet' && JSON.stringify(ba.b.kelas || null) !== JSON.stringify(saved.kelas || null)) draf = '<div class="oth-warn" style="background:#EEF4FF;border-color:#C9D8FF;color:#1E3A8A"><b>Memakai isian Halaman Kelas yang belum disimpan.</b> Desain sudah ikut isianmu, tapi tekan <b>Simpan</b> di Halaman Kelas supaya tersimpan untuk tim dan bisa dipakai di perangkat lain.</div>'; } catch (_) {}
    return draf + kurangHtml0(c, t, a, o);
  }
  function kurangHtml0(c, t, a, o) {
    const L2 = KURANG.filter(x => x.t.includes(t) && !a._ok[x.k] && !(x.k === 'ilus' ? o.ilus.src : x.k === 'hasil' ? TK(o, c).hasil : TK(o, c)[x.k]));
    if (!L2.length) return '<div class="oth-ok">✓ Semua data desain ini sudah terisi otomatis dari kelas.</div>';
    return `<div class="oth-warn"><b>Lengkapi dulu supaya terisi otomatis</b><ul style="margin:6px 0 0;padding-left:18px">${L2.map(x => `<li style="margin:5px 0"><b>${x.l}</b>: isi di ${x.di}. <button class="btn soft xs" data-othgo="${x.go}">${GO_LBL[x.go]}</button></li>`).join('')}</ul><p style="margin:6px 0 0;font-size:12px">Setelah diisi, buka lagi tab Others: datanya ikut otomatis. Bisa juga diedit langsung di gambar lewat tombol Edit manual.</p></div>`;
  }
  /* ---------- simpanan per kelas (browser) ---------- */
  const KEY = cid => 'pkt-oth-' + cid;
  function cfg(cid) { const s = store.get(KEY(cid), null) || {}; return Object.assign({teks:{}, fl:[null, null], ilus:{src:'', rmbg:false, shadow:true, float:true}, fotoCut:true}, s); }
  function simpan(cid, o) { try { store.set(KEY(cid), o); } catch (e) { toast('Penyimpanan browser penuh: gambar terlalu besar. Pakai gambar yang lebih kecil.', 'err'); } }
  function dataFor(c) { const o = cfg(c.id), a = auto(c, modeOf(c, o)), T = TK(o, c); const d = Object.assign({}, a, T, {ec:a.ec});
    if (/^s\.id\//i.test(a.link) && T.link && !/s\.id\//i.test(T.link)) d.link = a.link; /* link s.id selalu menang atas link panjang lama */ d.hasil = Array.isArray(T.hasil) ? T.hasil : a.hasil; d.ilusSrc = o.ilus.src || a.ilus; return {d, o, a}; }

  /* ---------- CSS bersama (pratinjau & render) ---------- */
  const F = 'assets/fonts/poppins/poppins-latin-';
  const CSS = `@font-face{font-family:'PoppinsO';font-weight:400;src:url('${F}400-normal.woff2') format('woff2')}@font-face{font-family:'PoppinsO';font-weight:500;src:url('${F}500-normal.woff2') format('woff2')}@font-face{font-family:'PoppinsO';font-weight:600;src:url('${F}600-normal.woff2') format('woff2')}@font-face{font-family:'PoppinsO';font-weight:700;src:url('${F}700-normal.woff2') format('woff2')}@font-face{font-family:'PoppinsO';font-weight:800;src:url('${F}800-normal.woff2') format('woff2')}@font-face{font-family:'PoppinsO';font-weight:800;font-style:italic;src:url('${F}800-italic.woff2') format('woff2')}@font-face{font-family:'PoppinsO';font-weight:500;font-style:italic;src:url('${F}700-italic.woff2') format('woff2')}
.ot{position:relative;overflow:hidden;font-family:PoppinsO,Poppins,sans-serif;color:#2A0A5C;box-sizing:border-box}.ot *{box-sizing:border-box}.ot .ab{position:absolute}
.ot .grad{background:linear-gradient(90deg,#F2546B 0%,#D9467F 45%,#9B3FD6 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.ot .fx{position:relative;perspective:1200px;display:flex;align-items:center;justify-content:center}.ot .fx .art{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:100%;height:100%}
.ot .fx .art img{max-width:100%;max-height:100%;object-fit:contain;display:block}.ot .fx.shd .art img{filter:drop-shadow(0 22px 20px rgba(59,15,122,.32))}
.ot .fx.f3d .art{transform:rotateX(12deg) rotateY(-12deg) translateY(-14px)}.ot .fx .floor{display:none;position:absolute;left:18%;right:18%;bottom:-2%;height:9%;border-radius:50%;background:radial-gradient(ellipse,rgba(59,15,122,.28) 0%,rgba(59,15,122,0) 70%)}.ot .fx.shd .floor,.ot .fx.f3d .floor{display:block}
.ot .fl{position:absolute;z-index:6}.ot .fl img{width:100%;height:auto;display:block}.ot .fl.shd img{filter:drop-shadow(0 16px 16px rgba(30,10,70,.32))}.ot .fl.f3d img{transform:perspective(900px) rotateX(10deg) rotateY(-14deg) translateY(-8px)}
.ot .ph{display:flex;align-items:center;justify-content:center;background:#EFE7FA;border:3px dashed #C9B6EC;border-radius:18px;color:#6B5A86;font-weight:600;text-align:center;padding:12px}
.ot .ck{flex:none}.ot .nw{white-space:nowrap}
@media screen{.oth-anim .fx.f3d .art{animation:othFl 4.5s ease-in-out infinite}.oth-anim .fl.f3d img{animation:othFl2 4.5s ease-in-out infinite}}
@keyframes othFl{0%,100%{transform:rotateX(12deg) rotateY(-12deg) translateY(-14px)}50%{transform:rotateX(12deg) rotateY(-12deg) translateY(-28px)}}
@keyframes othFl2{0%,100%{transform:perspective(900px) rotateX(10deg) rotateY(-14deg) translateY(-8px)}50%{transform:perspective(900px) rotateX(10deg) rotateY(-14deg) translateY(-20px)}}
@media (prefers-reduced-motion:reduce){.oth-anim .fx.f3d .art,.oth-anim .fl.f3d img{animation:none}}`;
  // perkecil huruf sampai muat: data-fit="w" (satu baris) atau "h" (kotak tinggi tetap)
  const FIT = `(function(root){root.querySelectorAll('[data-fit]').forEach(function(el){var mx=+el.dataset.max||+parseFloat(getComputedStyle(el).fontSize),mn=+el.dataset.min||12,box=el.parentElement,s=mx;el.style.fontSize=s+'px';var cs=getComputedStyle(box),room=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),hroom=box.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);var over=function(){return el.dataset.fit==='h'?el.scrollHeight>hroom+1:el.scrollWidth>room+1};while(over()&&s>mn){s-=1;el.style.fontSize=s+'px'}})})`;
  function fit(root) { try { (0, eval)(FIT)(root); } catch (e) { console.warn(e); } }

  /* ---------- ikon kecil ---------- */
  const IC = {
    cal:c => `<svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`,
    clock:c => `<svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    zoom:'<svg width="26" height="26" viewBox="0 0 26 26"><rect width="26" height="26" rx="7" fill="#2D8CFF"/><rect x="5" y="8.5" width="11" height="9" rx="2.2" fill="#fff"/><path d="M17 11.5l4-2.6v8.2l-4-2.6z" fill="#fff"/></svg>',
    ig:c => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="${c}"/></svg>`,
    web:c => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>`,
    play:c => `<svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z" fill="${c}"/></svg>`,
    video:c => `<svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3z"/></svg>`,
    inf:c => `<svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"><path d="M6.5 8.5c-2 0-3.5 1.6-3.5 3.5s1.5 3.5 3.5 3.5c3.5 0 7.5-7 11-7 2 0 3.5 1.6 3.5 3.5s-1.5 3.5-3.5 3.5c-3.5 0-7.5-7-11-7z"/></svg>`,
    check:'<svg class="ck" width="28" height="28" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#FFD84D"/><path d="M7 12.5l3.2 3.2 6.3-6.7" fill="none" stroke="#2A0A5C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    blue:'<svg width="1.25em" height="1.25em" viewBox="0 0 24 24" style="vertical-align:-.28em;margin-right:.35em"><circle cx="12" cy="12" r="11" fill="#1D9BF0"/><path d="M7 12.4l3.3 3.3 6.7-7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
  const contour = (w, h, col, op) => `<svg class="ab" aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="2" style="inset:0">${[0.16, 0.2, 0.8, 0.84].map(f => `<path d="M-20 ${h * f} C ${w * .16} ${h * f - 60}, ${w * .3} ${h * f + 70}, ${w * .47} ${h * f} S ${w * .78} ${h * f - 80}, ${w + 20} ${h * f - 10}"/>`).join('')}</svg>`;
  const L = n => BASE() + 'assets/logo/' + n + '.png';

  // ilustrasi kelas: otomatis dari gambar Halaman Kelas, atau upload sendiri; efek hapus latar/bayangan/melayang
  function ilusHtml(d, o, w, h, label) {
    const src = o.ilus.rmbg && ST.cut[d.ilusSrc] ? ST.cut[d.ilusSrc] : d.ilusSrc;
    const cls = ['fx', src && o.ilus.shadow ? 'shd' : '', src && o.ilus.float ? 'f3d' : ''].join(' ');
    return `<div class="${cls}" style="width:${w}px;height:${h}px"><div class="floor"></div><div class="art">${src ? `<img src="${e2(src)}" alt="">` : `<div class="ph" style="width:100%;height:100%;font-size:${Math.round(h / 12)}px">${label || 'Ilustrasi kelas'}</div>`}</div></div>`;
  }
  const FP = {poster:{x:560, y:140, w:520, h:840}, cover:{x:1040, y:130, w:720, h:760}};
  const fotoPos = (o, t) => Object.assign({}, FP[t], ((o.fotoPos || {})[t]) || {});
  const fotoEl = (src, o, t, pos) => { const p = fotoPos(o, t); return `<div class="ab fp" data-fp="${t}" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px"><img src="${e2(src)}" alt="" style="width:100%;height:100%;object-fit:contain;object-position:${pos};display:block"></div>`; };
  const fotoSrc = (d, o) => d.foto ? (o.fotoCut && ST.cut[d.foto] ? ST.cut[d.foto] : d.foto) : '';

  /* ---------- 1. Poster 4:5 (versi gabungan) ---------- */
  function hematRp(d) { const k = hematK(d); if (!k) return ''; const m = k.match(/^([\d.]+)(K|JT)?$/i); const v = m ? parseFloat(m[1]) * (/jt/i.test(m[2] || '') ? 1e6 : /k/i.test(m[2] || '') ? 1000 : 1) : 0; return v ? 'Rp' + Math.round(v).toLocaleString('id-ID') : ''; }
  function hematK(d) {   // "49K" & "89K" → "40K"
    const n = v => { const m = String(v || '').toUpperCase().replace(/\s/g, '').match(/^(\d+(?:[.,]\d+)?)(K|JT)?$/); if (!m) return 0; const x = parseFloat(m[1].replace(',', '.')); return m[2] === 'JT' ? x * 1e6 : m[2] === 'K' ? x * 1000 : x; };
    const h = n(d.harga), c = n(d.coret); return h > 0 && c > h ? rpK(c - h) : '';
  }
  function tPoster(d, o) {
    const foto = fotoSrc(d, o);
    const fl = (o.fl || []).map((f, i) => f && f.src ? `<div class="fl ${f.shadow ? 'shd' : ''} ${f.float ? 'f3d' : ''}" data-fl="${i}" style="left:${f.x}px;top:${f.y}px;width:${f.w}px"><img src="${e2(f.rmbg && f.cut ? f.cut : f.src)}" alt=""></div>` : '').join('');
    return `<div class="ot" style="width:1080px;height:1350px;background:#F7F5FB">
${contour(1080, 1350, '#E4DAF2', 1)}
<div class="ab" style="right:-180px;top:220px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(155,63,214,.16) 0%,rgba(155,63,214,0) 70%)"></div>
${foto ? fotoEl(foto, o, 'poster', 'bottom right') : `<div class="ab ph" style="right:40px;top:200px;width:420px;height:620px;font-size:26px">Foto narasumber belum ada</div>`}
<div class="ab" style="right:0;top:22px;height:70px;padding:0 48px 0 40px;background:#3B0F7A;border-radius:35px 0 0 35px;display:flex;align-items:center"><img src="${L('logo-white')}" alt="" style="width:76px;height:48px"></div>
<div class="ab" style="left:56px;top:40px"><span style="font-size:20px;font-weight:700;background:#FFD84D;padding:5px 16px;border-radius:8px"><span data-ok="tag">${e2(d.tag)}</span></span></div>
<div class="ab" style="left:56px;top:100px;width:690px">
<div style="width:690px;overflow:hidden"><div class="nw" data-fit="w" data-max="34" data-min="20" style="font-size:34px;font-weight:700;line-height:1.2;display:inline-block"><span data-ok="label">${e2(d.label)}</span>:</div></div>
<div data-okw="poster" style="position:relative;z-index:3;width:${+d.wJudul_poster || 690}px;height:170px;margin-top:6px;overflow:hidden"><h1 class="grad" data-fit="h" data-max="50" data-min="28" style="margin:0;font-size:50px;font-weight:800;line-height:1.08;letter-spacing:-.5px"><span data-ok="judul" style="white-space:pre-line">${e2(d.judul)}</span></h1></div>
</div>
<div class="ab" style="left:70px;top:322px">${ilusHtml(d, o, 460, 245)}</div>
<div class="ab" style="left:56px;top:586px;width:520px;display:flex;flex-direction:column;gap:12px">
<div style="background:#fff;border-radius:18px;padding:14px 18px;display:flex;align-items:center;gap:16px;box-shadow:0 6px 18px rgba(59,15,122,.10)">
<div style="width:60px;height:60px;flex:none;border-radius:14px;background:#3B0F7A;display:flex;align-items:center;justify-content:center"><div style="width:32px;height:32px">${d.ec ? IC.play('#fff') : IC.cal('#fff')}</div></div>
<div style="display:flex;flex-direction:column;gap:4px;min-width:0"><div style="overflow:hidden;width:400px"><span class="nw" data-fit="w" data-max="21" data-min="14" style="display:inline-block;font-size:21px;font-weight:700;border-bottom:3px solid #FFD84D;padding-bottom:3px"><span data-ok="tanggal">${e2(d.tanggal)}</span></span></div>
<div style="overflow:hidden;width:400px"><span class="nw" data-fit="w" data-max="19" data-min="13" style="font-size:19px;font-weight:600;display:inline-flex;align-items:center;gap:.74em"><span style="display:inline-flex;align-items:center;gap:.42em"><span style="width:1.16em;height:1.16em;display:inline-block">${d.ec ? IC.video('#2A0A5C') : IC.clock('#2A0A5C')}</span><span data-ok="jam">${e2(d.jam)}</span></span>${d.ec ? `<span style="display:inline-flex;align-items:center;gap:.37em;font-weight:700;color:#7A2FC8"><span style="width:1.16em;height:1.16em;display:inline-block">${IC.inf('#7A2FC8')}</span>Akses seumur hidup</span>` : `<span style="display:inline-flex;align-items:center;gap:.37em;font-weight:700;color:#2D8CFF">${IC.zoom}Zoom Meeting</span>`}</span></div></div></div>
<div style="position:relative;background:linear-gradient(120deg,#3B0F7A 0%,#5B1FB0 100%);border-radius:20px;padding:14px 20px 14px;display:flex;flex-direction:column;gap:2px;box-shadow:0 10px 24px rgba(59,15,122,.28);color:#fff">
<span style="font-size:17px;font-weight:600;color:#D9CCF5">${d.ec ? (d.coret ? 'Harga promo e-course' : 'Harga e-course') : 'Pilih HTM Sendiri, mulai'}</span>
<div style="display:flex;align-items:center;gap:18px"><span style="font-size:60px;font-weight:800;line-height:1.05;color:#FFD84D;letter-spacing:-1px"><span data-ok="harga">${e2(d.harga)}</span></span>${d.coret ? `<span style="font-size:42px;font-weight:700;line-height:1.05;color:#B9A7E0;text-decoration:line-through;text-decoration-thickness:4px;text-decoration-color:#F2546B"><span data-ok="coret">${e2(d.coret)}</span></span>` : ''}${hematRp(d) ? `<span style="margin-left:auto;display:flex;flex-direction:column;align-items:center;line-height:1.1;background:#F2546B;color:#fff;padding:8px 16px;border-radius:16px;white-space:nowrap;box-shadow:0 6px 14px rgba(242,84,107,.35)"><span style="font-size:15px;font-weight:600">Hemat hingga</span><span style="font-size:24px;font-weight:800">${hematRp(d)}</span></span>` : ''}</div>
<div style="width:480px;overflow:hidden;margin-top:4px"><div class="nw" data-fit="w" data-max="16" data-min="11" style="display:inline-block;font-size:16px;font-weight:600;line-height:1.3;color:#fff">${IC.blue}<span data-ok="benefit">${e2(d.benefit)}</span></div></div></div></div>
<div class="ab" style="left:40px;top:920px;width:1000px;background:#fff;border-radius:24px;padding:64px 36px 18px;box-shadow:0 10px 30px rgba(59,15,122,.12)">
<div class="ab" style="left:28px;top:-22px;background:#FFD84D;font-size:21px;font-weight:700;padding:8px 24px;border-radius:22px">Hasil yang Kamu Bawa Pulang</div>
<div class="ab" style="right:28px;top:-46px;background:#3B0F7A;border-radius:18px;padding:10px 22px 12px;display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:1px;box-shadow:0 8px 20px rgba(59,15,122,.22);max-width:520px">
<span style="font-size:14px;font-weight:700;color:#FFD84D;letter-spacing:1px">PEMATERI</span>
<div style="overflow:hidden;max-width:476px"><span class="nw" data-fit="w" data-max="26" data-min="16" style="display:inline-block;font-size:26px;font-weight:800;color:#fff;line-height:1.2"><span data-ok="narsum">${e2(d.narsum)}</span></span></div>
${d.peran ? `<div style="overflow:hidden;max-width:476px"><span class="nw" data-fit="w" data-max="17" data-min="12" style="display:inline-block;font-size:17px;font-weight:500;color:#E4DAF2"><span data-ok="peran">${e2(d.peran)}</span></span></div>` : ''}</div>
<div style="height:190px;overflow:hidden"><div data-fit="h" data-max="18" data-min="12" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:40px;row-gap:16px;font-size:18px">
${d.hasil.map((x, i) => `<div style="display:flex;gap:12px;align-items:flex-start">${IC.check}<div style="font-size:1em;line-height:1.3"><b style="display:block" data-okh="${i}|t">${e2(x.t)}</b><span data-okh="${i}|d" style="display:block;margin-top:3px;font-size:.86em;color:#5E4E7A;line-height:1.35;min-height:1em">${e2(x.d || '')}</span></div></div>`).join('')}</div></div></div>
<div class="ab" style="left:0;right:0;top:1198px;display:flex;flex-direction:column;align-items:center;gap:6px">
<div style="width:1000px;overflow:hidden;text-align:center"><div class="nw" data-fit="w" data-max="28" data-min="15" style="display:inline-flex;align-items:center;gap:.57em;font-size:28px"><span style="font-weight:800">${d.ec ? 'AKSES SEKARANG DI' : 'DAFTAR SEKARANG DI'}</span><span style="font-weight:700;color:#fff;background:linear-gradient(90deg,#F2546B,#D9467F);padding:.2em 1em;border-radius:36px"><span data-ok="link">${e2(d.link)}</span></span></div></div>
<span style="font-size:16px;font-weight:500;color:#4A3A66">atau akses link di Bio dan website kami!</span></div>
<div class="ab" style="left:0;right:0;bottom:0;height:52px;background:#3B0F7A;display:flex;align-items:center;justify-content:center;gap:18px;color:#fff;font-size:19px;font-weight:500">
<span style="display:flex;align-items:center;gap:8px">${IC.ig('#fff')}Pakarify</span><span style="opacity:.6">|</span><span style="display:flex;align-items:center;gap:8px">${IC.web('#fff')}Pakarify.com</span></div>
${fl}</div>`;
  }
  /* ---------- 2. Thumbnail LMS 16:9 ---------- */
  function tThumb(d, o) {
    return `<div class="ot" style="width:1280px;height:720px;background:#F7F5FB">
${contour(1280, 720, '#E4DAF2', 1)}
<img class="ab" src="${L('logo-black')}" alt="" style="left:579px;top:20px;width:122px;height:77px">
<div class="ab" style="left:0;right:0;top:110px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">
<span style="font-size:16px;font-weight:700;background:#FFD84D;padding:4px 14px;border-radius:8px"><span data-ok="tag">${e2(d.tag)}</span></span>
<div style="max-width:1160px;overflow:hidden"><div class="nw" data-fit="w" data-max="30" data-min="18" style="display:inline-block;font-size:30px;font-weight:700;line-height:1.2"><span data-ok="label">${e2(d.label)}</span>:</div></div>
<div data-okw="thumb" style="position:relative;width:${+d.wJudul_thumb || 1100}px;max-width:100%;margin:0 auto;height:108px;overflow:hidden;display:flex;align-items:flex-start;justify-content:center"><h1 class="grad" data-fit="h" data-max="44" data-min="26" style="margin:0;font-size:44px;font-weight:800;line-height:1.12;text-wrap:balance"><span data-ok="judul" style="white-space:pre-line">${e2(d.judul)}</span></h1></div></div>
<div class="ab" style="left:360px;top:318px">${ilusHtml(d, o, 560, 280)}</div>
<div class="ab" style="left:0;right:0;top:618px;display:flex;flex-direction:column;align-items:center;text-align:center">
<span style="font-size:16px;font-weight:500;color:#6B5A86">Bersama</span>
<div style="max-width:1100px;overflow:hidden"><span class="nw" data-fit="w" data-max="26" data-min="16" style="display:inline-block;font-size:26px;font-weight:800;line-height:1.2"><span data-ok="narsum">${e2(d.narsum)}</span></span></div>
${d.peran ? `<span style="font-size:16px;font-weight:500;color:#4A3A66"><span data-ok="peran">${e2(d.peran)}</span></span>` : ''}</div></div>`;
  }
  /* ---------- 2b. Thumbnail E-course (portrait 4:5, kartu katalog e-course) ---------- */
  function tEcThumb(d, o) {
    return `<div class="ot" style="width:1080px;height:1350px;background:#F7F5FB">
<div class="ab" style="left:-280px;top:520px;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(242,84,107,.10) 0%,rgba(242,84,107,0) 70%)"></div>
<div class="ab" style="right:-300px;top:220px;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(155,63,214,.13) 0%,rgba(155,63,214,0) 70%)"></div>
${contour(1080, 1350, '#E4DAF2', 1)}
<img class="ab" src="${L('logo-black')}" alt="" style="left:455px;top:56px;width:170px;height:107px">
<div class="ab" style="left:0;right:0;top:206px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center">
<span style="font-size:24px;font-weight:700;background:#FFD84D;padding:6px 20px;border-radius:10px"><span data-ok="tag">${e2(d.tag)}</span></span>
<div style="max-width:960px;overflow:hidden"><div class="nw" data-fit="w" data-max="38" data-min="22" style="display:inline-block;font-size:38px;font-weight:700;line-height:1.2"><span data-ok="label">${e2(d.label)}</span>:</div></div>
<div data-okw="ecthumb" style="position:relative;width:${+d.wJudul_ecthumb || 960}px;max-width:100%;margin:0 auto;height:228px;overflow:hidden;display:flex;align-items:flex-start;justify-content:center"><h1 class="grad" data-fit="h" data-max="66" data-min="34" style="margin:0;font-size:66px;font-weight:800;line-height:1.1;text-wrap:balance"><span data-ok="judul" style="white-space:pre-line">${e2(d.judul)}</span></h1></div></div>
<div class="ab" style="left:140px;top:540px">${ilusHtml(d, o, 800, 470)}</div>
<div class="ab" style="left:0;right:0;top:1062px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px">
<span style="font-size:22px;font-weight:500;color:#6B5A86">Bersama</span>
<div style="max-width:960px;overflow:hidden"><span class="nw" data-fit="w" data-max="40" data-min="22" style="display:inline-block;font-size:40px;font-weight:800;line-height:1.2"><span data-ok="narsum">${e2(d.narsum)}</span></span></div>
${d.peran ? `<div style="max-width:960px;overflow:hidden"><span class="nw" data-fit="w" data-max="22" data-min="14" style="display:inline-block;font-size:22px;font-weight:500;color:#4A3A66"><span data-ok="peran">${e2(d.peran)}</span></span></div>` : ''}</div>
<div class="ab" style="left:0;right:0;bottom:0;height:92px;background:#3B0F7A;display:flex;align-items:center;justify-content:center;gap:16px;color:#fff;font-size:26px;font-weight:600">
<span style="display:inline-flex;width:34px;height:34px;border-radius:50%;background:#FFD84D;align-items:center;justify-content:center"><span style="width:0;height:0;border-left:13px solid #3B0F7A;border-top:8px solid transparent;border-bottom:8px solid transparent;margin-left:4px"></span></span>E-course · Akses kapan saja</div></div>`;
  }
  /* ---------- 3. Virtual Background Zoom ---------- */
  function tVbg(d, o) {
    return `<div class="ot" style="width:1920px;height:1080px;background:#F7F5FB">
<div class="ab" style="left:-260px;top:280px;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(242,84,107,.10) 0%,rgba(242,84,107,0) 70%)"></div>
<div class="ab" style="right:-260px;top:120px;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(155,63,214,.13) 0%,rgba(155,63,214,0) 70%)"></div>
${contour(1920, 1080, '#E4DAF2', 1)}
<img class="ab" src="${L('logo-black')}" alt="" style="left:96px;top:70px;width:190px;height:120px">
<div class="ab" style="right:96px;top:110px;font-size:24px;color:#1A1A1A"><b>${e2(d.hashtag.replace(/^(#\S*?)(bersama\S*)$/i, '$1'))}</b>${e2((d.hashtag.match(/(bersama\S*)$/i) || [, ''])[1])}</div>
<div class="ab" style="left:140px;right:140px;top:40px;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center">
${ilusHtml(d, o, 320, 185, 'Ikon kelas')}
<div style="display:flex;align-items:center;gap:16px"><span style="font-size:22px;font-weight:700;background:#FFD84D;padding:5px 16px;border-radius:10px"><span data-ok="tag">${e2(d.tag)}</span></span><span style="font-size:26px;font-weight:700"><span data-ok="label">${e2(d.label)}</span></span></div>
<div style="width:100%;overflow:hidden;text-align:center"><h1 class="grad nw" data-fit="w" data-max="72" data-min="28" style="display:inline-block;margin:0;font-size:72px;font-weight:800;line-height:1.12;letter-spacing:-1px"><span data-ok="judul" style="white-space:pre-line">${e2(d.judul)}</span></h1></div></div>
<div class="ab" style="right:96px;bottom:64px;font-size:22px;font-weight:600;color:#3B0F7A">pakarify.com</div></div>`;
  }
  /* ---------- 4. Cover Rekaman Zoom ---------- */
  function tCover(d, o) {
    const foto = fotoSrc(d, o);
    return `<div class="ot" style="width:1920px;height:1080px;background:linear-gradient(120deg,#101D52 0%,#22186A 45%,#6A34C0 100%);color:#fff">
<div class="ab" style="right:-200px;top:-240px;width:1000px;height:1000px;border-radius:50%;background:radial-gradient(circle,rgba(242,84,107,.30) 0%,rgba(242,84,107,0) 65%)"></div>
<div class="ab" style="left:-300px;bottom:-400px;width:1000px;height:1000px;border-radius:50%;background:radial-gradient(circle,rgba(45,140,255,.22) 0%,rgba(45,140,255,0) 65%)"></div>
${contour(1920, 1080, '#FFFFFF', .07)}
<div class="ab" style="right:240px;top:110px;width:640px;height:640px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.20) 0%,rgba(255,255,255,0) 66%)"></div>
${foto ? fotoEl(foto, o, 'cover', 'bottom center') : `<div class="ab ph" style="right:260px;top:200px;width:520px;height:500px;font-size:28px;background:rgba(255,255,255,.1);color:#fff">Foto narasumber belum ada</div>`}
<img class="ab" src="${L('logo-white')}" alt="" style="left:110px;top:70px;width:170px;height:107px">
<div class="ab" style="left:110px;top:240px;width:880px;display:flex;flex-direction:column;align-items:flex-start;gap:22px">
<div style="max-width:880px;overflow:hidden"><span class="nw" data-fit="w" data-max="26" data-min="16" style="display:inline-block;font-size:26px;font-weight:700;letter-spacing:.5px;border:3px solid #fff;padding:8px 26px;border-radius:40px"><span data-ok="label">${e2(String(d.label).toUpperCase())}</span></span></div>
<div data-okw="cover" style="position:relative;width:${+d.wJudul_cover || 880}px;height:236px;display:flex;align-items:center;overflow:hidden"><h1 data-fit="h" data-max="70" data-min="34" style="margin:0;font-size:70px;font-weight:800;line-height:1.12;letter-spacing:-.5px;color:#fff"><span data-ok="judul" style="white-space:pre-line">${e2(d.judul)}</span></h1></div></div>
<div class="ab" style="left:110px;top:630px;display:flex;flex-direction:column;gap:20px">
${[['cal', 'Tanggal Pelaksanaan', d.tanggal], ['clock', 'Waktu Pelaksanaan', d.jam]].map(([ic, l, v]) => `<div style="display:flex;align-items:center;gap:18px"><div style="width:72px;height:72px;flex:none;border-radius:18px;background:#fff;display:flex;align-items:center;justify-content:center"><div style="width:38px;height:38px">${IC[ic]('#3B0F7A')}</div></div><div style="display:flex;flex-direction:column"><span style="font-size:19px;font-weight:500;color:#C9BEF0">${l}</span><span style="font-size:28px;font-weight:700">${e2(v)}</span></div></div>`).join('')}</div>
<div class="ab" style="right:100px;top:720px;width:860px;background:linear-gradient(110deg,#5B21C9 0%,#7E3FE0 100%);border-radius:26px;padding:28px 44px 32px;display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:4px;box-shadow:0 20px 50px rgba(10,5,40,.45)">
<span style="font-size:30px;font-style:italic;font-weight:500;color:#FFD84D">Our Expert</span>
<div style="max-width:772px;overflow:hidden"><span class="nw" data-fit="w" data-max="58" data-min="28" style="display:inline-block;font-size:58px;font-weight:800;line-height:1.15"><span data-ok="narsum">${e2(d.narsum)}</span></span></div>
${d.peran ? `<span style="font-size:28px;font-weight:500;color:#E4DAF2"><span data-ok="peran">${e2(d.peran)}</span></span>` : ''}</div>
<div class="ab" style="left:110px;right:100px;bottom:34px;display:flex;align-items:center;justify-content:space-between">
<div style="display:flex;align-items:center;gap:12px;font-size:21px;font-weight:500;color:#E4DAF2">${IC.ig('#E4DAF2')}<span>Pakarify</span><span style="opacity:.5">|</span>${IC.web('#E4DAF2')}<span>Pakarify.com</span></div>
<div style="display:flex;gap:16px"><span style="display:flex;align-items:center;gap:10px;font-size:17px;font-weight:600;border:2px solid rgba(255,255,255,.7);padding:6px 18px;border-radius:30px"><span style="width:12px;height:12px;border-radius:50%;background:#F2546B;display:inline-block"></span>This Zoom meeting is recorded · All rights reserved</span><span style="font-size:17px;font-weight:600;border:2px solid rgba(255,255,255,.7);padding:6px 18px;border-radius:30px">MASTERCLASS OF <b><span data-ok="tahun">${e2(d.tahun)}</span></b></span></div></div></div>`;
  }
  const TPL = {poster:tPoster, thumb:tThumb, ecthumb:tEcThumb, vbg:tVbg, cover:tCover};

  /* ---------- hapus latar (AI di browser) ---------- */
  async function potong(src) {
    if (!src) return ''; if (ST.cut[src]) return ST.cut[src];
    if (ST.busy[src]) return ST.busy[src];
    ST.busy[src] = (async () => {
      try { const m = await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm'); const fn = m.removeBackground || m.default;
        const blob = await fn(/^data:|^blob:/.test(src) ? src : PROXY(src), {output:{format:'image/png'}});
        const url = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
        ST.cut[src] = url; return url; }
      catch (e) { console.warn('hapus latar', e); toast('Hapus latar gagal: ' + (e.message || e), 'err'); ST.cut[src] = src; return ''; }
      finally { delete ST.busy[src]; }
    })();
    return ST.busy[src];
  }
  async function siapkanCut(d, o) {
    const job = [];
    if (o.fotoCut && d.foto && !ST.cut[d.foto] && (ST.tab === 'poster' || ST.tab === 'cover')) job.push(d.foto);
    if (o.ilus.rmbg && d.ilusSrc && !ST.cut[d.ilusSrc] && ST.tab !== 'cover') job.push(d.ilusSrc);
    if (!job.length) return false;
    toast('Menghapus latar gambar… (pertama kali ±30 detik)', 'info');
    for (const s of job) await potong(s);
    return true;
  }
  const kecilkan = (file, max = 1000) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL('image/png')); }; im.onerror = no; im.src = r.result; }; r.onerror = no; r.readAsDataURL(file); });

  /* ---------- tampilan ---------- */
  function ensureCss() { if (document.getElementById('othCss')) return; const s = document.createElement('style'); s.id = 'othCss'; s.textContent = CSS + `
.oth-wrap{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:18px;align-items:start}@media(max-width:900px){.oth-wrap{grid-template-columns:1fr}}
.oth-side{display:flex;flex-direction:column;gap:12px}.oth-side .card{padding:14px}.oth-side h4{margin:0 0 8px;font-size:14px}.oth-side label{font-size:12px;font-weight:600;color:var(--ink2,#555);display:block;margin:8px 0 3px}
.oth-side input[type=text],.oth-side textarea{width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:7px 9px;border:1px solid var(--line,#ddd);border-radius:8px;background:var(--bg,#fff);color:inherit}
.oth-side textarea{min-height:64px;resize:vertical}.oth-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.oth-chk{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:500!important;margin:4px 0!important;cursor:pointer}
.oth-stage{background:var(--soft,#f1eef8);border-radius:14px;padding:12px;position:relative}.oth-box{position:relative;margin:0 auto;overflow:hidden;border-radius:6px;box-shadow:0 4px 20px rgba(0,0,0,.12);background:#fff;touch-action:none}
.oth-box>.ot{transform-origin:0 0;position:absolute;left:0;top:0}.oth-tabs{margin-bottom:12px;flex-wrap:wrap}.oth-edit [data-okw]{outline:3px dashed rgba(252,204,67,.95);outline-offset:6px;overflow:visible!important}.oth-wh{position:absolute;right:-22px;top:50%;width:26px;height:96px;margin-top:-48px;border-radius:13px;background:#FCCC43;border:4px solid #fff;box-shadow:0 4px 14px rgba(38,0,111,.35);cursor:ew-resize;touch-action:none;z-index:5}.oth-wdrag{outline-color:#5C39DC!important}.oth-edit [data-ok],.oth-edit [data-okh]{outline:3px dashed rgba(92,57,220,.6);outline-offset:4px;border-radius:4px;cursor:text}.oth-edit [data-ok]:focus,.oth-edit [data-okh]:focus{outline:4px solid #5C39DC;background:rgba(255,255,255,.35)}.oth-pst{display:inline-block;font-size:12.5px;font-weight:600;padding:5px 10px;border-radius:8px}.oth-pst.ok{background:#E8F7EE;color:#17663A}.oth-pst.wait{background:#FFF6E5;color:#7A4D00}.oth-pst.run{background:#EEF4FF;color:#1E3A8A}.oth-pst.bad{background:#FDECEC;color:#A12828}.oth-pst a{color:inherit;text-decoration:underline}.oth-warn{background:#FFF4D6;border:1px solid #F2D27A;color:#6B4E00;border-radius:10px;padding:10px 12px;font-size:13px;margin-bottom:10px}
.oth-box .fl{cursor:grab;outline:2px dashed transparent;outline-offset:4px}.oth-box .fl:hover,.oth-box .fl.sel{outline-color:#7E3FE0}.oth-box .fl .rz{position:absolute;right:-14px;bottom:-14px;width:28px;height:28px;border-radius:50%;background:#7E3FE0;border:3px solid #fff;cursor:nwse-resize;display:none}.oth-box .fl:hover .rz,.oth-box .fl.sel .rz{display:block}
.oth-box .fp{cursor:grab;outline:2px dashed transparent;outline-offset:2px}.oth-box .fp:hover,.oth-box .fp.sel{outline-color:#F2C94C}.oth-box .fp .rz{position:absolute;right:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:#F2B705;border:3px solid #fff;cursor:nesw-resize;display:none;z-index:3}.oth-box .fp:hover .rz,.oth-box .fp.sel .rz{display:block}
.oth-ok{background:#E8F7EE;border:1px solid #A8DDBC;color:#1E6B3D;border-radius:10px;padding:10px 12px;font-size:13px}
.oth-fl{border:1px solid var(--line,#e5e5e5);border-radius:10px;padding:10px;margin-top:8px}.oth-fl img{max-width:64px;max-height:48px;object-fit:contain;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/12px 12px;border-radius:6px}
.oth-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;justify-content:flex-end}`; document.head.appendChild(s); }

  function render(host, c) {
    ensureCss(); if (!c) { host.innerHTML = '<div class="card empty"><h4>Pilih kelas dulu</h4></div>'; return; }
    ST.cid = c.id; const {d, o} = dataFor(c), t = ST.tab, nf = !d.foto && (t === 'poster' || t === 'cover');
    const tabs = `<div class="seg oth-tabs">${Object.keys(LBL).map(k => `<button data-othtab="${k}" aria-pressed="${k === t}">${LBL[k]}</button>`).join('')}</div>`;
    const fld = (k, l, ta) => `<label for="oth-${k}">${l}</label>${ta ? `<textarea id="oth-${k}" data-oth="${k}">${e2(d[k])}</textarea>` : `<input type="text" id="oth-${k}" data-oth="${k}" value="${e2(d[k])}">`}`;
    const pakai = {poster:['tag', 'label', 'judul', 'tanggal', 'jam', 'harga', 'coret', 'benefit', 'narsum', 'peran', 'link'], thumb:['tag', 'label', 'judul', 'narsum', 'peran'], ecthumb:['tag', 'label', 'judul', 'narsum', 'peran'], vbg:['tag', 'label', 'judul', 'hashtag'], cover:['label', 'judul', 'tanggal', 'jam', 'narsum', 'peran', 'tahun']}[t];
    const NAMA = {tag:'Label kecil (kuning)', label:'Nama program (mis. Masterclass Google Earth Engine)', judul:'Judul kelas', tanggal:'Tanggal', jam:'Jam', harga:'Harga termurah (pakai K)', coret:'Harga coret (pakai K)', benefit:'Benefit (satu baris)', narsum:'Nama narasumber', peran:'Peran narasumber', link:'Link daftar', hashtag:'Hashtag', tahun:'Tahun'};
    const md = modeOf(c, o), adaEc = !!ecBrief(c);
    let side = `<div class="card"><h4>Versi desain</h4><div class="seg" style="margin-top:6px"><button data-othmode="live" aria-pressed="${md === 'live'}">Kelas live</button><button data-othmode="ecourse" aria-pressed="${md === 'ecourse'}" ${adaEc ? '' : 'disabled title="Halaman E-course kelas ini belum dibuat"'}>E-course</button></div><p class="muted" style="font-size:12px;margin:6px 0 0">${md === 'ecourse' ? 'Data dari Halaman E-course: harga promo, link e-course, akses kapan saja.' : 'Data dari Halaman Kelas: tanggal, jam, Zoom, harga kelas.'}${o.mode ? '' : ' Dipilih otomatis' + (md === 'ecourse' ? ' karena kelasnya sudah selesai.' : '.')}</p></div>`;
    if (t === 'ecthumb') side = `<div class="card"><h4>Thumbnail E-course</h4><p class="muted" style="font-size:12px;margin:0">Versi portrait dari Thumbnail LMS untuk kartu e-course di katalog pakarify.com/kelas. Selalu memakai data Halaman E-course${adaEc ? '' : ' (Halaman E-course kelas ini belum dibuat)'}.</p></div>`;
    side += kurangHtml(c, t, auto(c, md), o) + (() => { const T = TK(o, c), nU = Object.keys(T).filter(x => x !== 'hasil' || t === 'poster').length;
      return `<div class="card"><h4>Teks desain</h4><p class="muted" style="font-size:12px;margin:0">Semua teks ikut data kelas otomatis.${nU ? ` <b>${nU} teks diubah manual.</b>` : ''}</p><div class="oth-row" style="margin-top:8px"><button class="btn ${ST.edit ? 'pri' : 'sec'} sm" data-othedit>${ST.edit ? 'Selesai edit' : 'Edit manual di gambar'}</button>${nU ? '<button class="btn soft sm" data-othreset>Kembalikan ke data kelas</button>' : ''}</div>${ST.edit ? '<p class="muted" style="font-size:12px;margin:6px 0 0">Klik teks di gambar, ketik, lalu klik di luar atau tekan Enter. Judul: geser tombol kuning di kanan kotaknya untuk atur jadi 2 atau 3 baris, atau pakai Shift+Enter untuk pindah baris sendiri.</p>' : ''}</div>`; })();
    if (t === 'poster' || t === 'cover') side += `<div class="card"><h4>Foto narasumber</h4><p class="muted" style="font-size:12px;margin:0">Otomatis dari Halaman Kelas / Database Narasumber.</p><label class="oth-chk"><input type="checkbox" data-othopt="fotoCut" ${o.fotoCut ? 'checked' : ''}> Hapus latar foto otomatis</label>
      <label for="oth-fsize">Ukuran foto: <b id="othFsizeV">${Math.round(fotoPos(o, t).w / FP[t].w * 100)}%</b></label><input type="range" id="oth-fsize" data-othfsize min="50" max="200" step="5" value="${Math.round(fotoPos(o, t).w / FP[t].w * 100)}" style="width:100%">
      <p class="muted" style="font-size:12px;margin:4px 0 0">Atau langsung di desain: geser fotonya, tarik bulatan kuning di pojok kanan atas foto untuk ubah ukuran.</p>
      <div class="oth-row" style="margin-top:8px"><button class="btn soft sm" data-othfreset>Kembalikan posisi foto</button></div></div>`;
    if (t !== 'cover') side += `<div class="card"><h4>${t === 'vbg' ? 'Ikon kelas' : 'Ilustrasi kelas'}</h4><p class="muted" style="font-size:12px;margin:0">Otomatis dari gambar Halaman Kelas, atau upload sendiri. Berlaku untuk Poster, Thumbnail & VBG.</p>
      <div class="oth-row" style="margin-top:8px"><label class="btn sec sm" style="margin:0;cursor:pointer">Upload gambar<input type="file" accept="image/*" data-othilus hidden></label>${o.ilus.src ? '<button class="btn soft sm" data-othilusreset>Pakai gambar otomatis</button>' : ''}</div>
      <label class="oth-chk"><input type="checkbox" data-othilus2="rmbg" ${o.ilus.rmbg ? 'checked' : ''}> Hapus latar</label><label class="oth-chk"><input type="checkbox" data-othilus2="shadow" ${o.ilus.shadow ? 'checked' : ''}> Bayangan</label><label class="oth-chk"><input type="checkbox" data-othilus2="float" ${o.ilus.float ? 'checked' : ''}> Efek 3D melayang</label></div>`;
    if (t === 'poster') side += `<div class="card"><h4>Gambar melayang (maks. 2)</h4><p class="muted" style="font-size:12px;margin:0">Mis. logo tool (Google Earth Engine, Claude AI). Geser langsung di poster; tarik bulatan ungu untuk ubah ukuran.</p>
      ${[0, 1].map(i => { const f = (o.fl || [])[i]; return `<div class="oth-fl">${f && f.src ? `<div class="oth-row"><img src="${e2(f.rmbg && f.cut ? f.cut : f.src)}" alt=""><b style="font-size:13px">Gambar ${i + 1}</b><button class="btn soft xs" data-othfldel="${i}" style="margin-left:auto">Hapus</button></div>
        <label class="oth-chk"><input type="checkbox" data-othfl="${i}|rmbg" ${f.rmbg ? 'checked' : ''}> Hapus latar</label><label class="oth-chk"><input type="checkbox" data-othfl="${i}|shadow" ${f.shadow ? 'checked' : ''}> Bayangan</label><label class="oth-chk"><input type="checkbox" data-othfl="${i}|float" ${f.float ? 'checked' : ''}> Efek 3D melayang</label>` :
        `<label class="btn sec sm" style="margin:0;cursor:pointer">+ Upload gambar ${i + 1}<input type="file" accept="image/*" data-othflup="${i}" hidden></label>`}</div>`; }).join('')}</div>`;
    side += pubCard(c, t);
    const [W, H] = SIZE[t];
    host.innerHTML = `${tabs}<div class="oth-wrap"><div class="oth-side">${side}</div><div><div class="oth-stage">${nf ? '<div class="oth-warn"><b>Foto narasumber belum ada.</b> Isi foto dulu (Database Narasumber atau Halaman Kelas) supaya desain ini bisa diunduh.</div>' : ''}<div class="oth-box oth-anim" id="othBox" style="width:100%;aspect-ratio:${W}/${H}">${TPL[t](d, o)}</div>
      <div class="oth-acts"><button class="btn sec" data-othdl="all">Unduh semua (4 PNG)</button><button class="btn pri" data-othdl="${t}" ${nf ? 'disabled' : ''}>Unduh ${LBL[t]} (PNG)</button></div></div></div></div>`;
    skala(); editMode(); siapkanCut(d, o).then(ada => { if (ada && ST.cid === c.id && !$('#v-brief').hidden) render(host, c); });
    jadwalTerbit(c);
  }
  // edit manual langsung di gambar: teks bertanda data-ok / data-okh bisa diketik
  function editMode() {
    const box = document.getElementById('othBox'); if (!box) return; box.classList.toggle('oth-edit', !!ST.edit); if (!ST.edit) return;
    box.querySelectorAll('[data-ok],[data-okh]').forEach(el => { el.setAttribute('contenteditable', 'plaintext-only'); el.spellcheck = false; });
    box.querySelectorAll('[data-okw]').forEach(w => { if (!w.querySelector('[data-wh]')) w.insertAdjacentHTML('beforeend', '<span class="oth-wh" data-wh title="Geser kiri-kanan untuk mengatur lebar judul (jumlah baris)"></span>'); });
  }
  // lebar kotak judul bisa digeser manual → judul jadi 2 atau 3 baris (ukuran huruf menyesuaikan otomatis)
  const WMAX = {poster:940, thumb:1180, ecthumb:1040, cover:1100};
  document.addEventListener('pointerdown', e => {
    const h = e.target.closest && e.target.closest('#othBox [data-wh]'); if (!h || !ST.edit) return;
    e.preventDefault(); const w = h.parentElement, t = w.dataset.okw, box = document.getElementById('othBox'), s = +box.dataset.s || 1, x0 = e.clientX, w0 = w.offsetWidth; let nw = w0;
    h.setPointerCapture(e.pointerId); w.classList.add('oth-wdrag');
    const mv = ev => { nw = Math.max(260, Math.min(WMAX[t] || 1100, Math.round(w0 + (ev.clientX - x0) / s))); w.style.width = nw + 'px'; fit(box.firstElementChild); };
    const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); w.classList.remove('oth-wdrag');
      if (nw !== w0) { ubah((o, c) => { TK(o, c)['wJudul_' + t] = nw; }); ulang(); } };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
  });
  function simpanTeks(el) {
    const v = el.dataset.ok === 'judul' ? el.innerText.split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n') : el.innerText.replace(/\s+/g, ' ').trim();
    if (el.dataset.ok) { const key = el.dataset.ok, v2 = key === 'label' && /:$/.test(v) ? v.slice(0, -1).trim() : v;
      ubah((o, c) => { const a = auto(c, modeOf(c, o)), T = TK(o, c); if (v2 === String(a[key] || '') || (!v2 && key !== 'coret')) delete T[key]; else T[key] = v2; }); }
    else { const [i, f] = el.dataset.okh.split('|');
      ubah((o, c) => { const {d} = dataFor(c), H = d.hasil.map(x => Object.assign({}, x)); if (!H[+i]) return; H[+i][f] = v; TK(o, c).hasil = H.filter(x => x.t); }); }
    ulang();
  }
  document.addEventListener('focusout', e => { const el = e.target.closest && e.target.closest('#othBox [data-ok],#othBox [data-okh]'); if (el && ST.edit) simpanTeks(el); });
  document.addEventListener('keydown', e => { const el = e.key === 'Enter' && e.target.closest && e.target.closest('#othBox [data-ok],#othBox [data-okh]'); if (!el) return;
    if (e.shiftKey && el.dataset.ok === 'judul') return;   // Shift+Enter = baris baru di judul
    e.preventDefault(); e.target.blur(); });
  function skala() {
    const box = document.getElementById('othBox'); if (!box) return; const el = box.firstElementChild, [W] = SIZE[ST.tab];
    const s = box.clientWidth / W; el.style.transform = `scale(${s})`; box.dataset.s = s;
    fit(el); if (document.fonts) document.fonts.ready.then(() => fit(el));
    el.querySelectorAll('.fp').forEach(f => { if (!f.querySelector('.rz')) f.insertAdjacentHTML('beforeend', '<span class="rz" data-rz></span>'); });
    if (ST.tab === 'poster') el.querySelectorAll('.fl').forEach(f => { if (!f.querySelector('.rz')) f.insertAdjacentHTML('beforeend', '<span class="rz" data-rz></span>'); });
  }
  addEventListener('resize', () => { if (document.getElementById('othBox')) skala(); });

  /* ---------- render PNG ---------- */
  async function toImage(t, c, type = 'png') {
    const {d, o} = withT(t, () => dataFor(c)); const [W, H] = SIZE[t];
    const st0 = ST.tab; ST.tab = t; await siapkanCut(d, o); ST.tab = st0;
    let html = withT(t, () => TPL[t](dataFor(c).d, o)).replace(/(src=")(https?:\/\/[^"]+)/g, (m, a, u) => a + PROXY(u.replace(/&amp;/g, '&')).replace(/&/g, '&amp;'));
    const doc = `<!doctype html><html><head><meta charset="utf-8"><base href="${BASE()}"><style>html,body{margin:0}${CSS}</style></head><body>${html}<script src="assets/vendor/html-to-image.js"><\/script></body></html>`;
    const fr = document.createElement('iframe'); fr.style.cssText = `position:fixed;left:-30000px;top:0;width:${W}px;height:${H}px;border:0;opacity:0;pointer-events:none`; fr.srcdoc = doc; document.body.appendChild(fr);
    try {
      await new Promise(ok => fr.onload = ok);
      const w = fr.contentWindow, dd = fr.contentDocument; await dd.fonts.ready;
      await Promise.all([...dd.images].map(im => im.complete ? 0 : new Promise(ok => { im.onload = im.onerror = ok; setTimeout(ok, 15000); })));
      w.eval(FIT + '(document)'); await new Promise(ok => setTimeout(ok, 150));
      const node = dd.querySelector('.ot'), opt = {width:W, height:H, pixelRatio:1, cacheBust:false, skipAutoScale:true};
      for (let i = 0; i < 3; i++) { try { return type === 'jpeg' ? await w.htmlToImage.toJpeg(node, {...opt, quality:.92, backgroundColor:'#ffffff'}) : await w.htmlToImage.toPng(node, opt); } catch (e) { console.warn(e); await new Promise(ok => setTimeout(ok, 300)); } }
      throw new Error('Gambar gagal dibuat');
    } finally { fr.remove(); }
  }
  const namaFile = (c, t, ext) => `${(typeof lpSlug === 'function' ? lpSlug(c.judul) : String(c.judul).toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(0, 50)}-${t}.${ext}`;
  function unduh(url, nama) { const a = document.createElement('a'); a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); }
  async function download(which, c) {
    const {d} = dataFor(c), list = which === 'all' ? Object.keys(SIZE) : [which];
    for (const t of list) {
      if (!d.foto && (t === 'poster' || t === 'cover')) { toast(`${LBL[t]} dilewati: foto narasumber belum ada`, 'err'); continue; }
      toast(`Membuat ${LBL[t]}…`, 'info');
      try { unduh(await toImage(t, c), namaFile(c, t, 'png')); } catch (e) { toast(`${LBL[t]} gagal: ${e.message}`, 'err'); }
    }
  }
  /* ---------- publish otomatis: tiap desain langsung terbit ke tujuannya ---------- */
  // poster → thumbnail kartu katalog pakarify.com/kelas · thumb → banner kelas di LMS · vbg → item Virtual Background di LMS · cover → link Cover Rekaman di Operasional
  const PUB = {
    poster:{l:'Thumbnail katalog kelas live', ket:'Gambar kartu kelas live di katalog pakarify.com/kelas. Tidak dipakai di dalam halaman kelasnya.'},
    ecthumb:{l:'Thumbnail katalog e-course', ket:'Gambar kartu e-course di katalog pakarify.com/kelas (bagian E-course).'},
    thumb:{l:'Banner kelas di LMS', ket:'Gambar kartu kelas di LMS Pakarify (pakarify.com/course).'},
    vbg:{l:'Virtual Background di LMS', ket:'Item "Virtual Background Zoom" di LMS (tahap Saat Kelas), peserta bisa mengunduhnya.'},
    cover:{l:'Cover rekaman', ket:'Disimpan di Operasional › aset kelas sebagai "Cover Rekaman Zoom", siap dipasang jadi thumbnail video YouTube.'}};
  const PKEY = cid => 'pkt-oth-pub-' + cid;
  const hash = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = (h * 33 + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  function pubSig(c, t) { return withT(t, () => { const {d, o} = dataFor(c); return hash(modeOf(c, o) + '|' + TPL[t](d, o)); }); }
  function pubState(cid) { return store.get(PKEY(cid), null) || {}; }
  function pubSet(cid, t, v) { const m = pubState(cid); m[t] = Object.assign({}, m[t] || {}, v); store.set(PKEY(cid), m); }
  // alasan desain belum bisa terbit otomatis ('' = siap)
  function pubBelum(c, t) { return withT(t, () => pubBelum0(c, t)); }
  function pubBelum0(c, t) {
    const {d, o} = dataFor(c), a = auto(c, modeOf(c, o));
    if (t === 'ecthumb' && !ecBrief(c)) return 'Halaman E-course belum dibuat';
    if (t === 'poster' && modeOf(c, o) === 'ecourse') return 'KATALOG_EC';
    if ((t === 'poster' || t === 'cover') && !d.foto) return 'foto narasumber belum ada';
    const L2 = KURANG.filter(x => x.t.includes(t) && !a._ok[x.k] && !(x.k === 'ilus' ? o.ilus.src : x.k === 'hasil' ? TK(o, c).hasil : TK(o, c)[x.k]));
    if (L2.length) return 'lengkapi dulu: ' + L2.map(x => x.l.toLowerCase()).join(', ');
    if (t === 'poster' || t === 'ecthumb') { let bd = {}; try { bd = JSON.parse(c.briefData || '{}') || {}; } catch (_) {} const key = t === 'ecthumb' ? 'ecourse' : 'kelas'; if (!bd[key]) return `simpan ${key === 'ecourse' ? 'Halaman E-course' : 'Halaman Kelas'} dulu`; }
    if (!(typeof LMSX !== 'undefined' && LMSX.pass)) return 'login admin LMS';
    return '';
  }
  async function unggah(c, t, nama) {
    const jpg = await toImage(t, c, 'jpeg');
    const j = await lmsCall('adm_lp_media', {b64:jpg.split(',')[1], mime:'image/jpeg', nama:namaFile(c, nama, 'jpg'), alt:LBL[t] + ' ' + c.judul});
    if (!j || !j.url) throw new Error('Upload tidak mengembalikan link'); return j.url;
  }
  async function katalogThumb(c, t, key, nama) {
      const url = await unggah(c, t, nama);
      let bd = {}; try { bd = JSON.parse(c.briefData || '{}') || {}; } catch (_) {}
      if (!bd[key]) throw new Error('Halaman belum disimpan');
      const at = new Date().toISOString(); bd[key].lp = Object.assign({}, bd[key].lp || {}, {thumb:url, thumbAt:at}); c.briefData = JSON.stringify(bd);
      if (typeof BF !== 'undefined' && BF && BF.cid === c.id && BF.all && BF.all[key]) { BF.all[key].lp = BF.all[key].lp || {}; BF.all[key].lp.thumb = url; BF.all[key].lp.thumbAt = at; }
      try { const dr = store.get('pkt-brief-' + c.id, null); if (dr && dr[key]) { dr[key].lp = Object.assign({}, dr[key].lp || {}, {thumb:url, thumbAt:at}); store.set('pkt-brief-' + c.id, dr); } } catch (_) {}
      await saveRec('classes', c, 'Thumbnail katalog diperbarui');
      try { await lmsCall('adm_bersih_cache'); } catch (_) {}   // katalog pakarify.com/kelas langsung pakai gambar baru
      return url;
  }
  const PUBRUN = {
    async poster(c) { return katalogThumb(c, 'poster', 'kelas', 'thumbnail-kelas'); },
    async ecthumb(c) { return katalogThumb(c, 'ecthumb', 'ecourse', 'thumbnail-ecourse'); },
    async thumb(c) {
      const url = await unggah(c, 'thumb', 'banner-lms');
      const j = await lmsCall('adm_ops_kelas', {id:c.id}); const k = (j && j.kelas) || {};
      const row = {'Banner URL':url}; if (!k._r) row['Kelas ID'] = c.id;
      await lmsCall('adm_simpan', {tab:'LMS Kelas', row, _r:k._r || undefined, _kunci:k._r ? c.id : undefined});
      if (typeof LMSX !== 'undefined' && LMSX.info && LMSX.info[c.id] && LMSX.info[c.id].kelas) LMSX.info[c.id].kelas.banner = url;
      return url;
    },
    async vbg(c) { const url = await unggah(c, 'vbg', 'virtual-background'); await saveAset(c.id, 'vbg', {link:url, status:'Ada', label:'Virtual Background Zoom'}); return url; },
    async cover(c) { const url = await unggah(c, 'cover', 'cover-rekaman'); await saveAset(c.id, 'cover_rekaman', {link:url, status:'Ada', label:'Cover Rekaman Zoom'}); return url; }
  };
  const PUBQ = {jalan:false, tunda:null};
  async function terbitkan(c, t, paksa) {
    const why = pubBelum(c, t);
    if (why) { if (paksa && why === 'login admin LMS') return lmsConnect(() => terbitkan(c, t, true)); if (paksa) toast('Belum bisa publish: ' + why, 'err'); return false; }
    { const {d, o} = withT(t, () => dataFor(c)), st0 = ST.tab; ST.tab = t; try { await siapkanCut(d, o); } catch (_) {} ST.tab = st0; }   // potongan foto/ilustrasi siap dulu supaya tanda tangan desainnya stabil
    const sig = pubSig(c, t), st = pubState(c.id)[t] || {};
    if (!paksa && st.sig === sig) return false;
    pubSet(c.id, t, {jalan:1}); ulangSide(c);
    try { const url = await PUBRUN[t](c); pubSet(c.id, t, {sig, url, at:new Date().toISOString(), err:'', jalan:0}); return true; }
    catch (e) { pubSet(c.id, t, {err:e.message, jalan:0}); if (paksa) toast('Publish ' + LBL[t] + ' gagal: ' + e.message, 'err'); return false; }
    finally { ulangSide(c); }
  }
  // dipanggil setelah tiap perubahan: tunggu 6 detik tanpa perubahan, lalu terbitkan semua desain yang berubah
  function jadwalTerbit(c) {
    clearTimeout(PUBQ.tunda);
    PUBQ.tunda = setTimeout(async () => {
      if (PUBQ.jalan || ST.cid !== c.id) return; PUBQ.jalan = true;
      let n = 0; try { for (const t of Object.keys(PUB)) if (await terbitkan(c, t)) n++; } finally { PUBQ.jalan = false; }
      if (n) toast(`${n} desain terpublish otomatis`, 'ok');
      sapuEcThumb();
    }, 6000);
  }
  // Thumbnail E-course semua e-course lain ikut dibuat & dipasang otomatis di belakang layar (sekali per perubahan)
  async function sapuEcThumb() {
    if (PUBQ.sapu || PUBQ.jalan || !(typeof LMSX !== 'undefined' && LMSX.pass)) return; PUBQ.sapu = true; let n = 0;
    try { for (const c2 of (S.classes || [])) { if (PUBQ.jalan) break; let bd = {}; try { bd = JSON.parse(c2.briefData || '{}') || {}; } catch (_) {} if (!bd.ecourse || !(bd.ecourse.lp && bd.ecourse.lp.url)) continue;
        if (pubBelum(c2, 'ecthumb')) continue; const st = pubState(c2.id).ecthumb || {}; if (st.sig && st.sig === pubSig(c2, 'ecthumb')) continue;
        if (await terbitkan(c2, 'ecthumb')) n++; } }
    finally { PUBQ.sapu = false; }
    if (n) toast(`Thumbnail E-course ${n} e-course lain ikut dipasang ke katalog`, 'ok');
  }
  function ulangSide(c) { const h = $('#bfPrev'), el = document.querySelector('[data-othpub]'); if (h && el && ST.cid === c.id) el.outerHTML = pubCard(c, ST.tab); }
  function pubCard(c, t) {
    const P = PUB[t], st = pubState(c.id)[t] || {}, why = pubBelum(c, t);
    if (why === 'KATALOG_EC') return `<div class="card" data-othpub><h4>Katalog e-course</h4><p class="muted" style="font-size:12px;margin:0">Versi e-course tidak dipasang ke katalog dari poster. Kartu e-course di pakarify.com/kelas memakai <b>Thumbnail E-course</b> (portrait), yang terbit otomatis.</p><div class="oth-row" style="margin-top:8px"><button class="btn soft sm" data-othtab="ecthumb">Buka Thumbnail E-course</button></div></div>`;
    const beda = !why && st.sig && st.sig !== pubSig(c, t);
    const jam = st.at ? new Date(st.at).toLocaleString('id-ID', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}) : '';
    const status = st.jalan ? '<span class="oth-pst run">Sedang mempublish…</span>'
      : why ? `<span class="oth-pst wait">Menunggu: ${e2(why)}</span>`
      : st.err && !st.sig ? `<span class="oth-pst bad">Gagal: ${e2(st.err)}</span>`
      : beda ? '<span class="oth-pst run">Ada perubahan · terbit otomatis sebentar lagi</span>'
      : st.sig ? `<span class="oth-pst ok">✓ Terpublish ${e2(jam)}${st.url ? ` · <a href="${e2(st.url)}" target="_blank" rel="noopener">lihat</a>` : ''}</span>` : '<span class="oth-pst run">Akan terbit otomatis</span>';
    return `<div class="card" data-othpub><h4>Publish otomatis: ${e2(P.l)}</h4><p class="muted" style="font-size:12px;margin:0">${e2(P.ket)} Setiap kali desainnya berubah, langsung diterbitkan ulang.</p><div style="margin-top:8px">${status}</div>
      <div class="oth-row" style="margin-top:8px">${why === 'login admin LMS' ? '<button class="btn pri sm" data-othpubgo>Login admin LMS</button>' : `<button class="btn soft sm" data-othpubgo ${why ? 'disabled' : ''}>Publish ulang sekarang</button>`}</div></div>`;
  }

  /* ---------- interaksi ---------- */
  const C = () => S.classes.find(x => x.id === ST.cid);
  const ulang = () => { const c = C(), h = $('#bfPrev'); if (c && h) render(h, c); };
  function ubah(fn) { const c = C(); if (!c) return; const o = cfg(c.id); fn(o, c); simpan(c.id, o); }
  document.addEventListener('click', e => {
    if (!ST.cid || $('#v-brief').hidden) return;
    const tb = e.target.closest('[data-othtab]'); if (tb) { ST.tab = tb.dataset.othtab; store.set('pkt-oth-tab', ST.tab); return ulang(); }
    const dl = e.target.closest('[data-othdl]'); if (dl) { const c = C(); return c && download(dl.dataset.othdl, c); }
    if (e.target.closest('[data-othpubgo]')) { const c = C(); return c && terbitkan(c, ST.tab, true); }
    if (e.target.closest('[data-othedit]')) { ST.edit = !ST.edit; return ulang(); }
    const mb = e.target.closest('[data-othmode]'); if (mb) { ubah(o => { o.mode = mb.dataset.othmode; }); return ulang(); }
    if (e.target.closest('[data-othreset]')) { if (!confirm('Kembalikan semua teks ke data kelas?')) return; ubah((o, c) => { if (modeOf(c, o) === 'ecourse') o.teksEc = {}; else o.teks = {}; }); return ulang(); }
    const og = e.target.closest('[data-othgo]'); if (og) { const c = C(); if (!c) return; const g = og.dataset.othgo;
      if (g === 'jadwal') { location.hash = 'jadwal'; return setTimeout(() => openClassForm(c.id), 60); }
      if (g === 'narsum') { location.hash = 'narasumber'; return; }
      if (typeof LPX !== 'undefined') { LPX.tab = g === 'harga' ? 'harga' : 'halaman'; store.set('pkt-lp-tab', LPX.tab); }
      bfOpen(c.id, 'kelas'); if (g === 'harga' && typeof lpHargaMuat === 'function') lpHargaMuat(); return; }
    if (e.target.closest('[data-othfreset]')) { ubah(o => { o.fotoPos = o.fotoPos || {}; delete o.fotoPos[ST.tab]; }); return ulang(); }
    if (e.target.closest('[data-othilusreset]')) { ubah(o => { o.ilus.src = ''; }); return ulang(); }
    const fd = e.target.closest('[data-othfldel]'); if (fd) { ubah(o => { o.fl[+fd.dataset.othfldel] = null; }); return ulang(); }
  });
  const fotoUkur = (pct, simpanJuga) => { const c = C(); if (!c) return; const t = ST.tab, o = cfg(c.id), p = fotoPos(o, t), cx = p.x + p.w / 2, bot = p.y + p.h, w = Math.round(FP[t].w * pct / 100), h = Math.round(FP[t].h * pct / 100), n = {x:Math.round(cx - w / 2), y:bot - h, w, h};
    const el = document.querySelector('#othBox .fp'); if (el) Object.assign(el.style, {left:n.x + 'px', top:n.y + 'px', width:w + 'px', height:h + 'px'});
    const v = document.getElementById('othFsizeV'); if (v) v.textContent = pct + '%';
    if (simpanJuga) ubah(o2 => { o2.fotoPos = o2.fotoPos || {}; o2.fotoPos[t] = n; }); };
  document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.othfsize != null) fotoUkur(+e.target.value, false); });
  document.addEventListener('change', async e => {
    const t = e.target; if (!ST.cid || !t.closest || !t.closest('#bfPrev')) return;
    if (t.dataset.oth) { const k = t.dataset.oth, v = t.value.trim(); ubah((o, c) => { const a = auto(c, modeOf(c, o)), T = TK(o, c); if (v === String(a[k] || '')) delete T[k]; else T[k] = v; }); return ulang(); }
    if (t.dataset.othhasil != null) { const L2 = t.value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 6).map(s => { const [a, ...b] = s.split('|'); return {t:a.trim(), d:b.join('|').trim()}; }); ubah((o, c) => { TK(o, c).hasil = L2; }); return ulang(); }
    if (t.dataset.othfsize != null) return fotoUkur(+t.value, true);
    if (t.dataset.othopt) { ubah(o => { o[t.dataset.othopt] = t.checked; }); return ulang(); }
    if (t.dataset.othilus2) { ubah(o => { o.ilus[t.dataset.othilus2] = t.checked; }); return ulang(); }
    if (t.dataset.othilus != null && t.files && t.files[0]) { try { const u = await kecilkan(t.files[0], 1000); ubah(o => { o.ilus.src = u; }); ulang(); } catch (_) { toast('Gambar tidak bisa dibaca', 'err'); } return; }
    if (t.dataset.othflup != null && t.files && t.files[0]) { const i = +t.dataset.othflup; try { const u = await kecilkan(t.files[0], 900); ubah(o => { o.fl = o.fl || [null, null]; o.fl[i] = {src:u, cut:'', rmbg:false, shadow:true, float:true, x:i ? 760 : 620, y:i ? 640 : 520, w:i ? 260 : 150}; }); ulang(); } catch (_) { toast('Gambar tidak bisa dibaca', 'err'); } return; }
    if (t.dataset.othfl) { const [i, k] = t.dataset.othfl.split('|'); const on = t.checked; ubah(o => { o.fl[+i][k] = on; }); ulang();
      if (k === 'rmbg' && on) { const c = C(), f = cfg(c.id).fl[+i]; if (f && !f.cut) { toast('Menghapus latar… (pertama kali ±30 detik)', 'info'); const u = await potong(f.src); if (u) { ubah(o => { if (o.fl[+i]) o.fl[+i].cut = u; }); ulang(); } } } }
  });
  // geser & ubah ukuran gambar melayang di pratinjau poster
  document.addEventListener('pointerdown', e => {
    const f = e.target.closest('#othBox .fl, #othBox .fp'); if (!f) return; const fp = f.classList.contains('fp'); if (!fp && ST.tab !== 'poster') return;
    e.preventDefault(); const box = document.getElementById('othBox'), s = +box.dataset.s || 1, i = +f.dataset.fl, rz = !!e.target.closest('[data-rz]');
    document.querySelectorAll('#othBox .fl, #othBox .fp').forEach(x => x.classList.toggle('sel', x === f));
    ST.drag = {f, i, fp, rz, s, x0:e.clientX, y0:e.clientY, l:parseFloat(f.style.left), t:parseFloat(f.style.top), w:parseFloat(f.style.width), h:parseFloat(f.style.height)};
    f.setPointerCapture && f.setPointerCapture(e.pointerId);
  });
  document.addEventListener('pointermove', e => {
    const g = ST.drag; if (!g) return; const dx = (e.clientX - g.x0) / g.s, dy = (e.clientY - g.y0) / g.s;
    if (g.fp && g.rz) { const k = Math.max(.3, Math.min(3, (g.w + dx - dy * g.w / g.h) / g.w)), w = g.w * k, h = g.h * k; Object.assign(g.f.style, {width:Math.round(w) + 'px', height:Math.round(h) + 'px', top:Math.round(g.t + g.h - h) + 'px'});
      const v = document.getElementById('othFsizeV'), r = document.getElementById('oth-fsize'), pct = Math.round(w / FP[ST.tab].w * 100); if (v) v.textContent = pct + '%'; if (r) r.value = pct; return; }
    const [MW, MH] = SIZE[ST.tab];
    if (g.rz) g.f.style.width = Math.max(40, Math.min(1000, g.w + dx)) + 'px';
    else { g.f.style.left = Math.round(Math.max(-g.w + 40, Math.min(MW - 40, g.l + dx))) + 'px'; g.f.style.top = Math.round(Math.max(-(g.h || g.w) + 40, Math.min(MH - 40, g.t + dy))) + 'px'; }
  });
  document.addEventListener('pointerup', () => {
    const g = ST.drag; if (!g) return; ST.drag = null;
    if (g.fp) return ubah(o => { o.fotoPos = o.fotoPos || {}; o.fotoPos[ST.tab] = {x:Math.round(parseFloat(g.f.style.left)), y:Math.round(parseFloat(g.f.style.top)), w:Math.round(parseFloat(g.f.style.width)), h:Math.round(parseFloat(g.f.style.height))}; });
    ubah(o => { const f = o.fl[g.i]; if (!f) return; f.x = Math.round(parseFloat(g.f.style.left)); f.y = Math.round(parseFloat(g.f.style.top)); f.w = Math.round(parseFloat(g.f.style.width)); });
  });

  window.OTH = {render, toImage, auto, LBL};
})();
