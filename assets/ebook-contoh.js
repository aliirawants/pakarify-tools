/* Contoh isi Ebook Kelas Pakarify. Dipakai tombol "Pakai contoh" di halaman Ebook Kelas.
   Isi ini draf awal: angka, ambang, dan langkah perlu dicek bersama narasumber sebelum dibagikan.
   Gambar ada di assets/ebook/gee-bencana/ (sumber dan lisensinya di SUMBER.md di folder itu dan di Daftar Pustaka). */
window.EBOOK_CONTOH = window.EBOOK_CONTOH || {};
(function () {
  const I = f => 'assets/ebook/gee-bencana/' + f;
  const GEC = 'Sumber: Google Earth Engine Community, Apache 2.0';
  const SH = (who) => `Sumber: ${who} / Sentinel Hub Custom Scripts, CC BY-SA 4.0, berisi data Copernicus Sentinel yang dimodifikasi`;
  window.EBOOK_CONTOH['gee-bencana'] = {
    nama: 'GEE Bencana: Case Study Kebakaran',
    kelasId: 'Lcb580eca9',
    cocok: /gee.*(bencana|kebakaran)|kebakaran.*gee/i,
    d: {
      judul: 'GOOGLE EARTH ENGINE UNTUK BENCANA',
      subjudul: 'Panduan teknis langkah demi langkah: dari daftar akun, Code Editor, hotspot VIIRS, hingga dNBR dan export ke QGIS',
      kicker: 'EBOOK PAKARIFY',
      tahun: '2026',
      narsum: 'Kurniawan Aji Wicaksono',
      cover: I('cover-gee.jpg'),
      quote: {
        teks: 'Kita harus melihat jauh ke depan dan menyadari bahwa **menyia-nyiakan dan merusak sumber daya alam**, menguras tanah alih-alih memakainya agar makin bermanfaat, kelak di masa anak-anak kita akan meruntuhkan kemakmuran yang semestinya kita **wariskan kepada mereka** dalam keadaan bertambah dan berkembang.',
        nama: 'Theodore Roosevelt',
        peran: 'Presiden ke-26 Amerika Serikat, Pesan Tahunan kepada Kongres, 1907',
        img: I('foto-roosevelt.jpg')
      },
      pendahuluan: {
        label: 'Pendahuluan',
        par: [
          'Kebakaran hutan dan lahan hampir selalu berulang di musim kemarau, terutama di lahan gambut Sumatra dan Kalimantan. Satelit membantu kita melihat kejadian itu dari atas: **di mana titik panas muncul**, **seberapa luas area yang berubah**, dan **seberapa parah kerusakannya**.',
          'Ebook ini adalah pendamping teknis kelas. Isinya menjawab hal yang sering membuat peserta tertahan sebelum analisis dimulai: **cara mendaftar dan masuk ke Google Earth Engine**, **membaca tata letak Code Editor**, menggambar AOI, membaca pesan error, sampai **mengirim hasil ke Google Drive dan membukanya di QGIS**.',
          'Setiap langkah disertai gambar dan potongan kode yang bisa langsung kamu salin. Beberapa gambar contoh memakai kejadian di luar Indonesia karena sumber berlisensi bebasnya tersedia di sana. Langkahnya sama untuk lokasi di Indonesia, cukup ganti AOI dan tanggalnya.'
        ],
        penutup: 'Selamat belajar dan semoga bermanfaat!'
      },
      toc: true,
      bab: [
        {
          judul: 'Mengenal GEE dan Data Kebakaran',
          ringkas: 'Apa itu GEE, data apa yang dipakai, dan bedanya titik panas dengan area terbakar.',
          blok: [
            {t: 'label', x: 'Apa itu Google Earth Engine?'},
            {t: 'p', x: '**Google Earth Engine (GEE)** adalah platform analisis geospasial berbasis cloud milik Google. Katalognya berisi arsip citra satelit puluhan tahun, dan semua proses berjalan di server Google. Kamu cukup membuka browser, menulis kode JavaScript di **Code Editor**, lalu hasilnya tampil di peta tanpa perlu mengunduh data berukuran besar.'},
            {t: 'img', src: I('kebakaran-asap.jpg'), cap: 'Gambar 1.1 Kebakaran Battleship Mountain, Kanada, 10 September 2022, dilihat Sentinel-2. ' + SH('Pierre Markuse'), ar: 1.923},
            {t: 'label', x: 'Data yang kita pakai'},
            {t: 'tbl', rows: [
              ['Data', 'Yang terlihat', 'Resolusi', 'Dipakai untuk'],
              ['VIIRS (NASA/LANCE/SNPP_VIIRS/C2)', 'Anomali termal (titik panas)', '375 m, harian', 'Kapan dan di mana api aktif'],
              ['FIRMS (MODIS)', 'Anomali termal', '1 km, harian, sejak 2000', 'Arsip panjang titik panas'],
              ['Sentinel-2 SR Harmonized', 'Pantulan permukaan', '10 sampai 20 m, kira-kira 5 hari', 'Bekas terbakar, NBR dan dNBR']
            ]},
            {t: 'call', k: 'Perhatian', x: '**Titik panas bukan batas area terbakar.** Satu titik VIIRS mewakili piksel sekitar 375 m, dan satu titik FIRMS sekitar 1 km. Satu titik juga belum tentu satu kebakaran. Batas area terbakar dibaca dari citra Sentinel-2 dengan NBR dan dNBR.'},
            {t: 'label', x: 'Alur kerja di ebook ini'},
            {t: 'ol', items: ['Daftar dan masuk ke GEE.', 'Kenali tata letak Code Editor.', 'Jalankan script pertama dan simpan.', 'Tentukan AOI dan periode.', 'Tampilkan titik panas VIIRS dan FIRMS.', 'Siapkan citra Sentinel-2 pra dan pasca kebakaran.', 'Hitung NBR, dNBR, dan luas indikatif.', 'Export ke Google Drive lalu buka di QGIS.']},
            {t: 'img', src: I('api-siberia.jpg'), cap: 'Gambar 1.2 Titik api aktif (oranye) dan asap kebakaran hutan di Siberia, Rusia, 28 Juni 2020, dilihat Sentinel-2. ' + SH('Pierre Markuse'), ar: 1.98}
          ]
        },
        {
          judul: 'Daftar dan Masuk ke Google Earth Engine',
          ringkas: 'Siapkan akun Google dan proyek Cloud, lalu daftarkan untuk penggunaan nonkomersial.',
          blok: [
            {t: 'label', x: 'Yang perlu disiapkan'},
            {t: 'ul', items: ['**Akun Google**: Gmail pribadi atau akun kampus atau kantor.', '**Browser Chrome** versi terbaru.', '**Proyek Google Cloud**. Kalau belum punya, proyek bisa dibuat saat pendaftaran.', 'Koneksi internet yang stabil, karena semua proses berjalan di server.']},
            {t: 'p', x: 'Sejak beralih ke proyek Cloud, akses GEE selalu terhubung ke sebuah **proyek Google Cloud**. Untuk belajar dan riset, kamu bisa memakai kategori **noncommercial** yang menurut dokumentasi resmi tidak memerlukan pengaturan billing.'},
            {t: 'label', x: 'Langkah pendaftaran'},
            {t: 'ol', items: [
              'Buka **code.earthengine.google.com** dan masuk dengan akun Googlemu.',
              'Kalau akunmu belum punya proyek terdaftar, kamu akan diarahkan ke halaman pendaftaran Earth Engine di **Google Cloud Console**.',
              'Pilih proyek yang sudah ada atau buat proyek baru, mis. **gee-kebakaran-namamu**.',
              'Pilih penggunaan **noncommercial**, lalu jawab kuesioner kelayakan (jenis organisasi dan tujuan pemakaian).',
              'Kalau diminta, aktifkan **Earth Engine API** di proyek itu.',
              'Selesaikan verifikasi. Menurut dokumentasi Google, akses aktif begitu pendaftaran selesai.',
              'Buka lagi Code Editor. Untuk berganti proyek, pakai menu profil lalu **Change Cloud Project**.'
            ]},
            {t: 'call', k: 'Perhatian', x: 'Proyek noncommercial hanya untuk pemakaian tanpa bayaran seperti belajar dan riset. Untuk pekerjaan berbayar, Google mewajibkan paket komersial, dan proyek yang salah kategori bisa dinonaktifkan. Status nonkomersial juga perlu diverifikasi ulang secara berkala.'},
            {t: 'img', src: I('editor-aoi.jpg'), cap: 'Gambar 2.1 Tampilan Code Editor setelah berhasil masuk, dengan satu kotak AOI sudah digambar. ' + GEC, ar: 1.639},
            {t: 'call', k: 'Tips', x: 'Kalau di browser ada lebih dari satu akun Google, pakai **profil Chrome terpisah** atau jendela samaran supaya proyek tidak tertukar akun.'},
            {t: 'label', x: 'Kalau ada masalah saat masuk'},
            {t: 'tbl', rows: [
              ['Gejala', 'Kemungkinan penyebab', 'Yang bisa dicoba'],
              ['Terus diminta memilih proyek', 'Belum ada proyek terdaftar', 'Daftarkan satu proyek noncommercial'],
              ['Akses ditolak', 'API belum aktif atau peran di proyek kurang', 'Aktifkan Earth Engine API, cek peranmu (Owner atau Editor)'],
              ['Masuk dengan akun yang salah', 'Banyak akun Google aktif', 'Keluar dari akun lain atau pakai profil Chrome terpisah'],
              ['Halaman kosong atau macet', 'Ekstensi browser memblokir', 'Coba jendela samaran tanpa ekstensi']
            ]}
          ]
        },
        {
          judul: 'Tata Letak Code Editor',
          ringkas: 'Kenali delapan bagian utama layar sebelum mulai menulis kode.',
          blok: [
            {t: 'p', x: 'Code Editor adalah ruang kerja GEE di browser. Di sini kamu menulis script, menjalankannya, melihat hasilnya di peta, dan memantau proses export. Kenali bagiannya dulu supaya tidak bingung mencari tombol.'},
            {t: 'img', src: I('editor-tata-letak.jpg'), cap: 'Gambar 3.1 Bagian utama Code Editor. ' + GEC + ', nomor penanda ditambahkan Pakarify', ar: 1.63},
            {t: 'tbl', rows: [
              ['No', 'Bagian', 'Fungsinya'],
              ['1', 'Kotak pencarian', 'Mencari nama tempat dan dataset di katalog'],
              ['2', 'Editor script dan Imports', 'Tempat menulis kode. Geometri dan dataset yang diimpor muncul sebagai variabel di Imports'],
              ['3', 'Get Link, Save, Run, Reset, Apps', 'Membagikan, menyimpan, menjalankan, membersihkan peta dan Console, membuat aplikasi'],
              ['4', 'Inspector, Console, Tasks', 'Cek nilai piksel, melihat hasil print(), menjalankan export'],
              ['5', 'Alat gambar', 'Menggambar titik, garis, poligon, dan kotak'],
              ['6', 'Geometry Imports', 'Daftar layer gambar dan tombol + new layer'],
              ['7', 'Layers dan Map atau Satellite', 'Menyalakan layer, mengatur transparansi, memilih peta dasar'],
              ['8', 'Peta', 'Tempat semua hasil analisis ditampilkan']
            ]},
            {t: 'call', k: 'Catatan Pakarify', x: 'Panel kiri berisi **Scripts, Docs, dan Assets** sedang disembunyikan di gambar ini. Tarik garis pembatas di sisi kiri editor untuk memunculkannya.'},
            {t: 'label', x: 'Panel kiri'},
            {t: 'ul', items: ['**Scripts**: menyimpan script pribadi, script yang dibagikan, dan contoh resmi dari Google.', '**Docs**: dokumentasi lengkap semua fungsi JavaScript GEE yang bisa dicari.', '**Assets**: mengunggah dan mengelola data milikmu sendiri, mis. shapefile batas desa.']},
            {t: 'label', x: 'Panel kanan'},
            {t: 'ul', items: ['**Inspector**: klik peta untuk melihat koordinat dan nilai setiap layer di titik itu.', '**Console**: tempat hasil print() dan pesan error muncul. Objek yang dicetak bisa dibuka satu per satu.', '**Tasks**: daftar tugas panjang seperti export dan impor. Tugas export baru berjalan setelah kamu klik Run di sini.']},
            {t: 'label', x: 'Pintasan yang berguna'},
            {t: 'tbl', rows: [
              ['Pintasan', 'Fungsinya'],
              ['Ctrl+Alt+Enter, atau Alt + klik Run', 'Menjalankan script sambil menampilkan profiler'],
              ['Ctrl (⌘ di Mac) + klik Run pada tugas export', 'Mengirim export tanpa jendela pengaturan'],
              ['Tombol Help (tanda tanya) di kanan atas', 'Membuka daftar lengkap pintasan keyboard']
            ]},
            {t: 'img', src: I('new-layer.jpg'), cap: 'Gambar 3.2 Klik + new layer (kotak merah) di Geometry Imports bila butuh lebih dari satu geometri, mis. AOI dan titik cek lapangan. ' + GEC, w: 60, ar: 1.498}
          ]
        },
        {
          judul: 'Script Pertama: Copy, Run, Modify, Save',
          ringkas: 'Jalankan script pertama, ubah sedikit, lalu simpan dan bagikan.',
          blok: [
            {t: 'label', x: 'Salin, jalankan, ubah'},
            {t: 'p', x: 'Cara tercepat belajar GEE adalah **menyalin script yang sudah jalan, menjalankannya, lalu mengubah satu hal dalam satu waktu**. Coba script di bawah: ia memusatkan peta ke Kalimantan Tengah dan menampilkan satu citra Sentinel-2 dengan awan paling sedikit.'},
            {t: 'code', cap: 'Script pertama: satu citra Sentinel-2', x: `// Pusatkan peta ke Kalimantan Tengah (bujur, lintang, zoom)
Map.setCenter(113.9, -2.2, 9);

var citra = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(Map.getCenter())
  .filterDate('2023-06-01', '2023-07-31')
  .sort('CLOUDY_PIXEL_PERCENTAGE')  // awan paling sedikit di urutan pertama
  .first();

print('Citra terpilih:', citra);
Map.addLayer(citra, {bands: ['B4', 'B3', 'B2'], min: 0, max: 3000}, 'True color');`},
            {t: 'ol', items: ['Tempel kode di editor (bagian 2 pada Gambar 3.1).', 'Klik **Run**. Peta bergerak dan layer True color muncul.', 'Buka tab **Console** dan klik tanda panah di samping Citra terpilih untuk melihat band dan tanggalnya.', 'Buka tab **Inspector**, lalu klik peta untuk melihat nilai B4, B3, dan B2 di titik itu.', 'Ubah tanggal di filterDate, lalu klik Run lagi. Inilah langkah **Modify**.']},
            {t: 'label', x: 'Menyimpan dan membagikan'},
            {t: 'ol', items: ['Klik **Save**. Saat pertama kali menyimpan, GEE bisa meminta kamu membuat folder utama. Ikuti petunjuknya.', 'Beri nama script, mis. **01-script-pertama**. Script tersimpan di tab Scripts.', 'Klik **Get Link** untuk membuat tautan script yang bisa dibuka orang lain yang punya akses GEE.']},
            {t: 'call', k: 'Perhatian', x: 'Get Link menyimpan salinan kode **saat tombol diklik**. Kalau script kamu ubah lagi, buat tautan baru supaya penerima melihat versi terbaru.'},
            {t: 'label', x: 'Membaca pesan error'},
            {t: 'tbl', rows: [
              ['Pesan di Console', 'Artinya', 'Perbaikan'],
              ['geometry is not defined', 'Variabel belum dibuat', 'Gambar AOI dulu atau samakan nama variabelnya'],
              ['Pattern \'B8\' did not match any bands', 'Nama band salah atau tidak ada', 'Cek daftar band di Console'],
              ['Collection query aborted after accumulating over 5000 elements', 'print() pada koleksi yang terlalu besar', 'Print jumlahnya saja dengan .size()'],
              ['User memory limit exceeded', 'Data yang dihitung terlalu besar', 'Perkecil AOI atau periode, atau perbesar scale']
            ]},
            {t: 'call', k: 'Tips', x: 'Baca pesan error dari **baris pertamanya**. Pesan itu hampir selalu menyebut nama variabel, band, atau fungsi yang bermasalah.'},
            {t: 'label', x: 'Latihan: ubah satu hal setiap kali'},
            {t: 'code', cap: 'Lihat informasi citra dan coba false color', x: `// Tambahkan di bawah script pertama
print('Tanggal:', ee.Date(citra.get('system:time_start')).format('YYYY-MM-dd'));
print('Awan (%):', citra.get('CLOUDY_PIXEL_PERCENTAGE'));
print('Nama band:', citra.bandNames());

// Vegetasi sehat tampak merah terang
Map.addLayer(citra, {bands: ['B8', 'B4', 'B3'], min: 0, max: 4000}, 'False color');`},
            {t: 'ol', items: ['Klik **Run**, lalu cocokkan tanggal di Console dengan rentang filterDate.', 'Nyalakan dan matikan layer True color dan False color di Layer Manager untuk membandingkan.', 'Ganti koordinat di Map.setCenter ke kabupatenmu sendiri, lalu Run lagi.', 'Simpan sebagai script baru, mis. **02-latihan**, supaya script pertama tetap utuh.']}
          ]
        },
        {
          judul: 'Menentukan AOI dan Periode',
          ringkas: 'Gambar area kajian sendiri atau ambil dari batas administrasi, lalu pilih tiga periode.',
          blok: [
            {t: 'label', x: 'AOI dari alat gambar'},
            {t: 'p', x: '**AOI (area of interest)** adalah batas wilayah yang kamu analisis. Cara paling cepat adalah menggambarnya langsung di peta dengan alat gambar di pojok kiri atas.'},
            {t: 'img', src: I('gambar-kotak.jpg'), cap: 'Gambar 5.1 Alat gambar kotak (dilingkari merah) dan hasil gambarnya di peta. ' + GEC, w: 82, ar: 1.633},
            {t: 'ol', items: ['Klik ikon **kotak** atau **poligon** di pojok kiri atas peta.', 'Untuk kotak, tarik dari satu sudut ke sudut lain. Untuk poligon, klik titik demi titik lalu klik titik awal untuk menutup.', 'Variabel **geometry** otomatis muncul di Imports.', 'Ganti nama **geometry** di Imports menjadi **aoi** supaya cocok dengan kode di ebook ini.']},
            {t: 'img', src: I('configure-import.jpg'), cap: 'Gambar 5.2 Ikon gerigi membuka jendela ini. Untuk AOI, biarkan Import as: Geometry. ' + GEC, w: 38, ar: 1.354},
                        {t: 'label', x: 'AOI dari batas administrasi'},
            {t: 'code', cap: 'AOI kabupaten dari FAO GAUL', x: `// Batas kabupaten dari FAO GAUL (level 2)
var kab = ee.FeatureCollection('FAO/GAUL/2015/level2')
  .filter(ee.Filter.eq('ADM1_NAME', 'Kalimantan Tengah'));
print('Daftar kabupaten:', kab.aggregate_array('ADM2_NAME'));

var aoi = kab.filter(ee.Filter.eq('ADM2_NAME', 'Pulang Pisau'));
var region = ee.FeatureCollection(aoi).geometry();  // dipakai saat hitung luas & export
Map.centerObject(aoi, 9);
Map.addLayer(aoi, {color: 'yellow'}, 'AOI');`},
            {t: 'call', k: 'Perhatian', x: 'Ejaan nama wilayah di data GAUL bisa berbeda dengan ejaan resmi terbaru. Cek dulu daftar nama di Console. Kalau layer AOI kosong, salin nama yang tertulis di daftar itu. Kalau AOI-mu hasil gambar, baris var region tetap berlaku.'},
            {t: 'label', x: 'Menentukan periode'},
            {t: 'tbl', rows: [
              ['Periode', 'Tujuan', 'Contoh di ebook ini'],
              ['Pra-kebakaran', 'Kondisi awal lahan', '1 Juni sampai 31 Juli 2023'],
              ['Saat kejadian', 'Sebaran titik panas', 'September sampai Oktober 2023'],
              ['Pasca-kebakaran', 'Bekas terbakar', '15 Oktober sampai 30 November 2023'],
              ['Catatan', 'Awan sering menutup citra', 'Perpanjang rentang tanggal bila citra sedikit']
            ]},
            {t: 'label', x: 'Cek AOI sebelum lanjut'},
            {t: 'code', cap: 'Luas AOI dalam hektare', x: `print('Luas AOI (ha):', region.area(1).divide(10000));`},
            {t: 'ul', items: ['Layer **AOI** tampil dan batasnya sesuai wilayah yang kamu maksud.', 'Luas di Console masuk akal. Satu kabupaten biasanya ratusan ribu hektare.', 'Simpan script dengan nama baru, mis. **03-aoi**, sebelum menambah analisis.']}
          ]
        },
        {
          judul: 'Menampilkan Titik Panas VIIRS dan FIRMS',
          ringkas: 'Tampilkan sebaran anomali termal di AOI dan pahami batas datanya.',
          blok: [
            {t: 'label', x: 'Titik panas VIIRS'},
            {t: 'p', x: 'Koleksi **NASA/LANCE/SNPP_VIIRS/C2** berisi raster harian anomali termal dari satelit Suomi NPP dengan piksel **375 m**. Band **Bright_ti4** adalah suhu kecerahan dalam Kelvin. Makin tinggi nilainya, makin kuat panas yang terdeteksi.'},
            {t: 'code', cap: 'Hotspot VIIRS selama periode kejadian', x: `var viirs = ee.ImageCollection('NASA/LANCE/SNPP_VIIRS/C2')
  .filterDate('2023-09-03', '2023-10-31')
  .filterBounds(region)
  .select('Bright_ti4');
print('Jumlah raster harian VIIRS:', viirs.size());

var hotspot = viirs.max().clip(aoi);
Map.addLayer(hotspot, {min: 300, max: 400,
  palette: ['yellow', 'orange', 'red']}, 'Hotspot VIIRS');`},
            {t: 'img', src: I('swir-api-aktif.jpg'), cap: 'Gambar 6.1 Api aktif tampak terang di tepi bekas terbakar pada komposit SWIR Sentinel-2, perbatasan Paraguay dan Bolivia, 7 September 2019. ' + SH('Max Kampen'), w: 58, ar: 0.994},
            {t: 'call', k: 'Perhatian', x: 'Data ini **near real time** dan menurut katalog resmi tidak dianggap berkualitas sains. Koleksi VIIRS C2 di katalog GEE baru tersedia **mulai 3 September 2023**. Untuk kejadian yang lebih lama, pakai FIRMS.'},
            {t: 'label', x: 'Arsip panjang dengan FIRMS'},
            {t: 'code', cap: 'Hotspot FIRMS dan jumlah hari terdeteksi', x: `var firms = ee.ImageCollection('FIRMS')
  .filterDate('2023-09-01', '2023-10-31')
  .select('T21');

Map.addLayer(firms.max().clip(aoi), {min: 325, max: 400,
  palette: ['red', 'orange', 'yellow']}, 'Hotspot FIRMS');

// Berapa hari setiap piksel terdeteksi panas
var jumlahHari = firms.count().clip(aoi);
Map.addLayer(jumlahHari, {min: 1, max: 10,
  palette: ['white', 'orange', 'darkred']}, 'Jumlah hari hotspot');`},
            {t: 'tbl', rows: [
              ['', 'VIIRS C2', 'FIRMS'],
              ['Sensor', 'VIIRS (Suomi NPP)', 'MODIS (Terra dan Aqua)'],
              ['Piksel', '375 m', '1 km'],
              ['Mulai tersedia di GEE', 'September 2023', 'November 2000'],
              ['Band suhu', 'Bright_ti4, Bright_ti5', 'T21'],
              ['Confidence', '0 rendah, 1 nominal, 2 tinggi', 'Persen (0 sampai 100)']
            ]},
            {t: 'call', k: 'Tips', x: 'Pakai Inspector untuk mengklik satu piksel hotspot. Kamu bisa melihat suhu, nilai confidence, dan tanggal deteksinya sebelum menyimpulkan apa pun.'},
            {t: 'img', src: I('api-split.jpg'), cap: 'Gambar 6.2 Kebakaran di timur Split, Kroasia, 17 Juli 2017. Api aktif tampak oranye pada citra Sentinel-2, cara cepat mengecek titik panas secara visual. ' + SH('Pierre Markuse'), w: 62, ar: 2.167}
          ]
        },
        {
          judul: 'Menyiapkan Citra Sentinel-2 Pra dan Pasca',
          ringkas: 'Saring awan dengan SCL, buat komposit, dan bandingkan dua periode.',
          blok: [
            {t: 'label', x: 'Mengapa perlu komposit?'},
            {t: 'p', x: 'Satu citra hampir selalu punya awan atau bayangannya. Karena itu kita mengumpulkan beberapa citra dalam satu periode, **menyaring piksel awan**, lalu mengambil nilai tengahnya (median). Hasilnya satu citra komposit yang lebih bersih.'},
            {t: 'img', src: I('awan-tebal.jpg'), cap: 'Gambar 7.1 Citra true color 12 September 2019 yang tertutup awan penuh, lima hari setelah Gambar 6.1. ' + SH('Max Kampen'), w: 36, ar: 1.005},
            {t: 'label', x: 'Menyaring awan dengan band SCL'},
            {t: 'p', x: 'Sentinel-2 Level-2A punya band **SCL (Scene Classification)** yang memberi label setiap piksel. Kita buang piksel yang berlabel awan dan bayangan awan.'},
            {t: 'img', src: I('scl.jpg'), cap: 'Gambar 7.2 Contoh peta Scene Classification Sentinel-2 di Roma, Italia. ' + SH('Sentinel Hub'), w: 52, ar: 1.639},
            {t: 'tbl', rows: [
              ['Nilai SCL', 'Kelas', 'Dipakai?'],
              ['3', 'Bayangan awan', 'Dibuang'],
              ['4, 5, 6', 'Vegetasi, tanah terbuka, air', 'Dipakai'],
              ['8, 9', 'Awan probabilitas sedang dan tinggi', 'Dibuang'],
              ['10', 'Cirrus (awan tipis)', 'Dibuang']
            ]},
            {t: 'code', cap: 'Komposit pra dan pasca kebakaran, tampil dengan kombinasi SWIR', x: `function maskSCL(img) {
  var scl = img.select('SCL');
  var bersih = scl.neq(3).and(scl.neq(8)).and(scl.neq(9)).and(scl.neq(10));
  return img.select(['B2', 'B3', 'B4', 'B8', 'B11', 'B12'])
    .updateMask(bersih).divide(10000);  // ubah ke reflektan 0 sampai 1
}
function koleksi(mulai, akhir) {
  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(region).filterDate(mulai, akhir)
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 60))
    .map(maskSCL);
}
var kPra = koleksi('2023-06-01', '2023-07-31');
var kPasca = koleksi('2023-10-15', '2023-11-30');
print('Citra pra:', kPra.size(), 'Citra pasca:', kPasca.size());

var pra = kPra.median().clip(aoi);
var pasca = kPasca.median().clip(aoi);
var visSWIR = {bands: ['B12', 'B8', 'B4'], min: 0, max: 0.4};
Map.addLayer(pra, visSWIR, 'Pra (SWIR)');
Map.addLayer(pasca, visSWIR, 'Pasca (SWIR)');`},
            {t: 'label', x: 'Kombinasi band untuk membandingkan'},
            {t: 'tbl', rows: [
              ['Kombinasi', 'Band (R, G, B)', 'Yang terlihat'],
              ['True color', 'B4, B3, B2', 'Seperti mata manusia, asap terlihat'],
              ['False color', 'B8, B4, B3', 'Vegetasi sehat merah terang'],
              ['SWIR', 'B12, B8, B4', 'Bekas terbakar gelap kecokelatan, api aktif terang']
            ]},
            {t: 'img', src: I('area-terbakar.jpg'), cap: 'Gambar 7.3 Sebelum dan sesudah: bekas terbakar (merah, kanan) saat kebakaran Australia, Januari 2019. ' + SH('Monja Šebela'), ar: 2.302},
            {t: 'call', k: 'Perhatian', x: 'Beda musim, lahan yang baru dibuka, dan sisa awan bisa tampak mirip bekas terbakar. Selalu bandingkan dengan citra true color dan sebaran titik panas sebelum menarik kesimpulan.'},
            {t: 'p', x: 'Cara yang sama berlaku di lokasi mana pun: ambil satu komposit sebelum dan satu sesudah kejadian, lalu bandingkan perubahannya. Bab berikutnya mengubah perbandingan ini menjadi angka dengan **NBR** dan **dNBR**.'},
            {t: 'img', src: I('burnt-multitemporal.jpg'), cap: 'Gambar 7.4 Analisis area terbakar dari dua tanggal (contoh periode Mei sampai Juni 2017) di pesisir Afrika Selatan. ' + SH('FC Basson dan Pierre Markuse'), w: 70, ar: 1.703}
          ]
        },
        {
          judul: 'NBR, dNBR, dan Luas Indikatif',
          ringkas: 'Hitung indeks kebakaran dua periode dan perkirakan luas area yang berubah.',
          blok: [
            {t: 'label', x: 'Apa itu NBR?'},
            {t: 'p', x: '**Normalized Burn Ratio (NBR)** membandingkan band inframerah dekat dan inframerah gelombang pendek: **NBR = (NIR − SWIR2) / (NIR + SWIR2)**, atau di Sentinel-2 **(B8 − B12) / (B8 + B12)**. Vegetasi sehat bernilai tinggi. Setelah terbakar, NIR turun dan SWIR naik sehingga NBR anjlok.'},
            {t: 'img', src: I('nbr.jpg'), cap: 'Gambar 8.1 Contoh tampilan NBR Sentinel-2 dalam skala abu-abu: area terang bernilai tinggi. ' + SH('Sentinel Hub'), ar: 2.199},
            {t: 'label', x: 'Dari NBR ke dNBR'},
            {t: 'p', x: '**dNBR** adalah selisih NBR sebelum dan sesudah kejadian: **dNBR = NBR pra − NBR pasca**. Nilai positif yang besar menandakan penurunan vegetasi yang kuat, biasanya karena terbakar.'},
            {t: 'code', cap: 'Menghitung NBR dan dNBR', x: `var nbrPra = pra.normalizedDifference(['B8', 'B12']).rename('NBR');
var nbrPasca = pasca.normalizedDifference(['B8', 'B12']).rename('NBR');
var dnbr = nbrPra.subtract(nbrPasca).rename('dNBR');

Map.addLayer(dnbr, {min: -0.1, max: 0.66,
  palette: ['green', 'yellow', 'orange', 'red', 'purple']}, 'dNBR');`},
            {t: 'tbl', rows: [
              ['dNBR', 'Kelas acuan (USGS, Key dan Benson)'],
              ['< −0,25', 'Pertumbuhan kembali tinggi'],
              ['−0,25 sampai −0,10', 'Pertumbuhan kembali rendah'],
              ['−0,10 sampai 0,10', 'Tidak terbakar'],
              ['0,10 sampai 0,27', 'Keparahan rendah'],
              ['0,27 sampai 0,44', 'Keparahan sedang-rendah'],
              ['0,44 sampai 0,66', 'Keparahan sedang-tinggi'],
              ['> 0,66', 'Keparahan tinggi']
            ]},
            {t: 'call', k: 'Perhatian', x: '**Tidak ada satu ambang dNBR yang berlaku di semua tempat.** Tabel di atas adalah acuan umum. Lahan gambut, kebun, dan semak bisa memberi nilai berbeda, jadi cocokkan dengan titik panas, citra resolusi tinggi, atau cek lapangan.'},
            {t: 'label', x: 'Menghitung luas indikatif'},
            {t: 'code', cap: 'Luas piksel dengan dNBR di atas ambang', x: `var terbakar = dnbr.gt(0.27);  // ambang contoh, sesuaikan
var luas = terbakar.multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: region,
    scale: 20,
    maxPixels: 1e10
  });
print('Luas indikatif (ha):', ee.Number(luas.get('dNBR')).divide(10000));`},
            {t: 'call', k: 'Catatan Pakarify', x: 'Angka luas ini adalah **estimasi dari data satelit, bukan angka resmi**. Saat menyajikan, sebutkan ambang yang dipakai, periode citra, dan bandingkan dengan data resmi pemerintah.'}
          ]
        },
        {
          judul: 'Interpretasi dan Export ke QGIS',
          ringkas: 'Gabungkan titik panas dengan dNBR, tulis insight, lalu kirim GeoTIFF ke QGIS.',
          blok: [
            {t: 'label', x: 'Membaca overlay hotspot dan dNBR'},
            {t: 'p', x: 'Tampilkan layer **dNBR** di bawah dan **Hotspot VIIRS** di atasnya. Titik panas yang jatuh di area dNBR tinggi memperkuat dugaan kebakaran. Area dNBR tinggi tanpa titik panas perlu dicek lagi, karena bisa saja pembukaan lahan atau perbedaan musim.'},
            {t: 'img', src: I('progres-api.jpg'), cap: 'Gambar 9.1 Peta perambatan api hasil gabungan Sentinel-2 dan Sentinel-1, perbatasan Paraguay dan Bolivia, September 2019. ' + SH('Max Kampen'), w: 60, ar: 1},
            {t: 'label', x: 'Menulis insight'},
            {t: 'ul', items: ['Tulis **minimal tiga insight**, mis. lokasi kluster titik panas, perkiraan luas, dan pola penyebarannya.', 'Tulis **minimal satu batas interpretasi**, mis. citra pasca masih berawan atau ambang dNBR belum divalidasi.', 'Sebutkan sumber data, periode, dan ambang yang dipakai di setiap peta.']},
            {t: 'label', x: 'Export GeoTIFF ke Google Drive'},
            {t: 'code', cap: 'Kirim dNBR ke Google Drive', x: `Export.image.toDrive({
  image: dnbr.toFloat(),
  description: 'dNBR_PulangPisau_2023',
  folder: 'GEE_Kebakaran',
  region: region,
  scale: 20,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});`},
            {t: 'ol', items: ['Klik **Run**. Script tidak langsung mengirim file, tetapi membuat tugas di tab **Tasks**.', 'Buka tab **Tasks**, lalu klik **Run** di samping nama tugas.', 'Periksa nama file, folder, dan resolusi di jendela yang muncul, lalu klik **Run** lagi. Menurut dokumentasi, Ctrl (atau ⌘) + klik Run langsung mengirim tugas tanpa jendela ini.', 'Tunggu sampai tugas selesai. Lamanya tergantung luas AOI.', 'Buka folder **GEE_Kebakaran** di Google Drive dan unduh file GeoTIFF-nya.', 'Seret file itu ke jendela **QGIS** untuk membukanya.']},
            {t: 'img', src: I('qgis-geotiff.jpg'), cap: 'Gambar 9.2 Contoh GeoTIFF hasil export GEE yang dibuka di QGIS (komposit Dynamic World). ' + GEC, w: 54, ar: 1.66},
            {t: 'call', k: 'Tips', x: 'Muncul pesan **Too many pixels**? Naikkan maxPixels atau perbesar scale. Area yang luas bisa terpecah jadi beberapa file. Gabungkan di QGIS dengan **Build Virtual Raster**.'}
          ]
        }
      ],
      pustaka: {
        judul: 'Daftar Pustaka',
        items: [
          '**Gambar 1.1.** Pierre Markuse. Battleship Fire, Canada, 10 September 2022. Sentinel Hub Custom Scripts: Wildfire visualization. github.com/sentinel-hub/custom-scripts (sentinel-2/markuse_fire). Lisensi CC BY-SA 4.0. Berisi data Copernicus Sentinel 2022 yang dimodifikasi, diproses oleh Sentinel Hub. Diperkecil.',
          '**Gambar 1.2, 6.2.** Pierre Markuse. Fires in Siberia, Russia, 28 Juni 2020, dan wildfire di timur Split, Kroasia, 17 Juli 2017. Sentinel Hub Custom Scripts: Wildfire visualization (sentinel-2/markuse_fire). Lisensi CC BY-SA 4.0. Berisi data Copernicus Sentinel yang dimodifikasi. Diperkecil.',
          '**Gambar 2.1.** spatialthoughts. Introduction to the Satellite Embedding Dataset. Google Earth Engine Community, 2025. github.com/google/earthengine-community (tutorials/satellite-embedding-01-introduction). Lisensi Apache 2.0.',
          '**Gambar 3.1, 5.1, 5.2.** spatialthoughts. Supervised Classification with Satellite Embedding Dataset. Google Earth Engine Community, 2025. github.com/google/earthengine-community (tutorials/satellite-embedding-03-supervised-classification). Lisensi Apache 2.0. Gambar 3.1 diberi nomor penanda oleh Pakarify. Gambar 3.2 dari tutorial yang sama.',
          '**Gambar 6.1, 7.1, 9.1.** Max Kampen. Mapping forest fire progression with Sentinel-2 and Sentinel-1. Sentinel Hub Custom Scripts. github.com/sentinel-hub/custom-scripts (data-fusion/s2_s1_forest_fire_progression). Lisensi CC BY-SA 4.0. Berisi data Copernicus Sentinel 2019 yang dimodifikasi. Gambar 6.1 dan 7.1 dipotong dari satu gambar.',
          '**Gambar 7.2.** Sentinel Hub. Sentinel-2 L2A Scene Classification Map. Sentinel Hub Custom Scripts (sentinel-2/scene-classification). Lisensi CC BY-SA 4.0. Berisi data Copernicus Sentinel yang dimodifikasi.',
          '**Gambar 7.3.** Monja Šebela. Burned Area Visualization. Sentinel Hub Custom Scripts (sentinel-2/burned_area_ms). Lisensi CC BY-SA 4.0. Berisi data Copernicus Sentinel 2019 yang dimodifikasi.',
          '**Gambar 7.4.** FC Basson, diperbaiki Pierre Markuse. Multitemporal burnt area analysis. Sentinel Hub Custom Scripts (sentinel-2/burned_area). Lisensi CC BY-SA 4.0. Berisi data Copernicus Sentinel 2017 yang dimodifikasi.',
          '**Gambar 8.1.** Sentinel Hub. NBR-RAW (Normalized Burn Ratio). Sentinel Hub Custom Scripts (sentinel-2/nbr). Lisensi CC BY-SA 4.0. Berisi data Copernicus Sentinel yang dimodifikasi.',
          '**Gambar 9.2.** spatialthoughts. Introduction to Dynamic World (Part 1). Google Earth Engine Community, 2022. github.com/google/earthengine-community (tutorials/introduction-to-dynamic-world-pt-1). Lisensi Apache 2.0.',
          'Google. Earth Engine access. Dokumentasi Google Earth Engine. developers.google.com/earth-engine/guides/access',
          'Google. Earth Engine Code Editor. Dokumentasi Google Earth Engine. developers.google.com/earth-engine/guides/playground',
          'Google. Katalog data Earth Engine: NASA/LANCE/SNPP_VIIRS/C2, FIRMS, dan COPERNICUS/S2_SR_HARMONIZED. developers.google.com/earth-engine/datasets',
          'Key, C. H. dan Benson, N. C. (2006). Landscape Assessment (LA): Sampling and Analysis Methods. Dalam FIREMON: Fire Effects Monitoring and Inventory System. USDA Forest Service, RMRS-GTR-164-CD. Sumber kelas acuan dNBR.',
          'Kutipan pembuka: Theodore Roosevelt (1907). Seventh Annual Message to Congress, 3 Desember 1907. The American Presidency Project, presidency.ucsb.edu. Domain publik, terjemahan bebas oleh Pakarify.',
          'Foto kutipan: Pach Brothers (1904). Theodore Roosevelt. Library of Congress, ppmsca.35645, restorasi Adam Cuerden. Wikimedia Commons, domain publik. Dipotong.',
          'Latar cover: dari cover Ebook Pakarify Google Earth Engine Basic (2026).',
          'Lisensi: Apache License 2.0, apache.org/licenses/LICENSE-2.0. Creative Commons Attribution-ShareAlike 4.0, creativecommons.org/licenses/by-sa/4.0. Gambar turunan berlisensi CC BY-SA dibagikan dengan lisensi yang sama.'
        ]
      },
      penutup: {
        judul: 'Terima kasih sudah belajar bersama Pakarify',
        par: 'Teruskan latihanmu dengan AOI dan kejadian lain di sekitarmu. Peta yang rapi dan jujur bisa membantu banyak orang mengambil keputusan lebih cepat saat bencana terjadi.',
        cta: 'Ikuti kelas Pakarify lainnya di pakarify.com'
      }
    }
  };
})();
