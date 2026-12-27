/**
 * Meta Ads (Marketing API) untuk Pakarify Tools: buat DRAFT iklan (campaign + ad set + iklan, semua PAUSED)
 * dari data kelas. Iklan tidak pernah dijalankan dari sini; tim cek lalu publish sendiri di Ads Manager.
 *
 * Tempat: file "MetaAds.gs" di project Apps Script "Hcelerate x Pakarify Tools" (di samping Kode.gs, lms.gs, MetaCapi.gs).
 * Kode.gs meneruskan semua action berawalan "metaAds" ke metaAds_(req) (lihat baris di doPost).
 *
 * Satu System User token untuk semuanya, disimpan di Script Properties (META_ADS_TOKEN) lewat Tools → Marketing → Meta Ads.
 * Token tidak pernah dikirim balik ke browser.
 *
 * Script Properties:
 *   META_ADS_TOKEN     System User token (ads_management, ads_read, business_management, pages_read_engagement, pages_show_list)
 *   META_AD_ACCOUNT    akun iklan, bawaan act_1179019060923052 (pakarify_01)
 *   META_PIXEL_ID      dataset/pixel (dipakai juga oleh MetaCapi.gs), bawaan 26403243452606714 ("ai1")
 *   META_PAGE_ID       (opsional) Facebook Page; kosong = halaman pertama yang bisa dipromosikan akun iklan
 *   META_IG_ID         (opsional) akun Instagram; kosong = Instagram yang terhubung ke Page
 *   META_API_VERSION   (opsional) bawaan META_API_DEFAULT di MetaCapi.gs
 */
var META_ADS_ACCOUNT_DEFAULT = 'act_1179019060923052';
var META_ADS_PIXEL_DEFAULT = '26403243452606714';

function metaAdsCfg_() {
  var p = PropertiesService.getScriptProperties();
  var acc = String(p.getProperty('META_AD_ACCOUNT') || META_ADS_ACCOUNT_DEFAULT).trim();
  if (!/^act_/.test(acc)) acc = 'act_' + acc.replace(/\D/g, '');
  return {
    token: String(p.getProperty('META_ADS_TOKEN') || '').trim(),
    acc: acc,
    pixel: String(p.getProperty('META_PIXEL_ID') || META_ADS_PIXEL_DEFAULT).replace(/\D/g, ''),
    page: String(p.getProperty('META_PAGE_ID') || '').replace(/\D/g, ''),
    ig: String(p.getProperty('META_IG_ID') || '').replace(/\D/g, ''),
    ver: String(p.getProperty('META_API_VERSION') || (typeof META_API_DEFAULT !== 'undefined' ? META_API_DEFAULT : 'v24.0')).trim()
  };
}

// Panggil Graph API. params: objek; nilai objek/array otomatis di-JSON-kan. Error Meta diterjemahkan jadi pesan yang bisa dibaca.
function metaGraph_(cfg, method, path, params, token) {
  var url = 'https://graph.facebook.com/' + cfg.ver + '/' + path.replace(/^\//, '');
  var p = {}; Object.keys(params || {}).forEach(function (k) { var v = params[k]; if (v === undefined || v === null || v === '') return; p[k] = typeof v === 'object' ? JSON.stringify(v) : String(v); });
  p.access_token = token || cfg.token;
  var opt = {method: method, muteHttpExceptions: true};
  if (method === 'get') url += (url.indexOf('?') < 0 ? '?' : '&') + Object.keys(p).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(p[k]); }).join('&');
  else opt.payload = p;
  var res = UrlFetchApp.fetch(url, opt), body = {};
  try { body = JSON.parse(res.getContentText() || '{}'); } catch (e) { body = {}; }
  if (res.getResponseCode() >= 300 || body.error) {
    var e = body.error || {};
    var msg = e.error_user_msg || e.error_user_title || e.message || ('HTTP ' + res.getResponseCode());
    var err = new Error('Meta: ' + msg + (e.code ? ' (kode ' + e.code + (e.error_subcode ? '/' + e.error_subcode : '') + ')' : ''));
    err.meta = e; throw err;
  }
  return body;
}

function metaAds_(req) {
  var a = req.action;
  if (a === 'metaAdsStatus') return metaAdsStatus_();
  if (a === 'metaAdsToken') return metaAdsToken_(req);
  if (a === 'metaAdsMinat') return metaAdsMinat_(req);
  if (a === 'metaAdsBuat') return metaAdsBuat_(req);
  if (a === 'metaAdsRiwayat') return {riwayat: metaAdsRiwayat_(req.kelasId)};
  if (a === 'metaAdsHapus') return metaAdsHapus_(req);
  throw new Error('Aksi Meta Ads tidak dikenal: ' + a);
}

// Info koneksi untuk Tools (tanpa token): akun iklan, pixel, Page & Instagram yang dipakai.
function metaAdsStatus_(tokenBaru) {
  var cfg = metaAdsCfg_(), token = tokenBaru || cfg.token;
  if (!token) return {terhubung: false, akun: cfg.acc, pixel: cfg.pixel};
  var me = metaGraph_(cfg, 'get', 'me', {fields: 'id,name'}, token);
  var acc = metaGraph_(cfg, 'get', cfg.acc, {fields: 'name,account_status,currency,timezone_name'}, token);
  var pages = [];
  try { pages = (metaGraph_(cfg, 'get', cfg.acc + '/promote_pages', {fields: 'id,name', limit: 25}, token).data || []); } catch (e) {}
  var page = cfg.page ? (pages.filter(function (x) { return x.id === cfg.page; })[0] || {id: cfg.page, name: ''}) : pages[0] || null;
  var ig = null;
  if (cfg.ig) ig = {id: cfg.ig};
  else if (page) { try { var pg = metaGraph_(cfg, 'get', page.id, {fields: 'instagram_business_account{id,username}'}, token); if (pg.instagram_business_account) ig = pg.instagram_business_account; } catch (e) {} }
  if (!ig) { try { var igs = metaGraph_(cfg, 'get', cfg.acc + '/instagram_accounts', {fields: 'id,username'}, token).data || []; ig = igs[0] || null; } catch (e) {} }
  var pix = null; try { pix = metaGraph_(cfg, 'get', cfg.pixel, {fields: 'id,name'}, token); } catch (e) {}
  return {terhubung: true, user: me.name, akun: cfg.acc, akunNama: acc.name, status: acc.account_status, mataUang: acc.currency,
    pixel: cfg.pixel, pixelNama: pix && pix.name, page: page, pages: pages, ig: ig};
}

// Simpan token baru setelah dicek bisa membaca akun iklan. token kosong + hapus:true = putuskan.
function metaAdsToken_(req) {
  var p = PropertiesService.getScriptProperties();
  if (req.hapus) { p.deleteProperty('META_ADS_TOKEN'); return {terhubung: false}; }
  if (req.pageId != null) { if (req.pageId) p.setProperty('META_PAGE_ID', String(req.pageId).replace(/\D/g, '')); else p.deleteProperty('META_PAGE_ID'); }
  var t = String(req.token || '').trim();
  if (!t) return metaAdsStatus_();
  if (!/^[A-Za-z0-9_\-]{40,}$/.test(t)) throw new Error('Format token tidak dikenali. Salin ulang seluruh token dari Business Settings.');
  var st = metaAdsStatus_(t);   // lempar error kalau token tidak bisa membaca akun iklan
  p.setProperty('META_ADS_TOKEN', t);
  return st;
}

// Cari ID minat (interest) Meta untuk kata kunci dari Target Ads riset topik.
function metaAdsMinat_(req) {
  var cfg = metaAdsCfg_(); if (!cfg.token) throw new Error('Token Meta belum dipasang.');
  var out = [];
  (req.q || []).slice(0, 12).forEach(function (q) {
    q = String(q || '').trim(); if (!q) return;
    try { (metaGraph_(cfg, 'get', 'search', {type: 'adinterest', q: q, limit: 4, locale: 'id_ID'}).data || []).forEach(function (x) {
      if (!out.some(function (o) { return o.id === x.id; })) out.push({id: x.id, name: x.name, size: x.audience_size_upper_bound || x.audience_size || null, dari: q});
    }); } catch (e) {}
  });
  return {minat: out};
}

// Unggah gambar ke library akun iklan. Sumber: base64 dari browser atau URL publik.
function metaAdsGambar_(cfg, g, i) {
  var b64 = g.b64;
  if (!b64 && g.url) {
    var r = UrlFetchApp.fetch(g.url, {muteHttpExceptions: true, followRedirects: true, headers: {'User-Agent': 'Mozilla/5.0 (Pakarify Tools)'}});
    if (r.getResponseCode() >= 300) throw new Error('Gambar ' + (i + 1) + ' tidak bisa diambil (' + r.getResponseCode() + ').');
    var mime = String(r.getBlob().getContentType() || '');
    if (!/^image\//.test(mime)) throw new Error('Gambar ' + (i + 1) + ' bukan file gambar.');
    b64 = Utilities.base64Encode(r.getBlob().getBytes());
  }
  if (!b64) throw new Error('Gambar ' + (i + 1) + ' kosong.');
  var j = metaGraph_(cfg, 'post', cfg.acc + '/adimages', {bytes: b64, name: (g.nama || ('pakarify-' + (i + 1))).slice(0, 80)});
  var imgs = j.images || {}, k = Object.keys(imgs)[0];
  if (!k) throw new Error('Meta tidak mengembalikan hash gambar ' + (i + 1) + '.');
  return imgs[k].hash;
}

function metaAdsWaktu_(s, jam) {   // 'YYYY-MM-DD' + 'HH:MM' WIB → ISO dengan offset +0700
  if (!s) return '';
  return String(s).slice(0, 10) + 'T' + (jam || '00:00') + ':00+0700';
}

/**
 * req: {kelasId, nama, url, teks, judul, deskripsi, cta, budget, mulai, selesai, umurMin, umurMax, minat:[{id,name}],
 *       gambar:[{b64|url, nama}], pageId?}
 * Membuat campaign Sales (CBO, daily budget), 1 ad set (pixel Purchase, Indonesia, Advantage+ audience & placement),
 * dan 1 iklan per gambar. SEMUA status PAUSED.
 */
function metaAdsBuat_(req) {
  var cfg = metaAdsCfg_(); if (!cfg.token) throw new Error('Token Meta belum dipasang. Buka Tools → Marketing → Meta Ads.');
  var nama = String(req.nama || '').trim(); if (!nama) throw new Error('Nama campaign kosong.');
  var url = String(req.url || '').trim(); if (!/^https:\/\//.test(url)) throw new Error('Link halaman kelas belum ada. Publish halaman kelasnya dulu.');
  var budget = Math.round(+req.budget || 0); if (budget < 20000) throw new Error('Budget harian minimal Rp20.000.');
  var gambar = (req.gambar || []).slice(0, 8); if (!gambar.length) throw new Error('Pilih minimal satu gambar iklan.');
  var st = metaAdsStatus_(); var pageId = String(req.pageId || (st.page && st.page.id) || '');
  if (!pageId) throw new Error('Akun iklan belum punya Facebook Page yang bisa dipromosikan. Hubungkan Page di Business Settings.');
  var igId = st.ig && st.ig.id;
  var utm = (url.indexOf('?') < 0 ? '?' : '&') + 'utm_source=meta&utm_medium=paid&utm_campaign=' + encodeURIComponent(nama.replace(/\s+/g, '-').toLowerCase());
  var dibuat = {kelasId: req.kelasId || '', nama: nama, waktu: new Date().toISOString(), iklan: []};

  // 1. Hash gambar dulu: kalau ada gambar gagal, belum ada campaign yang terlanjur dibuat.
  var hashes = gambar.map(function (g, i) { return metaAdsGambar_(cfg, g, i); });

  // 2. Campaign (Advantage+ campaign budget, harian)
  var camp = metaGraph_(cfg, 'post', cfg.acc + '/campaigns', {
    name: nama, objective: 'OUTCOME_SALES', status: 'PAUSED', special_ad_categories: [],
    buying_type: 'AUCTION', daily_budget: budget, bid_strategy: 'LOWEST_COST_WITHOUT_CAP'
  });
  dibuat.campaignId = camp.id;

  try {
    // 3. Ad set
    var tgt = {geo_locations: {countries: ['ID']}, age_min: Math.max(18, Math.min(25, +req.umurMin || 18)), age_max: 65,
      targeting_automation: {advantage_audience: 1}};
    var minat = (req.minat || []).filter(function (m) { return m && m.id; }).slice(0, 25);
    if (minat.length) tgt.flexible_spec = [{interests: minat.map(function (m) { return {id: String(m.id), name: String(m.name || '')}; })}];
    if (+req.umurMax && +req.umurMax < 65) tgt.age_range = [Math.max(18, +req.umurMin || 18), +req.umurMax];   // saran umur (Advantage+ audience)
    var adsetP = {name: nama, campaign_id: camp.id, status: 'PAUSED', billing_event: 'IMPRESSIONS', optimization_goal: 'OFFSITE_CONVERSIONS',
      promoted_object: {pixel_id: cfg.pixel, custom_event_type: 'PURCHASE'}, targeting: tgt,
      start_time: metaAdsWaktu_(req.mulai, '06:00'), end_time: metaAdsWaktu_(req.selesai, '18:00')};
    var adset, coba = 0;
    while (!adset) {
      try { adset = metaGraph_(cfg, 'post', cfg.acc + '/adsets', adsetP); }
      catch (e) {
        if (++coba > 4) throw e;
        var txt = JSON.stringify((e.meta && (e.meta.error_user_msg || e.meta.message)) || e.message || '');
        var usang = (txt.match(/deprecated_interest_id\\?":\\?"?(\d+)/g) || []).map(function (x) { return x.replace(/\D/g, ''); });
        if (usang.length && tgt.flexible_spec) {   // minat sudah dihentikan Meta: buang lalu ulangi
          var sisa = tgt.flexible_spec[0].interests.filter(function (m) { return usang.indexOf(String(m.id)) < 0; });
          if (sisa.length) tgt.flexible_spec[0].interests = sisa; else delete tgt.flexible_spec;
          dibuat.catatan = (dibuat.catatan ? dibuat.catatan + ' ' : '') + 'Minat yang sudah dihentikan Meta dibuang (' + usang.length + ').';
          continue;
        }
        if (tgt.age_range) { delete tgt.age_range; continue; }   // sebagian akun menolak saran umur
        throw e;
      }
    }
    dibuat.adsetId = adset.id;

    // 4. Creative + iklan per gambar
    hashes.forEach(function (h, i) {
      var spec = {page_id: pageId, link_data: {link: url + utm, message: String(req.teks || ''), name: String(req.judul || '').slice(0, 255),
        description: String(req.deskripsi || '').slice(0, 255), image_hash: h, call_to_action: {type: req.cta || 'LEARN_MORE', value: {link: url + utm}}}};
      if (igId) spec.instagram_user_id = igId;
      var cr;
      try { cr = metaGraph_(cfg, 'post', cfg.acc + '/adcreatives', {name: nama + ' · ' + (i + 1), object_story_spec: spec}); }
      catch (e) {   // Instagram belum di-assign ke system user: pakai identitas Page untuk penempatan Instagram
        if (!spec.instagram_user_id) throw e; delete spec.instagram_user_id; igId = null; dibuat.catatan = 'Instagram belum bisa dipakai token ini; iklan IG memakai identitas Page.';
        cr = metaGraph_(cfg, 'post', cfg.acc + '/adcreatives', {name: nama + ' · ' + (i + 1), object_story_spec: spec});
      }
      var ad = metaGraph_(cfg, 'post', cfg.acc + '/ads', {name: nama + (i ? ' – ' + (i + 1) : ''), adset_id: adset.id, creative: {creative_id: cr.id}, status: 'PAUSED',
        tracking_specs: [{'action.type': ['offsite_conversion'], 'fb_pixel': [cfg.pixel]}]});
      dibuat.iklan.push(ad.id);
    });
  } catch (e) {
    // gagal di tengah: campaign PAUSED yang setengah jadi dihapus supaya tidak menumpuk
    try { metaGraph_(cfg, 'post', camp.id, {status: 'DELETED'}); } catch (x) {}
    throw e;
  }
  dibuat.link = 'https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=' + cfg.acc.replace('act_', '') + '&selected_campaign_ids=' + camp.id;
  metaAdsCatat_(dibuat);
  return dibuat;
}

// Hapus draft yang DIBUAT TOOLS (ada di META_ADS_LOG) dan masih belum pernah tayang. Campaign lain tidak bisa dihapus dari sini.
function metaAdsHapus_(req) {
  var cfg = metaAdsCfg_(); if (!cfg.token) throw new Error('Token Meta belum dipasang.');
  var id = String(req.campaignId || '').replace(/\D/g, '');
  var p = PropertiesService.getScriptProperties(), L = [];
  try { L = JSON.parse(p.getProperty('META_ADS_LOG') || '[]'); } catch (e) {}
  if (!id || !L.some(function (x) { return x.campaignId === id; })) throw new Error('Campaign ini bukan draft yang dibuat Tools.');
  var c = metaGraph_(cfg, 'get', id, {fields: 'effective_status,spend_cap'});
  try { var ins = metaGraph_(cfg, 'get', id + '/insights', {fields: 'spend', date_preset: 'maximum'}).data || []; if (ins.length && +ins[0].spend > 0) throw new Error('Campaign ini sudah pernah tayang (ada biaya). Hapus manual di Ads Manager.'); } catch (e) { if (/sudah pernah tayang/.test(e.message)) throw e; }
  metaGraph_(cfg, 'post', id, {status: 'DELETED'});
  p.setProperty('META_ADS_LOG', JSON.stringify(L.filter(function (x) { return x.campaignId !== id; })));
  return {dihapus: id, statusSebelum: c.effective_status};
}

// Riwayat draft per kelas di Script Properties (META_ADS_LOG), maks 40 entri terbaru (batas 9 KB per property).
function metaAdsCatat_(x) {
  var p = PropertiesService.getScriptProperties(), L = [];
  try { L = JSON.parse(p.getProperty('META_ADS_LOG') || '[]'); } catch (e) {}
  L.unshift(x); p.setProperty('META_ADS_LOG', JSON.stringify(L.slice(0, 40)));
}
function metaAdsRiwayat_(kelasId) {
  var L = []; try { L = JSON.parse(PropertiesService.getScriptProperties().getProperty('META_ADS_LOG') || '[]'); } catch (e) {}
  return kelasId ? L.filter(function (x) { return x.kelasId === kelasId; }) : L.slice(0, 30);
}
