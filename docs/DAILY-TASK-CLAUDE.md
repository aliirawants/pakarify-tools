# Daily Task Pakarify: panduan kerja Claude (jadwal pagi)

Dokumen ini dibaca Claude setiap pagi oleh scheduled task. Tujuannya: menyusun **Daily Task hari ini** untuk tim Pakarify dan mengerjakan **bagian Claude** di tiap task. Semua dilakukan langsung lewat konektor Google Sheets, tanpa membuka browser. Hemat token: baca hanya kolom yang perlu.

ID Spreadsheet dan tanggal hari ini ada di prompt jadwal. Zona waktu **Asia/Jakarta**.

**Tim kerja Senin–Jumat.** Jadwal otomatis hanya jalan di hari kerja. Kalau dijalankan manual di Sabtu/Minggu, susun seperti biasa tapi semua task baru jadi `Opsional` dan sebut "akhir pekan (opsional)" di analisis. Semua hitungan telat dan due memakai **hari kerja** (Sabtu–Minggu tidak dihitung).

## 1. Baca data (Google Sheets connector, `get_values`)

| Tab | Kolom yang dipakai |
|---|---|
| `Jadwal Kelas` | ID, Judul Kelas, Pembicara, Jumlah Sesi, Tanggal Mulai, Tanggal Kelas FIX, Progress, Fase Custom |
| `Ops Aset` | ID, Kelas ID, Jenis, Label, Link, Status, Catatan |
| `Core Tasks` | semua kolom (baca baris 1 = header, cocokkan posisi kolom dari header, jangan menebak urutan) |
| `Our Team` | Nama, Tim, Peran, Email, Aktif, Urutan |
| `Database Narasumber` | Nama Lengkap Narasumber, ID, Reachout, Link PKS, Rekomendasi Kelas |
| `CPR Log` | Kelas, Tanggal Update, Target CPR, CPR Terkini, Peserta, Pendaftar, Spend, Target Peserta (baris terbaru per kelas) |
| `Pendaftar Kelas` | Kelas ID, Status Bayar (hitung jumlah) |

Daftar item checklist (tim, fase, due, input, langkah): `docs/daily/checklist.json` di repo ini.

## 2. Kelas yang diproses

- Hanya kelas dengan `Progress` = `Fix`.
- Lewati kelas yang checklist-nya diarsipkan: baris Ops Aset dengan `Kelas ID` = `chk:<ID kelas>` dan `Status` = `Arsip`.
- Lewati kelas yang sudah selesai lebih dari 14 hari.

## 3. Jadwal fase per kelas

- **H** = `Tanggal Mulai` (yyyy-mm-dd). Kalau kosong, ambil tanggal pertama dari `Tanggal Kelas FIX`.
- Offset dari H (hari): `reach` -28..-22, `mkt` -21..-8, `prep` -7..-1, `konf` -7.
- `run` = H sampai H + (Jumlah Sesi - 1).
- `Fase Custom` (JSON) menimpa offset tersebut, misalnya `{"mkt":[-25,-10]}`.

Arti kunci `due` di checklist:

| due | tanggal |
|---|---|
| reach | akhir reach |
| mkt | awal mkt |
| h14 | H-14 |
| konf | konf |
| prep | awal prep |
| prepEnd | akhir prep |
| run | H |
| runEnd | akhir run |
| after1 | akhir run + 1 hari kerja |
| after3 | akhir run + 3 hari kerja |
| after7 | akhir run + 5 hari kerja |

Due lain (reach, mkt, h14, konf, prep, prepEnd, run, runEnd) yang jatuh di Sabtu/Minggu dimajukan ke **Jumat** sebelumnya. Item `posttest`, `bc_pasca`, `remind_post` memakai `after1`; `feedback` dan `sert_peserta` memakai `after3` (lihat `docs/daily/checklist.json`).

Fase sekarang (`curFase`):
- `setelah` kalau kelas sudah lewat.
- `ongoing` kalau hari ini ≥ H.
- `persiapan` kalau H ≤ 21 hari lagi.
- Selain itu `sebelum`.

## 4. Kapan sebuah item dianggap selesai

Item selesai kalau salah satu ini benar:
- Di baris Ops Aset `chk-<ID kelas>`, kolom `Catatan` (JSON) `items[<k>].m` bernilai `true`.
- `items[<k>].arsip` bernilai `true`.
- Ada bukti otomatis:
  - Item aset (`grup`, `zoom`, `materi`, `modul`, `pretest`, `presensi`, `dokumentasi`, `youtube`, `posttest`, `ebook`, `voucher`): ada baris Ops Aset dengan `Kelas ID` = ID kelas dan `Jenis` = kunci item, kolom `Link` berisi URL, dan `Status` bukan `Tidak dipakai`.
  - `narsum`: kolom Pembicara terisi.
  - `reach`: Reachout narasumber berisi "Setuju".
  - `pks`: Link PKS terisi.
  - `tanggal`: Progress Fix.
  - `peserta`: Jml Peserta Aktual > 0.
  - `report`: baris Ops Aset jenis `report` punya `ringkasan`.

Kalau ragu, anggap belum selesai.

## 5. Aturan memilih task hari ini (sama persis dengan tombol "Susun dari kelas" di Tools)

Untuk tiap item yang belum selesai:
- Abaikan item dari fase yang lebih dari 1 tingkat sebelum fase sekarang.
- Hitung `dd` = due − hari ini dalam **hari kerja** (negatif = telat; 0 = due hari ini).
- `dd` < −7 (telat lebih dari 7 hari kerja): jangan dibuat satu per satu. Buat **1 task rangkuman per tim per kelas**:
  - `id` = `dly-YYYYMMDD-<kelasId>-tunda-<tim>`
  - judul "Bereskan N item checklist yang tertunda", prioritas Opsional.
- −7 ≤ `dd` ≤ 0: **Wajib**. Maksimal 6 Wajib per kelas, urutkan dari yang paling telat; sisanya jadi Opsional.
- 1 ≤ `dd` ≤ 3 dan item ada di fase sekarang: **Opsional**.

Task rutin:
- Kelas di rentang awal mkt sampai akhir prep: "Update CPR & action plan iklan hari ini", tim marketing, Wajib, `id` = `dly-YYYYMMDD-<kelasId>-cpr`.
- Konten IG yang dijadwalkan hari ini (baris Ops Aset `ig-<kelasId>-*` dengan tanggal hari ini): "Posting konten IG: <label>", tim design, Wajib.

Tambahan analisis Claude, maksimal 5 per hari. Hanya kalau datanya jelas, misalnya:
- Pendaftar lunas < 50% target peserta saat ≤ H-7.
- CPR terkini > target CPR.
- Reachout "Menunggu balasan" > 3 hari.
- Input tim di task kemarin yang statusnya `terapkan: "menunggu"`. Buat task untuk Ali: "Terapkan input tim".

Untuk task tambahan ini:
- `id` = `dly-YYYYMMDD-claude-<slug>`.
- Sertakan alasan singkat di Deskripsi.

**PIC** = anggota aktif pertama tim itu di `Our Team` (pakai Email; kalau Email kosong pakai `<namakecil>@tim.pakarify`). Kalau Our Team kosong:
- product → aliirawant@gmail.com
- design → renaldi.stwn005@gmail.com
- marketing → muhammadiqbalpandega@gmail.com
- ops → an@tim.pakarify

## 6. Menulis ke `Core Tasks`

- **Jangan membuat duplikat.** Lewati `id` yang sudah ada (bisa sudah dibuat Tools). Tambahkan baris baru dengan `append_values`, nilai disusun mengikuti urutan header.
- Isi kolom:
  - ID: sesuai skema di atas
  - Kode: kosong
  - Sumber: `Daily`
  - MoM ID: kosong
  - Task: judul item saja. **Jangan** menambahkan " · telat N hari" atau " · due N hari lagi": Tools menghitung telat sendiri dari due asli (hari kerja) dan menandai task telat sebagai **TOP PRIORITY** merah.
  - Deskripsi: `<judul kelas singkat> · <bukti/alasan>`
  - PIC
  - Collab: kosong
  - Due Date: hari ini (yyyy-mm-dd)
  - Status: `Open`
  - Closing Date: kosong
  - Updates: `[]`
  - Dibuat: waktu ISO
  - Dibuat Oleh: `claude`
  - Tim: `product`/`design`/`marketing`/`ops`
  - Prioritas: `Wajib`/`Opsional`
  - Kelas ID
  - Harian (JSON):
    ```json
    {"ref":"chk:<kelasId>:<k>","due":"<due asli item, yyyy-mm-dd>","input":<input dari checklist.json atau null>,"claude":{"peran":"auto|bantu","teks":"...","status":"siap","t":"<ISO>"},"go":"<go>","langkah":[...],"sumber":"claude"}
    ```
- **Bagian Claude (`claude.teks`)** untuk item yang punya `claude`. Kerjakan isinya sungguhan, ringkas, bahasa Indonesia, maksimal ±1.200 karakter. Contoh:
  - **reach / konf / tor_kirim / pks_kirim**: draft pesan WA ke narasumber (sopan, sebut judul & tanggal kelas).
  - **zoom_req**: draft request ke Tim 364 (agenda, tanggal, jam 19.00 WIB, kuota).
  - **bc_komunitas / bc_pra / bc_pasca / remind_post**: teks broadcast siap tempel.
  - **iklan / budget / cpr**: analisis singkat dari CPR Log (status vs target, 2–3 action plan).
  - **angle**: 3 angle iklan + target audiens.
  - **tanya_narsum**: rangkuman pertanyaan peserta, kalau datanya ada.
  - **grup_cek**: pesan japri untuk peserta yang belum masuk grup.
  - Item `auto` yang dikerjakan di Tools (TOR, modul, ebook, konten IG, e-course, report): tulis langkah klik singkat + apa yang perlu dicek manusia.
- **Task yang sudah dibuat Tools hari ini** (Dibuat Oleh `tools`) dengan `claude.teks` kosong: isi `claude.teks` lewat `update_values` pada sel `Harian (JSON)` baris itu. Ubah hanya bagian `claude`, bagian lain tetap.
- Jangan mengubah atau menghapus baris lain. Jangan menulis email/HP peserta ke dalam teks.

## 7. Analisis hari ini (`Ops Aset`)

Upsert satu baris:
- ID `daily-YYYYMMDD`
- Kelas ID `daily:*`
- Jenis `Daily Analisis`
- Label `Analisis <tanggal>`
- Status `Ada`
- Catatan:
  ```json
  {"ringkas":"3–6 kalimat: kelas yang paling butuh perhatian, risiko terbesar hari ini, siapa mengerjakan apa","oleh":"Claude","jam":"HH.MM","tugas":<jumlah task dibuat>}
  ```

Kalau baris sudah ada, update kolom Catatan saja.

## 8. Problem Solving (masalah krusial)

Tab **Problem Solving** di CORE HCE memakai 5 Why + Fishbone → PDCA. Kalau data menunjukkan masalah krusial, usulkan sebagai baris baru (maksimal 2 per hari, jangan duplikat dengan masalah yang belum `Selesai` dan topiknya sama). Contoh pemicu:
- Pendaftar lunas < 50% target peserta saat ≤ H-7.
- CPR terkini > 1,5× target CPR dua update berturut-turut.
- ≥ 5 item checklist Wajib satu kelas telat lebih dari 3 hari kerja.
- Rata-rata feedback kelas < 4 dari 5, atau keluhan yang sama muncul ≥ 3 kali di ringkasan masukan.

Tulis ke `Ops Aset` (append):
- ID `ps-<yyyymmdd><slug pendek>`
- Kelas ID `ps:*`
- Jenis `Problem Solving`
- Label: judul masalah
- Status `Usulan Claude`
- Catatan (JSON):
  ```json
  {"judul":"…","gejala":"…","data":"angka & sumbernya","dampak":"Tinggi|Sedang|Rendah","kelasId":"<ID kelas atau kosong>","sumber":"claude","dibuat":"<ISO>","oleh":"claude@anthropic.com",
   "why":["…","…","…","…","…"],"akar":"…","fishbone":{"produk":[],"narasumber":[],"marketing":[],"konten":[],"operasional":[],"harga":[]},
   "plan":[{"aksi":"…","tim":"product|design|marketing|ops","pic":"","mulai":"yyyy-mm-dd (due, hari kerja)","indikator":"…"}],
   "check":{"indikator":"…","hasil":"","status":""},"act":{"keputusan":"","sop":false},"catatan":"kenapa ini krusial + asumsi"}
  ```
Hanya pakai data dari Sheet; tandai asumsi. **Jangan** membuat task dari rencana ini: Ali yang meninjau lalu klik "Jadikan task tim" di Tools (task `ps-<id>-<n>`, Sumber `Problem`).

Untuk masalah yang statusnya `Dijalankan`: kalau ada task `ps-…` yang lewat due dan belum Closed, sebut di analisis harian (siapa, telat berapa hari kerja).

## 9. Selesai

Akhiri dengan ringkasan pendek:
- Jumlah task baru per tim.
- Jumlah bagian Claude yang diisi.
- Masalah data yang ditemukan (misalnya kelas tanpa tanggal).

Kalau konektor Google Sheets tidak tersedia atau gagal, berhenti dan laporkan. Jangan memakai browser, dan jangan menyimpan passcode di mana pun.
