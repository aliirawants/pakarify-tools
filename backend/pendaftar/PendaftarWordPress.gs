/**
 * Pendaftar dari form lama di WordPress (Fluent Forms) → tab "Pendaftar Kelas", otomatis.
 *
 * Tempat: file "PendaftarWordPress.gs" di project Apps Script "Hcelerate x Pakarify Tools", di samping PendaftarOtomatis.gs.
 * Cara kerja: daftarSinkron_ memanggil daftarWpKumpul_ setiap kali sinkron (paling sering tiap 5 menit untuk bagian ini).
 * Entri baru dibaca dari REST API Fluent Forms (/wp-json/fluentform/v1/submissions) dengan Application Password yang
 * sudah dipakai untuk publish halaman kelas (lmsWp_, kredensial di tab LMS Pengaturan). Tidak ada yang diubah di WordPress:
 * form, halaman, plugin dan pengirimannya tetap seperti sekarang.
 *
 * Aturan:
 *  - setiap entri jadi satu baris "auto-wp-<ID entri>"; nama kelas diambil dari judul form
 *    ("Form Pendaftaran Kelas Environment #2" → "Environment 2", "Form Pembelian ECourse Environment #3" → "E-course Environment 3");
 *  - entri yang sudah pernah di-upload (Entry ID sama) dilewati, jadi tidak dobel dengan data upload lama;
 *  - kontak sama di kelas yang sama → status "Dobel", isian tidak wajar → "Tes" (sama seperti upload);
 *  - status bayar "Belum bayar", kecuali entri berbayar Fluent Forms yang paid; pencocokan pembelian Lynk di
 *    daftarSinkron_ (langkah 3) lalu menandai "Sudah bayar" bila cocok;
 *  - jalan pertama hanya mengambil entri DAFTAR_WP_HARI hari terakhir (default 60), sesudahnya hanya entri baru.
 * Script Properties (opsional): DAFTAR_WP_AKTIF = "Tidak" untuk mematikan; DAFTAR_WP_HARI = jumlah hari jalan pertama.
 * Dicatat otomatis: DAFTAR_WP_SEJAK (batas tanggal), DAFTAR_WP_LAST (ID entri terakhir yang sudah dibaca), DAFTAR_WP_AT.
 */
var DAFTAR_WP_BATCH = 'Otomatis · form WordPress';

function daftarWpGet_(wp, path) {
  var res = UrlFetchApp.fetch(wp.url + '/wp-json/fluentform/v1/' + path, {method: 'get', muteHttpExceptions: true, headers: {Authorization: wp.auth}});
  var code = res.getResponseCode(), body = {};
  try { body = JSON.parse(res.getContentText() || '{}'); } catch (e) {}
  if (code !== 200) throw new Error('Fluent Forms ' + code + (body && body.message ? ': ' + String(body.message).slice(0, 120) : ''));
  return body;
}

// Judul form → nama kelas yang sama dengan nama hasil upload file lama.
function daftarWpKelas_(judul) {
  var s = String(judul || '').replace(/\(\s*#\d+\s*\)/g, ' ').replace(/#\s*(\d+)/g, ' $1').replace(/\s+/g, ' ').trim();
  var ec = /e-?course/i.test(s);
  s = s.replace(/^form\s+/i, '').replace(/^(pendaftaran|pembelian|registrasi|daftar)\s+/i, '').replace(/^(kelas|masterclass)\s+/i, '').replace(/^e-?course\s+/i, '').trim();
  return (ec ? 'E-course ' : '') + (s || String(judul || 'Form WordPress'));
}

// Kolom form → kolom Pendaftar Kelas, dari label field (sama dengan pencocokan judul kolom saat upload file).
var DAFTAR_WP_COLS = [['instansi', /instansi|perusahaan|universitas|organisasi|company|afiliasi/i], ['pekerjaan', /pekerjaan|profesi|jabatan|occupation/i],
  ['email', /e-?mail/i], ['wa', /whats ?app|\bwa\b|no\.? ?(hp|telp|telepon)|nomor|phone|handphone/i], ['sumber', /darimana|dari mana|mengetahui|sumber|tahu kelas/i],
  ['motivasi', /ekspektasi|motivasi|alasan|harapan|tertarik/i], ['voucher', /voucher|referral|kode/i], ['paket', /biaya|paket|htm|harga|tiket|price/i], ['nama', /nama|name/i]];

function daftarWpForm_(wp, id) {
  var cache = CacheService.getScriptCache(), key = 'daftar_wp_form_' + id, hit = cache.get(key);
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var j = daftarWpGet_(wp, 'forms/' + id), f = j.form || j, ff = f.form_fields;
  if (typeof ff === 'string') { try { ff = JSON.parse(ff); } catch (e) { ff = {}; } }
  var map = {}, pakai = {};
  var cocok = function (label) {
    for (var i = 0; i < DAFTAR_WP_COLS.length; i++) if (!pakai[DAFTAR_WP_COLS[i][0]] && DAFTAR_WP_COLS[i][1].test(label)) return DAFTAR_WP_COLS[i][0];
    return '';
  };
  var jalan = function (arr) {
    (arr || []).forEach(function (e) {
      if (!e) return;
      if (e.columns) { e.columns.forEach(function (c) { jalan(c.fields); }); return; }
      var nm = e.attributes && e.attributes.name; if (!nm) return;
      if (e.element === 'input_name') { if (!pakai.nama) { map[nm] = 'nama'; pakai.nama = 1; } return; }
      var label = String((e.settings && (e.settings.label || e.settings.admin_field_label)) || nm);
      var k = e.element === 'input_email' && !pakai.email ? 'email' : cocok(label);
      if (k) { map[nm] = k; pakai[k] = 1; }
    });
  };
  jalan(ff && ff.fields);
  var out = {judul: String(f.title || ('Form ' + id)), map: map};
  cache.put(key, JSON.stringify(out), 6 * 3600);
  return out;
}

function daftarWpNilai_(v) {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(daftarWpNilai_).filter(String).join(', ');
  if (typeof v === 'object') return ['first_name', 'middle_name', 'last_name'].map(function (k) { return v[k] || ''; }).filter(String).join(' ') ||
    Object.keys(v).map(function (k) { return daftarWpNilai_(v[k]); }).filter(String).join(' ');
  return String(v).trim();
}
function daftarWpHarga_(t) {
  var s = String(t || '').toLowerCase(), m = s.match(/(\d+(?:[.,]\d+)?)\s*(rb|ribu|k)\b/);
  if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * 1000);
  m = s.match(/rp\.?\s*([\d.]+)/); if (m) return Number(m[1].replace(/\./g, '')) || '';
  m = s.match(/^\s*(\d{4,7})\s*$/); return m ? Number(m[1]) : '';
}
function daftarWpPaket_(t) {
  var s = String(t || '').trim(), m = s.match(/\(([^)]+)\)/);
  return (m ? m[1] : s.replace(/^\s*(rp\.?\s*)?[\d.,]+\s*(rb|ribu|k)?\s*/i, '').replace(/\s*[-–:]\s*rp\.?\s*[\d.,]+.*$/i, '')).trim() || s;
}
function daftarWpTes_(r) {
  return /^\s*\d+\s*[a-z]{0,4}\s*$/i.test(r.motivasi || '') || /\b(test|tes|testing|coba|dummy|asdf|qwerty)\b/i.test([r.nama, r.email].join(' '));
}

/**
 * Dipanggil daftarSinkron_. vals/C = isi tab Pendaftar Kelas dan indeks kolomnya.
 * Mengembalikan {recs: [...baris siap tulis], maxId, n} atau null kalau dimatikan/belum waktunya.
 * DAFTAR_WP_LAST baru disimpan lewat daftarWpSelesai_ setelah baris benar-benar tertulis.
 */
function daftarWpKumpul_(vals, C, hari) {
  var P = PropertiesService.getScriptProperties();
  if (String(P.getProperty('DAFTAR_WP_AKTIF') || 'Ya') === 'Tidak') return null;
  var cache = CacheService.getScriptCache();
  if (cache.get('daftar_wp_jeda')) return null;
  cache.put('daftar_wp_jeda', '1', 300);
  var wp = lmsWp_();
  var sejak = P.getProperty('DAFTAR_WP_SEJAK');
  if (!sejak) {
    var nHari = Math.max(1, Number(P.getProperty('DAFTAR_WP_HARI')) || 60);
    sejak = Utilities.formatDate(new Date(Date.now() - nHari * 864e5), 'Asia/Jakarta', 'yyyy-MM-dd');
    P.setProperty('DAFTAR_WP_SEJAK', sejak);
  }
  var last = Number(P.getProperty('DAFTAR_WP_LAST')) || 0;

  // entri terbaru dari semua form, berhenti di entri yang sudah dibaca atau sebelum tanggal batas
  var ambil = [], maxId = last, stop = false;
  for (var page = 1; page <= 20 && !stop; page++) {
    var j = daftarWpGet_(wp, 'submissions?per_page=100&sort_by=DESC&page=' + page), d = j.data || [];
    d.forEach(function (x) {
      if (stop) return;
      var id = Number(x.id) || 0;
      if (id <= last || String(x.created_at || '').slice(0, 10) < sejak) { stop = true; return; }
      if (id > maxId) maxId = id;
      if (/^(trashed|spam)$/i.test(String(x.status || ''))) return;
      ambil.push(x);
    });
    if (!d.length || page >= Number(j.last_page || 1)) stop = true;
  }
  if (!ambil.length) return {recs: [], maxId: maxId, n: 0};

  // entri yang sudah ada (hasil upload / sinkron sebelumnya) dan kontak per kelas
  var get = function (row, k) { return k in C ? row[C[k]] : ''; };
  var adaEntry = {}, kontak = {};
  for (var i = 1; i < vals.length; i++) {
    var en = String(get(vals[i], 'Entry ID') || ''); if (en) adaEntry[en] = 1;
    var st = String(get(vals[i], 'Status Bayar') || ''); if (/^(Tes|Dobel|Batal)$/.test(st)) continue;
    var kl = String(get(vals[i], 'Kelas') || '').toLowerCase(), em = lmsLower_(get(vals[i], 'Email')), hp = lmsHp_(get(vals[i], 'WhatsApp')), nm = String(get(vals[i], 'Nama') || '');
    if (em) kontak[kl + '|e|' + em] = nm; if (hp) kontak[kl + '|w|' + hp] = nm;
  }

  var recs = [];
  ambil.sort(function (a, b) { return Number(a.id) - Number(b.id); }).forEach(function (x) {
    var eid = String(x.id);
    if (adaEntry[eid]) return;
    var fm; try { fm = daftarWpForm_(wp, x.form_id); } catch (e) { return; }
    var resp = x.response; if (typeof resp === 'string') { try { resp = JSON.parse(resp); } catch (e) { resp = {}; } }
    var r = {};
    Object.keys(fm.map).forEach(function (nm) { if (resp && resp[nm] != null && !r[fm.map[nm]]) r[fm.map[nm]] = daftarWpNilai_(resp[nm]); });
    if (!r.nama && !r.email && !r.wa) return;
    var kelas = daftarWpKelas_(fm.judul), kl = kelas.toLowerCase();
    var email = lmsLower_(r.email), wa = lmsHp_(r.wa);
    var status = /^paid$/i.test(String(x.payment_status || '')) ? 'Sudah bayar' : 'Belum bayar', dup = '';
    if (daftarWpTes_({nama: r.nama, email: email, motivasi: r.motivasi})) { status = 'Tes'; dup = 'Kemungkinan data tes (isian tidak wajar)'; }
    else {
      var lama = (email && kontak[kl + '|e|' + email]) || (wa && kontak[kl + '|w|' + wa]);
      if (lama && status !== 'Sudah bayar') { status = 'Dobel'; dup = 'Dobel: sudah terdaftar sebelumnya sebagai ' + lama; }
      if (email) kontak[kl + '|e|' + email] = r.nama || email; if (wa) kontak[kl + '|w|' + wa] = r.nama || wa;
    }
    var tgl = daftarTgl_(x.created_at);
    recs.push({'ID': 'auto-wp-' + eid, 'Kelas': kelas, 'Kelas ID': '', 'Nama': r.nama || '', 'Instansi': r.instansi || '', 'Pekerjaan': r.pekerjaan || '',
      'Email': email, 'WhatsApp': wa, 'Sumber Info': r.sumber || 'Form WordPress', 'Motivasi': r.motivasi || '', 'Voucher': r.voucher || '',
      'Paket': r.paket ? daftarWpPaket_(r.paket) : '', 'Harga': r.paket ? daftarWpHarga_(r.paket) : '', 'Entry ID': eid, 'Tanggal Daftar': tgl,
      'Status Bayar': status, 'Tanggal Bayar': status === 'Sudah bayar' ? tgl.slice(0, 10) : '', 'Duplikat': dup, 'Batch Upload': DAFTAR_WP_BATCH, 'Diupdate': hari});
    adaEntry[eid] = 1;
  });
  return {recs: recs, maxId: maxId, n: recs.length};
}

function daftarWpSelesai_(info) {
  if (!info) return;
  var P = PropertiesService.getScriptProperties();
  if (info.maxId) P.setProperty('DAFTAR_WP_LAST', String(info.maxId));
  P.setProperty('DAFTAR_WP_AT', new Date().toISOString());
}

// Jalankan dari editor untuk melihat apa yang akan diambil, tanpa menulis ke Sheet.
function daftarWpCoba() {
  CacheService.getScriptCache().remove('daftar_wp_jeda');
  var sh = lmsSS_().getSheetByName(DAFTAR_TAB), vals = sh.getDataRange().getValues(), C = {};
  vals[0].forEach(function (h, i) { C[String(h)] = i; });
  var P = PropertiesService.getScriptProperties(), sejak0 = P.getProperty('DAFTAR_WP_SEJAK');
  var info = daftarWpKumpul_(vals, C, Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd'));
  if (!sejak0) P.deleteProperty('DAFTAR_WP_SEJAK');
  CacheService.getScriptCache().remove('daftar_wp_jeda');
  Logger.log(JSON.stringify({n: info && info.n, maxId: info && info.maxId,
    perKelas: (info && info.recs || []).reduce(function (a, r) { a[r.Kelas] = (a[r.Kelas] || 0) + 1; return a; }, {})}));
}
