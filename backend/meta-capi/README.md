# Pelacakan Meta di halaman kelas Tools

Status: **disiapkan, belum dideploy.** Cabang `claude/meta-tracking`. Belum ada yang diubah di GitHub Pages, Apps Script, Cloudflare Worker, Sheet, atau Meta.

## Yang berubah

| Event | Dikirim dari | Kapan | Isi |
|---|---|---|---|
| ViewContent | Browser (halaman kelas/e-course) | Halaman dibuka | nama kelas, Kelas ID, harga paket rekomendasi, IDR |
| InitiateCheckout | Browser | Tombol bayar ditekan | total di ringkasan, jumlah peserta |
| Lead | Browser | **Hanya setelah pendaftaran tersimpan**: order Midtrans berhasil dibuat (termasuk tempo dan gratis), atau server menjawab `ok` untuk halaman tanpa Midtrans | nama kelas, nilai, eventID `lead_<Order ID>` |
| Purchase | Browser **dan** server | Status order jadi Lunas | nilai rupiah, IDR, `order_id`, eventID/event_id = Order ID |

- Purchase browser dan Purchase server memakai ID yang sama (Order ID, mis. `PKF261226ABC123`), jadi Meta menghitungnya **sekali**.
- Purchase server tetap tercatat walaupun pembeli sudah menutup halaman, dan juga untuk **Tandai lunas manual** (transfer/QRIS di luar Midtrans) dan bayar tempo yang dilunasi, karena semuanya lewat satu fungsi `lmsLunas_`.
- Order gratis (kode diskon 100%) tidak dikirim sebagai Purchase; cukup Lead.
- Semua kelas dan e-course yang dipublish dari Tools memakai kode ini otomatis. **Halaman yang sudah tayang perlu ditekan "Update halaman" sekali** setelah deploy, karena kodenya tertanam saat publish.
- Di pratinjau Tools tidak ada event yang terkirim.

## Menu Pelacakan Meta (Marketing → Pendaftar)

Tab baru di halaman Pendaftar (`#daftar`), butuh koneksi LMS (passcode admin):
- **Sambungan Meta:** status Pixel ID, token (hanya "terisi/belum"), mode tes, dan tombol **Atur Pixel & token** serta **Kirim Purchase tes**.
- **Dari halaman kelas sampai Purchase:** per kelas, jumlah Lead, Order, Lunas, nilai lunas, dan berapa Purchase yang sudah terkirim ke Meta dari server (dari tab LMS Leads & LMS Order).
- **Kirim ulang yang gagal/belum:** untuk order Lunas 7 hari terakhir (batas Meta).

Pratinjau contoh: `pratinjau-ecourse-gee-kebakaran.html` (di folder proyek Claude, bukan di repo) memuat halaman E-course GEE Kebakaran dengan kode baru dan pembayaran tiruan, lalu menampilkan event yang akan terkirim.

## File di cabang ini

- `index.html` → fungsi `lpRuntime` (kode halaman kelas): ViewContent, Lead yang benar, InitiateCheckout berisi, Purchase dengan eventID, dan cookie `_fbp`/`_fbc` + browser ikut dikirim bersama order (`meta`).
- `backend/meta-capi/MetaCapi.gs` → file **baru** untuk project Apps Script.
- Tiga sambungan kecil di `lms.gs` dan satu di Worker (di bawah). `lms.gs` dan Worker tidak ada di repo ini, jadi perubahannya ditulis di sini untuk ditempel saat deploy.

## Perubahan di `lms.gs` (Apps Script)

1. **Kolom baru di tab LMS Order.** Di `LMS_TABS`, baris `'LMS Order'`, tambahkan dua kolom di **akhir** daftar, setelah `'Bonus Kelas ID'`:

   ```js
   ..., 'Kode Diskon', 'Jabatan PIC', 'Bonus Kelas ID', 'Meta', 'Meta CAPI'],
   ```
   Lalu jalankan `lmsSetup` sekali. Kolom lama tidak berubah; kolom baru ditambah di paling kanan.

2. **Simpan data Meta saat order dibuat.** Di `lmsPayBuat_`, objek `var o = {...}` (baris `'Order ID': id, 'Waktu': ...`), tambahkan satu properti di akhir objek:

   ```js
   'Kode Diskon': pr.kode || '', 'Jabatan PIC': jabatan, 'Bonus Kelas ID': hg.bonusId || '', 'Meta': metaDariOrder_(r)};
   ```

3. **Kirim Purchase saat lunas.** Di akhir `lmsLunas_` (setelah baris `try { lmsEmailOrder_(...) } catch ...`), tambahkan:

   ```js
   try { var mc = metaKirimPurchase_(o); if (mc) lmsUpdate_('LMS Order', o._r, {'Meta CAPI': mc}); } catch (e) { try { lmsLog_(o['Email'], 'meta', '', 'gagal: ' + e.message); } catch (_) {} }
   ```
   Kalau pengiriman ke Meta gagal, pelunasan, akses LMS dan email tetap jalan seperti biasa. Hasilnya tertulis di kolom **Meta CAPI** (`Terkirim …`, `Gagal …`, atau `Lewat …`).

4. **Menu Pelacakan Meta di Tools.** Di `lmsAdmin_`, setelah baris `if (a === 'adm_masuk') return {ok: true};`, tambahkan:

   ```js
   if (a.indexOf('adm_meta_') === 0) return metaAdmin_(a, r);
   ```

5. Tambahkan file baru **MetaCapi.gs** (isi dari folder ini).

## Perubahan di Cloudflare Worker `pakarify-pay`

Worker adalah "kasir" di antara halaman kelas, Midtrans dan Apps Script: ia membuat tagihan Midtrans, menerima kabar lunas dari Midtrans, lalu meneruskannya ke Apps Script. Untuk pelacakan, Worker hanya perlu meneruskan dua hal lagi ke Apps Script: data cookie Meta dari halaman (`meta`) dan IP pembeli. Keduanya membuat Meta lebih mudah mencocokkan Purchase dari server dengan orang yang melihat iklan.

Dibaca 26 Des 2026 (versi aktif 3a47eacb): di `async function order(req, env, ctx, h)`, objek `const data = {kelasId: …, paket: …, …, pembeli: {…}, peserta: …}` disusun ulang dari body, jadi `meta` belum ikut. Tambahkan dua properti di akhir objek `data` (sebelum `};`):

```js
    meta: b.meta && typeof b.meta === 'object' ? {fbp: cut(b.meta.fbp, 80), fbc: cut(b.meta.fbc, 600), ua: cut(b.meta.ua, 400), url: cut(b.meta.url, 300)} : null,
    ip: req.headers.get('CF-Connecting-IP') || ''
```

Hanya itu. Apps Script menyaring lagi isinya (`metaDariOrder_`). Tanpa perubahan Worker pun Purchase server tetap terkirim (dicocokkan dari email, WhatsApp dan nama yang di-hash), hanya pencocokannya sedikit kurang akurat.

## Yang perlu Ali lakukan sebelum deploy

1. **Pixel ID.** Events Manager → dataset yang dipakai iklan ("ai1") → salin **ID dataset** (angka).
2. **Access token.** Di dataset yang sama: Settings → Conversions API → **Generate access token**. Token hanya tampil sekali. Jangan ditempel di chat atau di Sheet.
3. **Tempel di Tools**: Marketing → Pendaftar → tab **Pelacakan Meta** → **Atur Pixel & token**. Isi ID dataset, token, dan (untuk tes) kode dari tab **Test events**, lalu Simpan. Semuanya masuk ke Script Properties Apps Script, bukan ke Sheet, dan token tidak pernah ditampilkan lagi. (Cara manual tetap bisa: editor Apps Script → ⚙ Project Settings → Script properties: `META_PIXEL_ID`, `META_CAPI_TOKEN`, `META_TEST_CODE`.)
4. **Event Setup Tool di Meta (manual, di luar kode ini):**
   - Event **Purchase** yang sekarang dipicu klik tombol "Submit Form": **ubah jadi Lead**, atau hapus. Kalau dibiarkan, Purchase akan tercatat dua kali (klik + pembayaran asli) dan tanpa nilai rupiah.
   - Kalau diubah jadi Lead, batasi URL-nya ke halaman kelas dan e-course lama saja (bukan Consultant/Corporate), dan **jangan** pasang di halaman yang dibuat Tools, karena halaman Tools sudah mengirim Lead sendiri.
   - Event **View content** dari klik tombol "remote jobs": hapus. ViewContent sekarang dikirim otomatis saat halaman kelas dibuka.
   - Kampanye yang dioptimasi ke Purchase akan mengulang fase belajar setelah event berubah. Sebaiknya diganti saat kampanye sedang sepi.

## Cara mengetes (setelah deploy)

1. Isi kode Test events, lalu di tab **Pelacakan Meta** tekan **Kirim Purchase tes** (mengirim Purchase contoh Rp1.000 dengan data rekaan). Dari editor Apps Script bisa juga lewat **metaCek** dan **metaTesPurchase**.
2. Events Manager → dataset → **Test events**: harus muncul Purchase dari "Server" dengan nilai IDR 1.000.
3. Tes browser: di tab Test events, masukkan URL halaman kelas dan buka. Harus muncul **ViewContent**. Isi form dan buat order → **InitiateCheckout** lalu **Lead**.
4. Tes lunas asli (nominal kecil, atau order tempo yang ditandai lunas manual): harus muncul **Purchase** dari Browser dan Server dengan status *Deduplicated*/digabung, dan kolom **Meta CAPI** di LMS Order berisi `Terkirim … [TEST …]`.
5. Setelah beres, **hapus `META_TEST_CODE`** supaya event masuk ke data asli.

Matikan sementara tanpa mengubah kode: isi Script Property `META_CAPI_AKTIF` = `Tidak`.
