/* Contoh isi Ebook Kelas Pakarify. Dipakai tombol "Pakai contoh" di halaman Ebook Kelas.
   Isi ini draf awal: angka, ambang, dan langkah perlu dicek bersama narasumber sebelum dibagikan. */
window.EBOOK_CONTOH = window.EBOOK_CONTOH || {};
window.EBOOK_CONTOH['gee-bencana'] = {
  nama: 'GEE Bencana: Case Study Kebakaran',
  kelasId: 'Lcb580eca9',
  cocok: /gee.*(bencana|kebakaran)|kebakaran.*gee/i,
  d: {
    judul: 'GOOGLE EARTH ENGINE UNTUK BENCANA',
    subjudul: 'Case Study Kebakaran Hutan dan Lahan dengan Sentinel-2, NBR/dNBR, dan Hotspot FIRMS',
    kicker: 'EBOOK PAKARIFY',
    tahun: '2026',
    narsum: 'Kurniawan Aji Wicaksono',
    cover: '',
    quote: {
      teks: 'Kita tidak mewarisi **bumi** dari nenek moyang kita, kita **meminjamnya** dari anak cucu kita.',
      nama: 'Pepatah',
      peran: 'Tentang menjaga bumi',
      img: ''
    },
    pendahuluan: {
      label: 'Pendahuluan',
      par: [
        'Kebakaran hutan dan lahan (karhutla) adalah bencana yang hampir selalu berulang di musim kemarau, terutama di lahan gambut Sumatra dan Kalimantan. Dampaknya bukan hanya pada tutupan hutan, tetapi juga pada kesehatan, ekonomi, dan emisi karbon.',
        'Data satelit membantu kita melihat kejadian itu dari atas: **di mana titik panas muncul**, **seberapa luas area yang berubah**, dan **seberapa parah kerusakannya**. Dengan Google Earth Engine (GEE), semua itu bisa diolah langsung di browser tanpa mengunduh data berukuran besar.',
        'Ebook ini menemani Masterclass GEE Bencana. Kamu akan berlatih dari menentukan area kajian, membuat komposit Sentinel-2 yang bebas awan, menghitung NBR dan dNBR, sampai mengekspor hasil ke QGIS untuk dijadikan peta laporan.'
      ],
      penutup: 'Selamat belajar dan semoga bermanfaat!'
    },
    toc: true,
    bab: [
      {
        judul: 'Kenapa Citra Satelit untuk Kebakaran Hutan?',
        ringkas: 'Memahami apa yang bisa dan tidak bisa dijawab citra satelit dalam penanganan karhutla.',
        blok: [
          {t:'label', x:'Apa itu Google Earth Engine?'},
          {t:'p', x:'Google Earth Engine adalah platform analisis geospasial berbasis cloud. Di dalamnya tersedia katalog data satelit puluhan tahun, termasuk **Landsat**, **Sentinel-2**, dan data titik panas, yang bisa diolah dengan JavaScript di **Code Editor** atau dengan Python.'},
          {t:'p', x:'Untuk bencana, kelebihan utamanya adalah kecepatan. Kita tidak perlu mengunduh ratusan citra, cukup menulis skrip, dan server Google yang mengolahnya.'},
          {t:'label', x:'Apa yang bisa dijawab citra satelit?'},
          {t:'ul', items:[
            '**Kapan dan di mana** api terdeteksi, dari data titik panas (hotspot).',
            '**Berapa luas** area yang berubah setelah kebakaran, dari perbandingan citra sebelum dan sesudah.',
            '**Seberapa parah** perubahan vegetasi, dari indeks NBR dan dNBR.',
            '**Bagaimana pemulihannya**, dengan memantau area yang sama beberapa bulan kemudian.'
          ]},
          {t:'call', k:'Catatan Pakarify', x:'Hasil olahan satelit adalah **estimasi indikatif**. Untuk angka resmi, hasilnya perlu dicek dengan data lapangan dan instansi terkait, misalnya BPBD atau KLHK.'},
          {t:'img', src:'', cap:'Gambar 1.1 Contoh tampilan Code Editor Google Earth Engine'}
        ]
      },
      {
        judul: 'Mengenal Data: Hotspot FIRMS dan Sentinel-2',
        ringkas: 'Dua sumber data utama di kelas ini, kekuatan dan batasnya.',
        blok: [
          {t:'label', x:'Hotspot FIRMS'},
          {t:'p', x:'FIRMS (Fire Information for Resource Management System) dari NASA menyediakan titik panas aktif dari sensor **MODIS** (sekitar 1 km) dan **VIIRS** (sekitar 375 m). Di katalog GEE, koleksi **FIRMS** berisi deteksi MODIS dalam bentuk raster dengan band **T21** (suhu kecerahan dalam Kelvin) dan **confidence**.'},
          {t:'code', cap:'Memanggil hotspot FIRMS di GEE', x:"var firms = ee.ImageCollection('FIRMS')\n  .filterBounds(aoi)\n  .filterDate('2019-08-01', '2019-10-31')\n  .select('T21');\n\nvar hotspot = firms.max().clip(aoi);\nMap.addLayer(hotspot, {min: 300, max: 400,\n  palette: ['yellow', 'orange', 'red']}, 'Hotspot FIRMS (T21)');"},
          {t:'call', k:'Tips', x:'Data VIIRS 375 m bisa diunduh dari situs FIRMS dalam format CSV atau SHP, lalu diunggah ke GEE sebagai **asset** jika butuh detail yang lebih halus.'},
          {t:'label', x:'Sentinel-2'},
          {t:'p', x:'Sentinel-2 merekam permukaan bumi setiap sekitar 5 hari dengan resolusi 10 sampai 20 meter. Untuk kebakaran, band yang paling penting adalah **B8 (NIR)** yang tinggi pada vegetasi sehat dan **B12 (SWIR 2)** yang naik pada area terbakar.'},
          {t:'tbl', rows:[
            ['Data', 'Resolusi', 'Dipakai untuk'],
            ['FIRMS MODIS', '± 1 km', 'Lokasi dan waktu titik panas'],
            ['FIRMS VIIRS', '± 375 m', 'Titik panas lebih detail (unggah sebagai asset)'],
            ['Sentinel-2 SR', '10 sampai 20 m', 'Komposit, NBR, dNBR, luas terdampak']
          ]}
        ]
      },
      {
        judul: 'Menentukan AOI dan Periode Pengamatan',
        ringkas: 'Area kajian dan rentang waktu menentukan kualitas seluruh analisis.',
        blok: [
          {t:'label', x:'Area kajian (AOI)'},
          {t:'p', x:'AOI bisa digambar langsung dengan tool poligon di peta Code Editor, atau memakai batas administrasi dan batas konsesi yang sudah diunggah sebagai asset. Usahakan AOI cukup besar untuk menangkap seluruh area terbakar, tetapi tidak terlalu besar agar proses tetap cepat.'},
          {t:'label', x:'Tiga periode yang perlu ditentukan'},
          {t:'ol', items:[
            '**Sebelum kebakaran**: kondisi vegetasi normal, biasanya awal musim kemarau.',
            '**Saat kebakaran**: rentang ketika hotspot banyak muncul, dipakai untuk data FIRMS.',
            '**Sesudah kebakaran**: setelah api padam dan asap berkurang, agar citra tidak tertutup kabut asap.'
          ]},
          {t:'code', cap:'AOI dan periode (contoh, ganti dengan wilayahmu)', x:"// AOI contoh di Kalimantan Tengah, ganti dengan AOI-mu\nvar aoi = ee.Geometry.Rectangle([113.6, -2.6, 114.4, -2.0]);\nMap.centerObject(aoi, 10);\nMap.addLayer(aoi, {color: 'yellow'}, 'AOI');\n\nvar preStart  = '2019-06-01', preEnd  = '2019-07-31';\nvar fireStart = '2019-08-01', fireEnd = '2019-10-31';\nvar postStart = '2019-10-15', postEnd = '2019-12-15';"},
          {t:'call', k:'Rekomendasi Pakarify', x:'Cek dulu grafik jumlah hotspot per hari di AOI-mu, lalu tentukan periode sebelum dan sesudah dari grafik itu. Periode yang tepat jauh lebih berpengaruh daripada skrip yang rumit.'}
        ]
      },
      {
        judul: 'Komposit Sentinel-2 dan Cloud Masking',
        ringkas: 'Membuat citra sebelum dan sesudah yang bersih dari awan dan bayangan awan.',
        blok: [
          {t:'label', x:'Kenapa perlu cloud masking?'},
          {t:'p', x:'Awan, bayangan awan, dan kabut asap bisa terbaca sebagai perubahan palsu. Sentinel-2 Level-2A punya band **SCL** (Scene Classification) yang menandai kelas tiap piksel, sehingga awan bisa dibuang sebelum citra digabung menjadi komposit median.'},
          {t:'code', cap:'Fungsi mask awan dan komposit median', x:"function maskS2(img) {\n  var scl = img.select('SCL');\n  // buang bayangan awan (3), awan (8, 9) dan cirrus (10)\n  var bersih = scl.neq(3).and(scl.neq(8))\n                 .and(scl.neq(9)).and(scl.neq(10));\n  return img.select(['B2', 'B3', 'B4', 'B8', 'B11', 'B12'])\n            .updateMask(bersih).divide(10000);\n}\n\nfunction komposit(start, end) {\n  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')\n    .filterBounds(aoi)\n    .filterDate(start, end)\n    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 60))\n    .map(maskS2)\n    .median()\n    .clip(aoi);\n}\n\nvar pre  = komposit(preStart, preEnd);\nvar post = komposit(postStart, postEnd);"},
          {t:'code', cap:'Menampilkan komposit', x:"var visRGB  = {bands: ['B4', 'B3', 'B2'],  min: 0, max: 0.3};\nvar visSWIR = {bands: ['B12', 'B8', 'B4'], min: 0, max: 0.4};\nMap.addLayer(pre,  visRGB,  'Sebelum (warna asli)');\nMap.addLayer(post, visSWIR, 'Sesudah (SWIR)');"},
          {t:'call', k:'Tips', x:'Kombinasi **B12, B8, B4** membuat area terbakar tampak cokelat kemerahan dan vegetasi sehat tampak hijau, sehingga mudah dikenali secara visual.'},
          {t:'img', src:'', cap:'Gambar 4.1 Komposit sebelum dan sesudah kebakaran'}
        ]
      },
      {
        judul: 'Menghitung NBR dan dNBR',
        ringkas: 'Indeks yang paling umum dipakai untuk memetakan area dan tingkat keparahan kebakaran.',
        blok: [
          {t:'label', x:'Normalized Burn Ratio (NBR)'},
          {t:'p', x:'NBR membandingkan pantulan NIR dan SWIR. Vegetasi sehat memiliki NBR tinggi, sedangkan area terbakar memiliki NBR rendah. Rumusnya: **NBR = (B8 − B12) / (B8 + B12)**.'},
          {t:'p', x:'Selisih NBR sebelum dan sesudah kebakaran disebut **dNBR = NBR sebelum − NBR sesudah**. Makin besar nilai dNBR, makin besar perubahan yang terjadi.'},
          {t:'code', cap:'NBR dan dNBR di GEE', x:"var nbrPre  = pre.normalizedDifference(['B8', 'B12']).rename('NBR');\nvar nbrPost = post.normalizedDifference(['B8', 'B12']).rename('NBR');\nvar dnbr = nbrPre.subtract(nbrPost).rename('dNBR');\n\nvar palet = ['#1a9850', '#d9ef8b', '#fee08b',\n             '#fc8d59', '#d73027', '#7f0000'];\nMap.addLayer(dnbr, {min: -0.1, max: 0.8, palette: palet}, 'dNBR');"},
          {t:'label', x:'Kelas keparahan (acuan USGS)'},
          {t:'tbl', rows:[
            ['dNBR', 'Kelas'],
            ['< 0,10', 'Tidak terbakar atau tumbuh kembali'],
            ['0,10 sampai 0,27', 'Keparahan rendah'],
            ['0,27 sampai 0,44', 'Sedang rendah'],
            ['0,44 sampai 0,66', 'Sedang tinggi'],
            ['> 0,66', 'Keparahan tinggi']
          ]},
          {t:'code', cap:'Mengelompokkan dNBR ke kelas', x:"var kelas = ee.Image(0)\n  .where(dnbr.gte(0.10), 1)\n  .where(dnbr.gte(0.27), 2)\n  .where(dnbr.gte(0.44), 3)\n  .where(dnbr.gte(0.66), 4)\n  .updateMask(dnbr.mask())\n  .clip(aoi).toInt().rename('kelas');"},
          {t:'call', k:'Catatan Pakarify', x:'Ambang di atas berasal dari studi di hutan beriklim sedang. Untuk **lahan gambut tropis**, ambang yang cocok bisa berbeda, jadi sebaiknya disesuaikan dengan sampel lapangan atau citra resolusi tinggi.'}
        ]
      },
      {
        judul: 'Menghitung Luas Area Terdampak (Indikatif)',
        ringkas: 'Mengubah piksel menjadi angka luas yang bisa dilaporkan.',
        blok: [
          {t:'label', x:'Dari piksel ke hektare'},
          {t:'p', x:'Setiap piksel punya luas. Dengan **ee.Image.pixelArea()** kita bisa menjumlahkan luas semua piksel yang masuk kategori terbakar di dalam AOI, lalu mengubahnya dari meter persegi ke hektare.'},
          {t:'code', cap:'Luas total area terdampak', x:"var terbakar = dnbr.gte(0.27);  // ambang kerja, sesuaikan\n\nvar luas = terbakar.multiply(ee.Image.pixelArea())\n  .reduceRegion({\n    reducer: ee.Reducer.sum(),\n    geometry: aoi,\n    scale: 20,\n    maxPixels: 1e10\n  });\n\nprint('Luas indikatif (ha)',\n  ee.Number(luas.get('dNBR')).divide(10000));"},
          {t:'code', cap:'Luas per kelas keparahan', x:"var perKelas = ee.Image.pixelArea().divide(10000)\n  .addBands(kelas)\n  .reduceRegion({\n    reducer: ee.Reducer.sum().group({\n      groupField: 1, groupName: 'kelas'}),\n    geometry: aoi, scale: 20, maxPixels: 1e10\n  });\nprint('Luas per kelas (ha)', perKelas);"},
          {t:'call', k:'Rekomendasi Pakarify', x:'Tulis angka luas sebagai **luas indikatif** dan sebutkan metode, periode, serta ambang yang dipakai. Cara ini membuat laporanmu jujur dan mudah diperiksa ulang.'}
        ]
      },
      {
        judul: 'Menggabungkan Hotspot dan dNBR',
        ringkas: 'Dua bukti yang saling melengkapi, serta batas interpretasinya.',
        blok: [
          {t:'label', x:'Kenapa digabung?'},
          {t:'p', x:'Hotspot menunjukkan **ada api**, tetapi tidak menunjukkan luas. dNBR menunjukkan **ada perubahan**, tetapi perubahan bisa juga karena panen, pembukaan lahan, atau banjir. Menggabungkan keduanya membuat kesimpulan lebih kuat.'},
          {t:'code', cap:'Area terbakar yang didukung hotspot', x:"var adaHotspot = ee.ImageCollection('FIRMS')\n  .filterBounds(aoi)\n  .filterDate(fireStart, fireEnd)\n  .select('T21').count().gt(0)\n  .unmask(0).clip(aoi);\n\nvar didukung = terbakar.and(adaHotspot);\nMap.addLayer(didukung.selfMask(),\n  {palette: ['red']}, 'Terbakar + hotspot');"},
          {t:'label', x:'Batas interpretasi'},
          {t:'ul', items:[
            'Hotspot FIRMS MODIS berukuran sekitar 1 km, jadi satu titik bisa mewakili area yang jauh lebih luas dari api sebenarnya.',
            'Kebakaran gambut di bawah permukaan sering tidak terlihat jelas oleh satelit.',
            'Kabut asap dan awan yang lolos masking bisa membuat nilai dNBR keliru.',
            'Perubahan tutupan lahan lain (panen, pembukaan lahan) bisa tampak mirip area terbakar.'
          ]},
          {t:'call', k:'Perhatian', x:'Hasil analisis ini **tidak** bisa dipakai sendiri untuk menentukan penyebab atau pihak yang bertanggung jawab atas kebakaran.'}
        ]
      },
      {
        judul: 'Ekspor ke QGIS dan Checklist Akhir',
        ringkas: 'Membawa hasil GEE ke QGIS untuk dijadikan peta laporan.',
        blok: [
          {t:'label', x:'Ekspor raster dNBR'},
          {t:'code', cap:'Ekspor dNBR ke Google Drive (GeoTIFF)', x:"Export.image.toDrive({\n  image: dnbr.toFloat(),\n  description: 'dNBR_karhutla',\n  folder: 'GEE_Bencana',\n  region: aoi,\n  scale: 20,\n  crs: 'EPSG:4326',\n  maxPixels: 1e10\n});"},
          {t:'label', x:'Ekspor poligon area terbakar'},
          {t:'code', cap:'Ekspor poligon kelas sedang ke atas (SHP)', x:"var poligon = kelas.updateMask(kelas.gte(2))\n  .reduceToVectors({\n    geometry: aoi, scale: 20,\n    geometryType: 'polygon',\n    labelProperty: 'kelas',\n    maxPixels: 1e10\n  });\n\nExport.table.toDrive({\n  collection: poligon,\n  description: 'poligon_terbakar',\n  folder: 'GEE_Bencana',\n  fileFormat: 'SHP'\n});"},
          {t:'label', x:'Di QGIS'},
          {t:'ol', items:[
            'Unduh hasil ekspor dari Google Drive, lalu seret file GeoTIFF dan SHP ke QGIS.',
            'Beri simbol dNBR dengan **Singleband pseudocolor** dan kelas sesuai tabel keparahan.',
            'Tambahkan peta dasar, batas administrasi, dan titik hotspot.',
            'Susun layout peta: judul, legenda, skala, arah utara, sumber data, dan periode.'
          ]},
          {t:'label', x:'Checklist sebelum laporan'},
          {t:'ul', items:[
            'AOI dan tiga periode sudah tertulis jelas.',
            'Komposit sebelum dan sesudah sudah dicek bebas awan dan asap.',
            'Ambang dNBR yang dipakai disebutkan, beserta alasannya.',
            'Luas ditulis sebagai luas indikatif, lengkap dengan satuan hektare.',
            'Peta mencantumkan sumber data: Sentinel-2 (ESA/Copernicus) dan FIRMS (NASA).'
          ]}
        ]
      }
    ],
    penutup: {
      judul: 'Terima kasih sudah belajar bersama Pakarify',
      par: 'Teruskan latihanmu dengan AOI dan kejadian lain di sekitarmu. Peta yang rapi dan jujur bisa membantu banyak orang mengambil keputusan lebih cepat saat bencana terjadi.',
      cta: 'Ikuti kelas Pakarify lainnya di pakarify.com'
    }
  }
};
