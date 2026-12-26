/**
 * Pendaftar otomatis untuk menu Marketing → Pendaftar di Pakarify Tools.
 *
 * Tempat: file "PendaftarOtomatis.gs" di project Apps Script "Hcelerate x Pakarify Tools".
 * Mengisi tab "Pendaftar Kelas" sendiri, untuk SEMUA kelas yang dipublish dari Tools (tanpa pengaturan per kelas):
 *   - setiap pendaftaran di halaman kelas (tab LMS Leads, termasuk order Midtrans) → satu baris "auto-<Lead ID>";
 *   - pembeli Lynk di kelas yang sama yang tidak lewat form halaman kelas (tab LMS Akses) → baris "auto-a-<Akses ID>";
 *   - pendaftar form lama di WordPress (Fluent Forms) → baris "auto-wp-<ID entri>" (PendaftarWordPress.gs);
 *   - status bayar ikut otomatis: Lunas di Midtrans / Tandai lunas manual / cocok pembelian Lynk → "Sudah bayar".
 * Baris hasil upload file lama yang masih "Belum bayar" ikut ditandai "Sudah bayar" bila cocok dengan pembelian
 * (email atau WhatsApp sama, kelas sama, dalam 45 hari setelah daftar).
 * Tidak pernah menghapus baris, tidak menimpa Catatan, dan tidak mengubah status Batal/Dobel/Tes yang diatur tim.
 *
 * Dijalankan: (1) dari cron Worker lewat lmsPayPending_ paling sering tiap 10 menit, (2) segera setelah order Lunas,
 * (3) saat menu Pendaftar dibuka di Tools (aksi admin adm_daftar_sinkron).
 */
var DAFTAR_TAB = 'Pendaftar Kelas';
var DAFTAR_BATCH = 'Otomatis · halaman kelas Tools';

function daftarSinkronTiap_(menit) {
  var c = CacheService.getScriptCache();
  if (c.get('daftar_jeda')) return null;
  c.put('daftar_jeda', '1', Math.max(60, menit * 60));
  return daftarSinkron_();
}

function daftarTgl_(v) {
  if (!v) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm');
  var s = String(v).trim(), m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) + (m[4] ? ' ' + ('0' + m[4]).slice(-2) + ':' + m[5] : '');
  var m2 = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (m2 && !/Z|[+-]\d{2}:?\d{2}$/.test(s)) return m2[1] + '-' + m2[2] + '-' + m2[3] + (m2[4] ? ' ' + m2[4] + ':' + m2[5] : '');
  var t = lmsTime_(s); return t ? Utilities.formatDate(new Date(t), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm') : s.slice(0, 16);
}
function daftarMs_(v) { var s = daftarTgl_(v); if (!s) return 0; var t = Date.parse(s.replace(' ', 'T') + (s.length <= 10 ? 'T00:00' : '') + ':00+07:00'); return isNaN(t) ? 0 : t; }

function daftarSumber_(utm, halaman) {
  var u = String(utm || '').toLowerCase(), src = (u.match(/utm_source=([^&]+)/) || [])[1] || '';
  if (/fbclid=/.test(u) || /^(fb|facebook|ig|instagram|meta)/.test(src)) return 'Iklan Meta';
  if (src) return 'Tautan ' + decodeURIComponent(src).slice(0, 30);
  return 'Halaman kelas';
}

function daftarTes_(x, emailAdmin) {
  var t = [x.paket, x.nama, x.utm, x.halaman, x.catatan].join(' ');
  if (/(^|[^a-z])(tes|test|uji|sandbox|smoke)([^a-z]|$)/i.test(t)) return true;
  return !!(emailAdmin && x.email && x.email === emailAdmin);
}

function daftarKata_(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/)
    .filter(function (w) { return w.length >= 4 && !/^(masterclass|kelas|untuk|dengan|dari|yang|cara|bikin|tools|online)$/.test(w); });
}

function daftarSinkron_() {
  var cache = CacheService.getScriptCache();
  if (cache.get('daftar_jalan')) return {ok: true, sibuk: true};
  cache.put('daftar_jalan', '1', 120);
  try {
    var sh = lmsSS_().getSheetByName(DAFTAR_TAB);
    if (!sh) return {ok: false, error: 'Tab "' + DAFTAR_TAB + '" tidak ditemukan.'};
    var vals = sh.getDataRange().getValues(), H = (vals[0] || []).map(String), C = {};
    H.forEach(function (h, i) { C[h] = i; });
    ['ID', 'Kelas', 'Nama', 'Email', 'WhatsApp', 'Status Bayar'].forEach(function (k) { if (!(k in C)) throw new Error('Kolom "' + k + '" tidak ada di tab ' + DAFTAR_TAB); });
    var get = function (row, k) { return k in C ? row[C[k]] : ''; }, set = function (row, k, v) { if (k in C) row[C[k]] = v; };
    var byId = {}; for (var i = 1; i < vals.length; i++) { var id0 = String(vals[i][C['ID']] || ''); if (id0) byId[id0] = i; }

    var jad = {}; try { jad = lmsJadwal_(); } catch (e) {}
    var orders = {}; lmsRead_('LMS Order').rows.forEach(function (o) { orders[String(o['Order ID'])] = o; });
    var leads = lmsRead_('LMS Leads').rows, akses = [];
    try { akses = lmsRead_('LMS Akses').rows; } catch (e) {}
    var emailAdmin = ''; try { emailAdmin = lmsLower_(lmsSet_('EMAIL_PENGIRIM', '')); } catch (e) {}
    var hari = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
    var baru = [], ubah = {}, nBaru = 0, nBayar = 0, nCocok = 0;
    var judulOf = function (kid, alt) { return (jad[kid] && jad[kid].judul) || alt || kid; };

    // index pembelian (untuk mencocokkan) dan kontak lead per kelas
    var beli = [], kontak = {}, kelasTools = {};
    leads.forEach(function (l) {
      var kid = String(l['Kelas ID'] || ''); if (!kid) return; kelasTools[kid] = 1;
      var em = lmsLower_(l['Email']), hp = lmsHp_(l['HP']);
      if (em) kontak[kid + '|' + em] = 1; if (hp) kontak[kid + '|' + hp] = 1;
    });
    akses.forEach(function (a) {
      if (String(a['Status']) === 'Dicabut' || /^Bonus/i.test(String(a['Paket'] || ''))) return;
      beli.push({kid: String(a['Kelas ID'] || ''), em: lmsLower_(a['Email']), hp: lmsHp_(a['HP']), t: daftarMs_(a['Tanggal Beli']), tgl: daftarTgl_(a['Tanggal Beli']),
        judul: String(a['Judul Kelas'] || a['Judul Barang Lynk'] || ''), a: a});
    });

    var tulis = function (rec) {
      var at = byId[rec.ID];
      if (at === undefined) {
        var row = H.map(function () { return ''; });
        Object.keys(rec).forEach(function (k) { set(row, k, rec[k]); });
        baru.push(row); byId[rec.ID] = -1; nBaru++; return;
      }
      if (at < 0) return;
      var cur = vals[at], st = String(get(cur, 'Status Bayar') || ''), ch = false;
      if (rec['Status Bayar'] === 'Sudah bayar' && st !== 'Sudah bayar' && !/^(Batal|Dobel|Tes)$/.test(st)) {
        set(cur, 'Status Bayar', 'Sudah bayar'); set(cur, 'Tanggal Bayar', rec['Tanggal Bayar'] || hari); ch = true; nBayar++;
      }
      ['Harga', 'Instansi', 'Pekerjaan', 'Paket'].forEach(function (k) { if (rec[k] && !get(cur, k)) { set(cur, k, rec[k]); ch = true; } });
      if (ch) { set(cur, 'Diupdate', hari); ubah[at] = 1; }
    };

    // 1) pendaftaran dari halaman kelas Tools
    leads.forEach(function (l) {
      var lid = String(l['Lead ID'] || ''); if (!lid) return;
      var kid = String(l['Kelas ID'] || ''), m = String(l['Catatan'] || '').match(/Order\s+(\S+)/), oid = m ? m[1] : '', o = oid ? orders[oid] : null;
      var x = {paket: l['Paket'], nama: l['Nama'], utm: l['UTM'], halaman: l['Halaman'], catatan: l['Catatan'], email: lmsLower_(l['Email'])};
      var lunas = String(l['Status']) === 'Sudah bayar' || (o && String(o['Status']) === 'Lunas');
      var st = String(l['Status']) === 'Tes' || daftarTes_(x, emailAdmin) ? 'Tes' : lunas ? 'Sudah bayar' : 'Belum bayar';
      var harga = o ? Math.round(Number(o['Total']) || 0) : 0;
      if (!harga) { try { var hg = lmsHargaPaket_(kid, String(l['Paket'] || '').replace(/\s*×\s*\d+$/, '')); harga = hg ? Math.round(Number(hg.harga) || 0) : 0; } catch (e) {} }
      tulis({'ID': 'auto-' + lid, 'Kelas': judulOf(kid, l['Judul Kelas']), 'Kelas ID': kid, 'Nama': String(l['Nama'] || ''), 'Instansi': o ? String(o['Instansi'] || '') : '',
        'Pekerjaan': o ? String(o['Jabatan PIC'] || '') : '', 'Email': x.email, 'WhatsApp': lmsHp_(l['HP']), 'Sumber Info': daftarSumber_(l['UTM'], l['Halaman']),
        'Paket': String(l['Paket'] || ''), 'Harga': harga || '', 'Entry ID': oid || lid, 'Tanggal Daftar': daftarTgl_(l['Waktu']), 'Status Bayar': st,
        'Tanggal Bayar': st === 'Sudah bayar' ? daftarTgl_((o && o['Dibayar']) || l['Dibayar']) || hari : '', 'Batch Upload': DAFTAR_BATCH, 'Diupdate': hari});
    });

    // 2) pembeli Lynk di kelas Tools yang tidak lewat form halaman kelas
    beli.forEach(function (b) {
      var a = b.a, src = String(a['Sumber'] || '');
      if (!b.kid || !kelasTools[b.kid] || /Midtrans|Manual/i.test(src)) return;
      if ((b.em && kontak[b.kid + '|' + b.em]) || (b.hp && kontak[b.kid + '|' + b.hp])) return;
      if (daftarTes_({paket: a['Paket'], nama: a['Nama'], catatan: a['Catatan'], email: b.em}, emailAdmin)) return;
      tulis({'ID': 'auto-a-' + a['Akses ID'], 'Kelas': judulOf(b.kid, a['Judul Kelas']), 'Kelas ID': b.kid, 'Nama': String(a['Nama'] || ''), 'Email': b.em, 'WhatsApp': b.hp,
        'Sumber Info': 'Lynk', 'Paket': String(a['Paket'] || ''), 'Entry ID': String(a['Akses ID'] || ''), 'Tanggal Daftar': b.tgl, 'Status Bayar': 'Sudah bayar',
        'Tanggal Bayar': b.tgl || hari, 'Batch Upload': DAFTAR_BATCH, 'Diupdate': hari});
      if (b.em) kontak[b.kid + '|' + b.em] = 1; if (b.hp) kontak[b.kid + '|' + b.hp] = 1;
    });

    // 2b) form lama di WordPress (Fluent Forms), lihat PendaftarWordPress.gs
    var wpInfo = null;
    if (typeof daftarWpKumpul_ === 'function') { try { wpInfo = daftarWpKumpul_(vals, C, hari); } catch (e) { wpInfo = {error: String(e && e.message || e)}; } }
    if (wpInfo && wpInfo.recs) wpInfo.recs.forEach(tulis);

    // 3) baris upload lama yang masih "Belum bayar": cocokkan dengan pembelian
    for (var r = 1; r < vals.length; r++) {
      var row = vals[r], rid = String(row[C['ID']] || '');
      if (!rid || /^auto-(?!wp-)/.test(rid) || String(get(row, 'Status Bayar')) !== 'Belum bayar') continue;
      var em = lmsLower_(get(row, 'Email')), hp = lmsHp_(get(row, 'WhatsApp')), kid = String(get(row, 'Kelas ID') || ''), td = daftarMs_(get(row, 'Tanggal Daftar'));
      if (!em && !hp) continue;
      var kata = daftarKata_(get(row, 'Kelas'));
      var hit = null;
      for (var j = 0; j < beli.length && !hit; j++) {
        var b2 = beli[j];
        if (!((em && b2.em === em) || (hp && b2.hp && b2.hp === hp))) continue;
        if (kid ? b2.kid !== kid : !(td && b2.t && b2.t >= td - 864e5 && b2.t <= td + 45 * 864e5 && kata.some(function (w) { return daftarKata_(b2.judul).indexOf(w) > -1; }))) continue;
        hit = b2;
      }
      if (!hit) continue;
      set(row, 'Status Bayar', 'Sudah bayar'); set(row, 'Tanggal Bayar', hit.tgl || hari); set(row, 'Diupdate', hari);
      if (!get(row, 'Catatan')) set(row, 'Catatan', 'Otomatis: cocok pembelian ' + String(hit.judul).slice(0, 60));
      ubah[r] = 1; nCocok++;
    }

    Object.keys(ubah).forEach(function (k) { var ri = Number(k); sh.getRange(ri + 1, 1, 1, H.length).setValues([vals[ri]]); });
    if (baru.length) sh.getRange(sh.getLastRow() + 1, 1, baru.length, H.length).setValues(baru);
    var at = new Date().toISOString();
    PropertiesService.getScriptProperties().setProperty('DAFTAR_SYNC_AT', at);
    if (wpInfo && !wpInfo.error && typeof daftarWpSelesai_ === 'function') daftarWpSelesai_(wpInfo);
    var hasil = {ok: true, baru: nBaru, bayar: nBayar, cocok: nCocok, at: at};
    if (wpInfo) hasil.wordpress = wpInfo.error ? {error: wpInfo.error} : {baru: wpInfo.n};
    return hasil;
  } finally { cache.remove('daftar_jalan'); }
}

function daftarAdmin_(a, r) {
  if (a === 'adm_daftar_sinkron') return daftarSinkron_();
  if (a === 'adm_daftar_status') return {ok: true, at: PropertiesService.getScriptProperties().getProperty('DAFTAR_SYNC_AT') || ''};
  return {ok: false, error: 'Aksi tidak dikenal'};
}

// Jalankan dari editor untuk mengisi sekarang (aman diulang).
function daftarSinkronSekarang() { Logger.log(JSON.stringify(daftarSinkron_())); }
