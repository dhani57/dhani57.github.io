# Portofolio Web Ramadhani Ahmad

Dokumentasi ringkas struktur aktif situs portofolio statis (`dhani57.github.io`).

## Struktur Direktori

- `index.html` - Halaman utama portofolio (Hero + Watch Film, Pengalaman & Pendidikan, Karya Unggulan, Eksplorasi Marquee, Keahlian, Kontak).
- `.gitignore` - Konfigurasi file lokal yang diabaikan Git (`.agents`, `skills-lock.json`, dan PDF referensi di `docs/`).
- `skills-lock.json` - Lockfile skill lokal.
- `pages/` - Halaman detail studi kasus proyek nyata:
  - `pages/project-koperasi.html` (Koperasi Wira Usaha Tekno FT Unila)
  - `pages/project-mers.html` (MERS RSUD Kotabumi)
  - `pages/project-apotek.html` (Manajemen Apotek B213)
- `css/` - Stylesheet utama (`styles.css`) dan tata letak detail proyek (`project-detail.css`).
- `js/` - Skrip utama (`main.js`): jam WIB, tema gelap/terang, rotasi peran hero, deck keahlian, marquee eksplorasi, dan pemutar Watch Film.
- `assets/` - Foto profil, CV, serta aset gambar proyek.
- `docs/` - Dokumen referensi & catatan (`README.md`, `design.md`, `Poin-Poin Portfolio Web Developer.md`, `Analisis & Panduan Konten Web Portofolio IT.pdf`).

## Keselarasan Peran & Keahlian

Rotasi peran pada bagian Hero (`js/main.js`) selaras dengan 4 kartu keahlian pada bagian `#skills`:

1. `Fullstack Web Developer` - Integrasi aplikasi web end-to-end dengan Laravel, Inertia.js, React, MySQL, dan Python.
2. `Frontend Developer` - Antarmuka interaktif dan responsif dengan React, Tailwind CSS, JavaScript ES6+, serta HTML5/CSS3.
3. `Backend & Database Engineer` - Perancangan arsitektur REST API, RBAC, skema & query MySQL/PostgreSQL, serta olah data batch `.csv` Python.
4. `UI/UX Designer` - Perancangan hierarki visual, wireframe, dan desain sistem komponen dengan Figma.

## Pengalaman & Proyek Aktif

- **Pengalaman Nyata**: Kerja Praktik (KP) di Telkomsel, serta pengembangan sistem informasi untuk Koperasi FT Unila, RSUD Kotabumi, dan Apotek B213.
- **Karya Unggulan & Eksplorasi**: Fokus pada 3 sistem web nyata (`Koperasi Wira Usaha Tekno`, `MERS RSUD Kotabumi`, `Manajemen Apotek B213`) yang seluruh tautan detailnya berada di `pages/`.

## Verifikasi Lokal

```bash
node --check js/main.js
```
