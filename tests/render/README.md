# Uji render carousel

- `c1/c1-uji.json`: JSON uji c1 (5 slide: cover-photo, donut, sandwich gelap, steps, poster), termasuk kasus sulit: `*kata*` di lines, `src` panjang di atas foto, dan URL Wikimedia `Special:FilePath`.
- `c1/before/` dan `c1/after/`: PNG 1080×1350 sebelum/sesudah perbaikan renderer (lihat `c1/before-after.png`).
- `ph/`: foto uji polos (tanpa teks) supaya tumpukan teks mudah terlihat.

Cara uji di browser: buka situs → Design → Instagram, lalu di console:
`IGS.renderTest(await (await fetch('tests/render/c1/c1-uji.json')).json())` dan `IGS.lint(...)`.
Catatan: di lingkungan uji tanpa internet, URL Wikimedia gagal dimuat sehingga slide 4 memakai latar gradasi dan errornya tercatat (perilaku A7 yang diharapkan).
