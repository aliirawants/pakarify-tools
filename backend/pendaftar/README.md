# Pendaftar otomatis (Marketing → Pendaftar)

Tab "Pendaftar Kelas" diisi sendiri oleh Apps Script (`PendaftarOtomatis.gs`), untuk semua kelas dan e-course yang dipublish dari Tools, tanpa pengaturan per kelas.

- Sumber: tab LMS Leads (setiap pendaftaran di halaman kelas, termasuk order Midtrans), LMS Order (harga, instansi, status Lunas), LMS Akses (pembeli Lynk).
- Status bayar: Lunas di Midtrans, Tandai lunas manual, atau cocok pembelian Lynk → "Sudah bayar". Lead dengan status Tes, atau paket/nama berisi tes/uji/sandbox, atau email pengirim admin → "Tes".
- Baris upload lama yang masih "Belum bayar" ditandai "Sudah bayar" bila email/WA sama dengan pembelian di kelas yang sama (atau judul mirip, dalam 45 hari).
- Tidak menghapus baris, tidak menimpa Catatan, tidak mengubah status Batal/Dobel/Tes yang diatur tim.

Kapan jalan: cron Worker (`lmsPayPending_`) paling sering tiap 10 menit, segera setelah order Lunas (`lmsLunas_`), dan saat menu Pendaftar dibuka di Tools bila LMS terhubung (`adm_daftar_sinkron`).

Sambungan di `lms.gs`: `lmsAdmin_` → `if (a.indexOf('adm_daftar_') === 0) return daftarAdmin_(a, r);`, `lmsPayPending_` → `try { daftarSinkronTiap_(10); } catch (e) {}`, `lmsLunas_` → `try { daftarSinkron_(); } catch (e) {}`.

Pixel ID dan token Meta cukup satu untuk semua kelas (Script Properties, menu Pelacakan Meta).
