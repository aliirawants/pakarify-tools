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

4. Tambahkan file baru **MetaCapi.gs** (isi dari folder ini).

## Perubahan di Cloudflare Worker `pakarify-pay`

Tujuannya supaya `meta` dari halaman dan IP pembeli sampai ke Apps Script. Di handler `POST /order`, saat Worker menyusun data yang dikirim ke Apps Script (`pay_buat`), pastikan ada:

```js
meta: body.meta || null,
ip: request.headers.get('CF-Connecting-IP') || '',
```

Kalau Worker sudah meneruskan seluruh body apa adanya, cukup tambahkan `ip`. Tanpa perubahan Worker pun Purchase server tetap terkirim (dicocokkan dari email, WhatsApp dan nama yang di-hash), hanya kualitas pencocokannya sedikit lebih rendah.

## Yang perlu Ali lakukan sebelum deploy

1. **Pixel ID.** Events Manager → dataset yang dipakai iklan ("ai1") → salin **ID dataset** (angka).
2. **Access token.** Di dataset yang sama: Settings → Conversions API → **Generate access token**. Token hanya tampil sekali. Jangan ditempel di chat atau di Sheet.
3. **Simpan di Script Properties**, bukan di Sheet: editor Apps Script → ⚙ Project Settings → Script properties → Add:
   - `META_PIXEL_ID` = ID dataset
   - `META_CAPI_TOKEN` = token tadi
   - `META_TEST_CODE` = kode dari tab **Test events** (sementara, untuk tes)
4. **Event Setup Tool di Meta (manual, di luar kode ini):**
   - Event **Purchase** yang sekarang dipicu klik tombol "Submit Form": **ubah jadi Lead**, atau hapus. Kalau dibiarkan, Purchase akan tercatat dua kali (klik + pembayaran asli) dan tanpa nilai rupiah.
   - Kalau diubah jadi Lead, batasi URL-nya ke halaman kelas dan e-course lama saja (bukan Consultant/Corporate), dan **jangan** pasang di halaman yang dibuat Tools, karena halaman Tools sudah mengirim Lead sendiri.
   - Event **View content** dari klik tombol "remote jobs": hapus. ViewContent sekarang dikirim otomatis saat halaman kelas dibuka.
   - Kampanye yang dioptimasi ke Purchase akan mengulang fase belajar setelah event berubah. Sebaiknya diganti saat kampanye sedang sepi.

## Cara mengetes (setelah deploy)

1. Isi `META_TEST_CODE`, lalu di editor Apps Script jalankan **metaCek** (memastikan pengaturan terbaca, token tidak ditampilkan) dan **metaTesPurchase** (mengirim Purchase contoh Rp1.000 dengan data rekaan).
2. Events Manager → dataset → **Test events**: harus muncul Purchase dari "Server" dengan nilai IDR 1.000.
3. Tes browser: di tab Test events, masukkan URL halaman kelas dan buka. Harus muncul **ViewContent**. Isi form dan buat order → **InitiateCheckout** lalu **Lead**.
4. Tes lunas asli (nominal kecil, atau order tempo yang ditandai lunas manual): harus muncul **Purchase** dari Browser dan Server dengan status *Deduplicated*/digabung, dan kolom **Meta CAPI** di LMS Order berisi `Terkirim … [TEST …]`.
5. Setelah beres, **hapus `META_TEST_CODE`** supaya event masuk ke data asli.

Matikan sementara tanpa mengubah kode: isi Script Property `META_CAPI_AKTIF` = `Tidak`.
