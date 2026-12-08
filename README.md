# Banklycs Download Portal

[![Portal](https://img.shields.io/badge/live-zzdree.my.id%2Fbanklycs-FF6200?style=flat-square)](https://zzdree.my.id/banklycs/)
[![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-live-181717?style=flat-square&logo=github)](https://zzdevxx.github.io/banklycs-download/)
[![License](https://img.shields.io/badge/license-MIT-success?style=flat-square)](LICENSE)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![No Dependencies](https://img.shields.io/badge/runtime_deps-zero-brightgreen?style=flat-square)](https://github.com/zzdevxx/banklycs-download)
[![WCAG](https://img.shields.io/badge/WCAG-2.2_AA-3572A5?style=flat-square)](https://www.w3.org/WAI/WCAG22/quickref/)

Portal unduhan resmi dan simulator browser untuk proyek [Banklycs](https://github.com/zzdevxx/banklycs), database lirik ibadah ProPresenter 7 berbasis SQLite FTS5.

- Portal kanonik: [https://zzdree.my.id/banklycs/](https://zzdree.my.id/banklycs/)
- Origin GitHub Pages: [https://zzdevxx.github.io/banklycs-download/](https://zzdevxx.github.io/banklycs-download/)
- Hub portofolio: [https://zzdree.my.id/home](https://zzdree.my.id/home)

## Fitur

| Fitur | Keterangan |
|---|---|
| Live Simulator Console | Cari lagu, filter kategori, dan pratinjau slide panggung 16:9 dengan kode warna ProPresenter 7 |
| Rundown Builder | Susun daftar lagu ibadah lalu ekspor ke format WhatsApp lewat clipboard |
| Sinkronisasi Rilis | `release.js` menarik metadata rilis dari GitHub Releases API dan memverifikasi SHA-256 |
| Pusat Unduhan | Tautan release, installer `Banklycs-Setup-2.10.0.exe`, dan aset database |
| Panduan & FAQ | Langkah penggunaan untuk operator proyektor, kompatibilitas Windows 10/11, ProPresenter 7, mode offline |

## Menjalankan lokal

```powershell
python -m http.server 8080
# http://127.0.0.1:8080
```

Atau buka `index.html` langsung di browser. Tidak ada build step dan tidak ada dependency npm.

## Standar desain

Tanpa gradien neon generik, tanpa em dash, angka di halaman diambil ulang dari `banklycs.db` dan aset rilis terbaru sebelum publikasi, seluruh elemen interaktif memakai 5-state contract (`default`, `hover`, `focus-visible`, `active`, `disabled`), kontras WCAG 2.2 AA, dan `tabular-nums` untuk angka katalog.

## Lisensi

MIT, Copyright (c) 2026 Andreas Restuawanta Christwara ([@zzdevxx](https://github.com/zzdevxx)). Lihat [LICENSE](LICENSE).
