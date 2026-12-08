# ECOSYSTEM.md | banklycs-download

Portal unduhan publik Banklycs. Menyajikan installer dan database lagu yang diterbitkan repo aplikasi.

Dokumen ini adalah kontrak lintas repo. Setiap angka dan hash di sini diambil dari berkas aktual pada 8 Desember 2026.

---

## 1. Posisi dalam ekosistem

| Repo | Peran | Lokal | Remote |
|:---|:---|:---|:---|
| banklycs | Aplikasi + database + installer (sumber) | `D:\ANDREAS\PERSONAL\banklycs` | [github](https://github.com/zzdevxx/banklycs) |
| **banklycs-download** | Portal unduhan (konsumsi) | `D:\ANDREAS\PERSONAL\banklycs-download` | [github](https://github.com/zzdevxx/banklycs-download) |

Portal live: [https://zzdree.my.id/banklycs/](https://zzdree.my.id/banklycs/)

Sisi aplikasi: [../banklycs/ECOSYSTEM.md](../banklycs/ECOSYSTEM.md)

---

## 2. Berkas yang menjadi kontrak

| Berkas | Peran |
|:---|:---|
| `release.js` | Kontrak rilis: repo, API, fallback tag/versi/aset/ukuran/sha256 |
| `app.js` | Pemuat data rilis dan pengisi elemen halaman |
| `index.html` | Teks publik: angka katalog, ukuran, hash, tautan rilis |
| `tests/` | Pengujian kontrak rilis |

Fallback yang tertanam di `release.js` pada 8 Desember 2026:

| Objek | Tag | Versi | Aset | Ukuran | SHA-256 |
|:---|:---|:---|:---|---:|:---|
| installer | `v2.10` | `2.10.0` | `Banklycs-Setup-2.10.0.exe` | 104.887.715 | `e4ed1bb162eca869d344a957287932ecd61e936c856014f90b9978b94c40b8a9` |
| database | `v2.10` | `2026-12-08T04:20:53Z` | `database_2026-12-08_04-20-53.db` | 110.575.616 | `4cd02867481d44d91ab141a30237a31186330075306fe10b97c639e36fa4e423` |

Alamat layanan yang dipakai portal:

| Layanan | URL |
|:---|:---|
| Rilis terbaru | `https://api.github.com/repos/zzdevxx/banklycs/releases/latest` |
| Rilis database | `https://api.github.com/repos/zzdevxx/banklycs/releases/tags/v2.10` |
| Checksum terbaru | `https://zzdree.my.id/banklycs/sha256` |
| Unduhan langsung | `https://zzdree.my.id/banklycs/download/{aset}?tag={tag}` |

---

## 3. Angka yang wajib cocok dengan repo aplikasi

Sumber kebenaran angka adalah `D:\ANDREAS\PERSONAL\banklycs`, bukan portal ini.

| Angka di portal | Sumber |
|:---|:---|
| 54.204 lagu | `SELECT COUNT(*) FROM songs` |
| 105 MiB | ukuran berkas `database/banklycs.db` |
| 104,89 MB installer | ukuran `desktop/dist/Banklycs-Setup-2.10.0.exe` |
| SHA-256 DB | field `sha256` di `database/db_manifest.json` |
| SHA-256 installer | `release.js` `fallback.sha256` |

---

## 4. Aturan sinkronisasi

1. Portal tidak menentukan versi. Versi datang dari rilis repo `banklycs`.
2. Saat repo aplikasi merilis versi baru: ubah `fallback` di `release.js`, lalu ubah teks versi di `index.html`.
3. Jangan menulis angka yang belum diukur pada sesi yang sama.
4. Format angka Indonesia memakai titik ribuan: `54.204`, bukan `54,204`. Penguji rilis menerima keduanya, tetapi teks publik memakai format Indonesia.
5. Jalankan pengujian setelah mengubah `release.js`:

```powershell
node --test tests
```

---

## 5. Status verifikasi terakhir

| Pemeriksaan | Hasil |
|:---|:---|
| `release.js` fallback installer | cocok dengan `desktop/dist/Banklycs-Setup-2.10.0.exe` |
| `release.js` fallback database | cocok dengan `database/db_manifest.json` |
| Angka katalog di `index.html` | cocok dengan hitungan DB |
| Branch | `main`, upstream `github/main` |
| Remote | `origin`, `codeberg`, `github` |

---

## 6. Bagian lain ekosistem

| Ekosistem | Repo | Dokumen |
|:---|:---|:---|
| Banklycs | banklycs, banklycs-download | dokumen ini |
| Kinglight | kinglight, kinglight-download | [../kinglight/ECOSYSTEM.md](../kinglight/ECOSYSTEM.md) |
| ZZLUXORA (skripsi) | esp32-artnet-dmx, zz-fixture, zzluxora, zzluxora-download, zzluxora-thesis | [../zzluxora/ECOSYSTEM.md](../zzluxora/ECOSYSTEM.md) |
