/**
 * Meta Conversions API (CAPI) untuk Pakarify: event Purchase dikirim dari server saat order Lunas.
 *
 * Tempat: file baru "MetaCapi.gs" di project Apps Script "Hcelerate x Pakarify Tools"
 * (di samping Kode.gs dan lms.gs). Dipanggil dari lmsLunas_ di lms.gs, jadi otomatis berlaku untuk
 * semua jalur pelunasan: Midtrans (webhook lewat Cloudflare Worker), bayar tempo yang dilunasi,
 * dan tombol "Tandai lunas manual" (transfer/QRIS di luar Midtrans) di Tools → LMS → Order.
 *
 * Deduplikasi: event_id = Order ID (mis. PKF261226ABC123). Halaman kelas mengirim Purchase dari browser
 * dengan eventID yang sama, jadi Meta menghitungnya sekali.
 *
 * Pengaturan di Script Properties (Project Settings → Script properties), BUKAN di Sheet:
 *   META_PIXEL_ID     ID dataset/pixel di Events Manager (angka saja)
 *   META_CAPI_TOKEN   access token Conversions API (dibuat sendiri di Events Manager)
 *   META_TEST_CODE    (opsional) kode Test Events, mis. TEST12345. Hapus setelah selesai tes.
 *   META_CAPI_AKTIF   (opsional) isi "Tidak" untuk mematikan sementara tanpa mengubah kode
 *   META_API_VERSION  (opsional) versi Graph API, bawaan di bawah
 */
var META_API_DEFAULT = 'v24.0';

function metaCfg_() {
  var p = PropertiesService.getScriptProperties();
  return {
    pixel: String(p.getProperty('META_PIXEL_ID') || '').replace(/\D/g, ''),
    token: String(p.getProperty('META_CAPI_TOKEN') || '').trim(),
    test: String(p.getProperty('META_TEST_CODE') || '').trim(),
    ver: String(p.getProperty('META_API_VERSION') || META_API_DEFAULT).trim(),
    aktif: String(p.getProperty('META_CAPI_AKTIF') || 'Ya').trim().toLowerCase() !== 'tidak'
  };
}

// SHA-256 hex dari nilai yang sudah dinormalisasi (aturan Meta: huruf kecil, tanpa spasi di ujung).
function metaHash_(v) {
  v = String(v == null ? '' : v).trim().toLowerCase();
  if (!v) return '';
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, v, Utilities.Charset.UTF_8);
  return b.map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join('');
}

function metaHp_(hp) {
  var d = String(hp || '').replace(/\D/g, '');
  if (d.indexOf('0') === 0) d = '62' + d.slice(1);
  else if (d.indexOf('8') === 0) d = '62' + d;
  return /^62\d{8,13}$/.test(d) ? d : '';
}

function metaNama_(nama) {
  var w = String(nama || '').toLowerCase().replace(/[^a-z\u00c0-\u024f\s]/g, ' ').trim().split(/\s+/).filter(String);
  return {fn: w[0] || '', ln: w.length > 1 ? w[w.length - 1] : ''};
}

// Dipanggil di lmsPayBuat_ saat order dibuat: simpan cookie Meta (_fbp/_fbc), browser, halaman, dan IP
// (bila Worker meneruskannya) ke kolom "Meta" tab LMS Order. Nilai yang tidak sesuai format dibuang.
function metaDariOrder_(r) {
  try {
    var m = (r && r.meta) || {}, o = {};
    var fbp = String(m.fbp || ''), fbc = String(m.fbc || ''), ua = String(m.ua || ''), url = String(m.url || ''), ip = String((r && r.ip) || '');
    if (/^fb\.\d\.\d{10,13}\.\d{1,25}$/.test(fbp)) o.fbp = fbp;
    if (/^fb\.\d\.\d{10,13}\.[\w.\-]{1,500}$/.test(fbc)) o.fbc = fbc;
    if (ua) o.ua = ua.replace(/[\r\n\t]/g, ' ').slice(0, 400);
    if (/^https:\/\/([a-z0-9-]+\.)*pakarify\.com\//i.test(url)) o.url = url.split('?')[0].slice(0, 300);
    if (/^[0-9a-f:.]{3,45}$/i.test(ip)) o.ip = ip;
    return Object.keys(o).length ? JSON.stringify(o) : '';
  } catch (e) { return ''; }
}

// Waktu event: waktu Dibayar bila terbaca dan belum lewat 7 hari (batas Meta), selain itu sekarang.
function metaWaktu_(v) {
  var now = Math.floor(Date.now() / 1000), t = 0;
  try { t = v instanceof Date ? v.getTime() : (typeof lmsTime_ === 'function' ? lmsTime_(v) : Date.parse(String(v || ''))); } catch (e) { t = 0; }
  t = Math.floor((Number(t) || 0) / 1000);
  return t > now - 7 * 86400 + 600 && t <= now ? t : now;
}

// Kirim Purchase untuk satu baris LMS Order. Mengembalikan teks status untuk kolom "Meta CAPI".
function metaKirimPurchase_(o) {
  var c = metaCfg_();
  if (!c.aktif) return 'Lewat: META_CAPI_AKTIF = Tidak';
  if (!c.pixel || !c.token) return 'Lewat: META_PIXEL_ID / META_CAPI_TOKEN belum diisi';
  if (/^Terkirim/.test(String(o['Meta CAPI'] || ''))) return '';            // sudah pernah terkirim
  var total = Math.round(Number(o['Total']) || 0);
  if (total <= 0) return 'Lewat: total Rp0 (gratis), bukan Purchase';
  var id = String(o['Order ID'] || '').trim();
  if (!id) return 'Lewat: Order ID kosong';

  var mt = {}; try { mt = JSON.parse(String(o['Meta'] || '{}')) || {}; } catch (e) { mt = {}; }
  var nm = metaNama_(o['Nama']), ud = {};
  var put = function (k, v) { if (v) ud[k] = [v]; };
  put('em', metaHash_(o['Email']));
  put('ph', metaHash_(metaHp_(o['HP'])));
  put('fn', metaHash_(nm.fn));
  put('ln', metaHash_(nm.ln));
  put('country', metaHash_('id'));
  put('external_id', metaHash_(o['Email']));
  if (mt.fbp) ud.fbp = mt.fbp;
  if (mt.fbc) ud.fbc = mt.fbc;
  if (mt.ua) ud.client_user_agent = mt.ua;
  if (mt.ip) ud.client_ip_address = mt.ip;

  var n = Math.max(1, Number(o['Jumlah']) || 1), kid = String(o['Kelas ID'] || '');
  var ev = {
    event_name: 'Purchase',
    event_time: metaWaktu_(o['Dibayar']),
    event_id: id,
    action_source: 'website',
    event_source_url: mt.url || String(o['Halaman'] || '') || 'https://pakarify.com/',
    user_data: ud,
    custom_data: {
      currency: 'IDR', value: total, order_id: id,
      content_ids: [kid], content_name: String(o['Judul Kelas'] || ''), content_type: 'product',
      content_category: /e-?course/i.test(String(o['Paket'] || '')) ? 'E-course' : 'Kelas live',
      num_items: n, contents: [{id: kid, quantity: n, item_price: Math.round(Number(o['Harga Satuan']) || total / n)}]
    }
  };
  var body = {data: [ev], access_token: c.token};
  if (c.test) body.test_event_code = c.test;

  var res = UrlFetchApp.fetch('https://graph.facebook.com/' + c.ver + '/' + c.pixel + '/events', {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true
  });
  var code = res.getResponseCode(), j = {};
  try { j = JSON.parse(res.getContentText()) || {}; } catch (e) { j = {}; }
  var waktu = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM HH:mm');
  if (code === 200 && Number(j.events_received) >= 1) return 'Terkirim ' + waktu + (c.test ? ' [TEST ' + c.test + ']' : '');
  var msg = (j.error && (j.error.error_user_msg || j.error.message)) || ('HTTP ' + code);
  return 'Gagal ' + waktu + ': ' + String(msg).replace(/[\r\n]+/g, ' ').slice(0, 180);
}

// Jalankan dari editor: cek pengaturan tanpa menampilkan token.
function metaCek() {
  var c = metaCfg_();
  Logger.log('Aktif: %s | Pixel ID: %s | Token: %s | Test code: %s | Versi: %s',
    c.aktif ? 'Ya' : 'Tidak', c.pixel || '(kosong)', c.token ? 'terisi (' + c.token.length + ' karakter)' : '(kosong)', c.test || '(tidak ada)', c.ver);
}

// Jalankan dari editor untuk tes: kirim satu Purchase contoh (data rekaan, Rp1.000) ke Test Events.
// Hanya jalan kalau META_TEST_CODE terisi, supaya tidak tercampur ke data iklan asli.
function metaTesPurchase() {
  var c = metaCfg_();
  if (!c.test) throw new Error('Isi META_TEST_CODE dulu (kode dari Events Manager → Test events).');
  Logger.log(metaTesPurchase_());
}

/* ===================== Menu Tools: Marketing → Pendaftar → Pelacakan Meta =====================
   Dipanggil dari lmsAdmin_ (sudah lewat cek passcode admin):
     if (a.indexOf('adm_meta_') === 0) return metaAdmin_(a, r);
   Token tidak pernah dikirim balik ke browser; yang dikirim hanya "terisi / belum". */
function metaAdmin_(a, r) {
  if (a === 'adm_meta_status') return metaStatus_();
  if (a === 'adm_meta_simpan') return metaSimpan_(r || {});
  if (a === 'adm_meta_tes') {
    var c = metaCfg_();
    if (!c.pixel || !c.token) return {ok: false, error: 'Isi Pixel ID dan token dulu.'};
    if (!c.test) return {ok: false, error: 'Isi kode Test events dulu, supaya tes tidak tercampur ke data iklan.'};
    var res = metaTesPurchase_();
    return /^Terkirim/.test(res) ? {ok: true, pesan: 'Purchase tes terkirim. Cek tab Test events di Events Manager.'} : {ok: false, error: res};
  }
  if (a === 'adm_meta_ulang') return metaUlang_();
  return {ok: false, error: 'Aksi tidak dikenal'};
}

function metaStatus_() {
  var c = metaCfg_(), per = {}, jad = {};
  try { jad = lmsJadwal_(); } catch (e) {}
  var k = function (id, judul) { id = String(id || '-'); if (!per[id]) per[id] = {id: id, judul: (jad[id] && jad[id].judul) || judul || id, lead: 0, order: 0, lunas: 0, nilai: 0, kirim: 0, gagal: 0, belum: 0}; return per[id]; };
  try { lmsRead_('LMS Leads').rows.forEach(function (l) { k(l['Kelas ID'], l['Judul Kelas']).lead++; }); } catch (e) {}
  var batas = Date.now() - 7 * 864e5;
  try {
    lmsRead_('LMS Order').rows.forEach(function (o) {
      var x = k(o['Kelas ID'], o['Judul Kelas']); x.order++;
      if (String(o['Status']) !== 'Lunas') return;
      var tot = Math.round(Number(o['Total']) || 0); x.lunas++; x.nilai += tot;
      var m = String(o['Meta CAPI'] || '');
      if (/^Terkirim/.test(m)) x.kirim++;
      else if (/^Gagal/.test(m)) x.gagal++;
      else if (tot > 0 && !m && metaTglMs_(o['Dibayar']) > batas) x.belum++;
    });
  } catch (e) {}
  var kelas = Object.keys(per).map(function (i) { return per[i]; }).sort(function (a, b) { return b.order - a.order || b.lead - a.lead; });
  return {ok: true, pixel: c.pixel, token: !!c.token, test: c.test, aktif: c.aktif, kelas: kelas};
}

function metaTglMs_(v) { try { return v instanceof Date ? v.getTime() : (typeof lmsTime_ === 'function' ? Number(lmsTime_(v)) || 0 : Date.parse(String(v || '')) || 0); } catch (e) { return 0; } }

function metaSimpan_(r) {
  var p = PropertiesService.getScriptProperties();
  var px = String(r.pixel || '').replace(/\s/g, '');
  if (px && !/^\d{10,20}$/.test(px)) return {ok: false, error: 'Pixel ID berupa angka 10–20 digit.'};
  var tok = String(r.token || '').trim();
  if (tok && !/^[A-Za-z0-9_\-]{40,}$/.test(tok)) return {ok: false, error: 'Token tidak terlihat seperti access token Meta. Salin ulang dari Events Manager.'};
  var test = String(r.test || '').trim();
  if (test && !/^[A-Za-z0-9_\-]{3,40}$/.test(test)) return {ok: false, error: 'Kode tes hanya huruf dan angka, mis. TEST12345.'};
  if (px) p.setProperty('META_PIXEL_ID', px); else p.deleteProperty('META_PIXEL_ID');
  if (r.hapusToken) p.deleteProperty('META_CAPI_TOKEN'); else if (tok) p.setProperty('META_CAPI_TOKEN', tok);
  if (test) p.setProperty('META_TEST_CODE', test); else p.deleteProperty('META_TEST_CODE');
  p.setProperty('META_CAPI_AKTIF', r.aktif === false ? 'Tidak' : 'Ya');
  try { lmsLog_('admin', 'meta', '', 'pengaturan Meta diubah' + (tok ? ' (token baru)' : '') + (r.hapusToken ? ' (token dihapus)' : '')); } catch (e) {}
  return metaStatus_();
}

// Kirim ulang Purchase untuk order Lunas 7 hari terakhir yang gagal atau belum terkirim (maks 30 sekali jalan).
function metaUlang_() {
  var c = metaCfg_();
  if (!c.pixel || !c.token) return {ok: false, error: 'Isi Pixel ID dan token dulu.'};
  var batas = Date.now() - 7 * 864e5 + 6e5, n = 0, ok = 0;
  lmsRead_('LMS Order').rows.forEach(function (o) {
    if (n >= 30 || String(o['Status']) !== 'Lunas') return;
    var m = String(o['Meta CAPI'] || '');
    if (/^Terkirim/.test(m) || /^Lewat: total/.test(m) || !(Math.round(Number(o['Total']) || 0) > 0)) return;
    if (metaTglMs_(o['Dibayar']) < batas) return;
    n++; var res = metaKirimPurchase_(o); if (res) lmsUpdate_('LMS Order', o._r, {'Meta CAPI': res}); if (/^Terkirim/.test(res)) ok++;
  });
  return {ok: true, pesan: n ? ok + ' dari ' + n + ' Purchase terkirim ulang.' : 'Tidak ada yang perlu dikirim ulang.'};
}

function metaTesPurchase_() {
  var o = {'Order ID': 'TES-' + Date.now(), 'Total': 1000, 'Harga Satuan': 1000, 'Jumlah': 1, 'Kelas ID': 'tes', 'Judul Kelas': 'Tes Conversions API',
    'Paket': 'Reguler', 'Nama': 'Tes Pakarify', 'Email': 'tes@pakarify.com', 'HP': '6281200000000', 'Halaman': 'https://pakarify.com/kelas/', 'Meta': ''};
  return metaKirimPurchase_(o);
}
