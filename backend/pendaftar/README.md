# Pendaftar otomatis (Marketing → Pendaftar)

Tab "Pendaftar Kelas" diisi sendiri oleh Apps Script (`PendaftarOtomatis.gs`), untuk semua kelas dan e-course yang dipublish dari Tools, tanpa pengaturan per kelas.

- Sumber: tab LMS Leads (setiap pendaftaran di halaman kelas, termasuk order Midtrans), LMS Order (harga, instansi, status Lunas), LMS Akses (pembeli Lynk).
- Status bayar: Lunas di Midtrans, Tandai lunas manual, atau cocok pembelian Lynk → "Sudah bayar". Lead dengan status Tes, atau paket/nama berisi tes/uji/sandbox, atau email pengirim admin → "Tes".
- Baris upload lama yang masih "Belum bayar" ditandai "Sudah bayar" bila email/WA sama dengan pembelian di kelas yang sama (atau judul mirip, dalam 45 hari).
- Tidak menghapus baris, tidak menimpa Catatan, tidak mengubah status Batal/Dobel/Tes yang diatur tim.

Kapan jalan: cron Worker (`lmsPayPending_`) paling sering tiap 10 menit, segera setelah order Lunas (`lmsLunas_`), dan saat menu Pendaftar dibuka di Tools bila LMS terhubung (`adm_daftar_sinkron`).

Sambungan di `lms.gs`: `lmsAdmin_` → `if (a.indexOf('adm_daftar_') === 0) return daftarAdmin_(a, r);`, `lmsPayPending_` → `try { daftarSinkronTiap_(10); } catch (e) {}`, `lmsLunas_` → `try { daftarSinkron_(); } catch (e) {}`.

Pixel ID dan token Meta cukup satu untuk semua kelas (Script Properties, menu Pelacakan Meta).

## Form lama di WordPress (Fluent Forms)

File: `PendaftarWordPress.gs` (tambahkan sebagai file baru di project Apps Script, di samping `PendaftarOtomatis.gs`).

- Entri Fluent Forms dibaca lewat REST API `/wp-json/fluentform/v1/submissions` dengan Application Password yang sudah ada untuk publish halaman kelas (`lmsWp_`, tab LMS Pengaturan). **Tidak ada yang diubah di WordPress**: form, halaman dan plugin tetap seperti sekarang.
- Satu panggilan per sinkron (paling sering tiap 5 menit) mengambil entri terbaru dari semua form; field form dicache 6 jam.
- Setiap entri jadi baris `auto-wp-<ID entri>` dengan batch `Otomatis · form WordPress`. Nama kelas dari judul form: `Form Pendaftaran Kelas Environment #2` → `Environment 2`, `Form Pembelian ECourse Environment #3` → `E-course Environment 3`.
- Entri yang sudah pernah di-upload (Entry ID sama) dilewati. Kontak sama di kelas yang sama → `Dobel`; isian tidak wajar → `Tes`. Status awal `Belum bayar`; pencocokan pembelian Lynk menandai `Sudah bayar` bila cocok.
- Jalan pertama hanya entri 60 hari terakhir (ubah lewat Script Property `DAFTAR_WP_HARI` sebelum jalan pertama). Matikan dengan `DAFTAR_WP_AKTIF = Tidak`.
- `daftarWpCoba()` di editor: lihat berapa entri per kelas yang akan masuk, tanpa menulis ke Sheet.

Deploy: tambah file `PendaftarWordPress.gs`, ganti isi `PendaftarOtomatis.gs`, jalankan `daftarWpCoba` sekali (cek angka di log), lalu Kelola deployment → Versi baru.
