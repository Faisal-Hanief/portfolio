# Latihan 3: Landing Page Portofolio dengan Tailwind CSS

| Identitas | Keterangan             |
| --------- | ---------------------- |
| Nama      | Muhammad Faisal Hanief |
| NPM       | 24312201               |
| Kelas     | IF 24 B                |
| Branch    | `Lat-3_LandingPage`    |

Website portofolio pribadi yang responsif untuk desktop, tablet, dan perangkat mobile, dikembangkan menggunakan Laravel, Vite, dan Tailwind CSS v4.

## Screenshot

| Desktop                                            | Mobile                                           |
| -------------------------------------------------- | ------------------------------------------------ |
| ![Tampilan Desktop](docs/screenshots/desktop.webp) | ![Tampilan Mobile](docs/screenshots/mobile.webp) |

## Komponen Halaman

| Komponen               | Implementasi                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| Navbar                 | Navigasi antarbagian, sticky navbar, dan hamburger menu pada mobile                                             |
| Hero                   | Foto profil, nama, headline, tombol Download CV dan View Projects, serta tautan media sosial                    |
| Skills                 | 15 teknologi dalam kategori Frontend, Backend, Database, dan Tools, dilengkapi ikon                             |
| Projects               | Empat proyek: CleanTrip, Nusantara Journey, GameVault, dan Teknoji, dengan thumbnail serta tata letak responsif |
| Experience & Education | Timeline pendidikan, pengalaman kerja, dan organisasi                                                           |
| Certificates           | Empat sertifikat DQLab                                                                                          |
| Contact                | Form nama, email, subjek, dan pesan dengan validasi serta pengiriman melalui API Laravel                        |
| Footer                 | Informasi hak cipta, navigasi cepat, dan tautan sosial                                                          |

## Teknologi

- Laravel dan PHP
- Tailwind CSS v4
- Vite
- JavaScript
- MySQL
- REST API Laravel

Tailwind CSS diintegrasikan melalui Vite, bukan CDN. Konfigurasi Tailwind v4 berada di `resources/css/app.css`, sedangkan pengaturan Vite berada di `vite.config.js`.

Antarmuka menggunakan breakpoint responsif, struktur HTML semantik, serta warna biru, ungu, dan cyan.

## Fitur Responsif

- Desktop: layout beberapa kolom dan navigasi lengkap.
- Tablet: tata letak menyesuaikan lebar layar.
- Mobile: navigasi hamburger dan susunan konten vertikal.
- Gambar proyek menggunakan format WebP untuk mengurangi ukuran berkas.

## Cara Menjalankan

```bash
composer install
npm install
copy .env.example .env
php artisan key:generate
```

Konfigurasikan database MySQL pada file `.env`, kemudian jalankan:

```bash
php artisan migrate --seed
npm run build
```

Buka website melalui server lokal Laravel atau Laragon.

**Catatan:** Perintah seeding ditujukan untuk database baru yang masih kosong. Jangan menjalankan `migrate:fresh` pada database yang memiliki data penting.

## Dokumentasi

Seluruh screenshot disimpan pada folder `docs/screenshots/`.

Kode sumber dan riwayat pengembangan tersedia dalam repositori yang sama, menggunakan branch terpisah untuk setiap latihan.
