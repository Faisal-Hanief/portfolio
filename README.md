# Portfolio REST API: Latihan 5a (GET Endpoints)

|             |                        |
| ----------- | ---------------------- |
| Nama        | Muhammad Faisal Hanief |
| NPM         | 24312201               |
| Kelas       | IF 24 B                |
| Mata Kuliah | Pemrograman Web 2      |
| Branch      | `Lat-5a_RestAPI_GET`   |

API publik (read-only) untuk website portofolio pribadi, dibangun dengan Laravel 12 dan MySQL.
Semua endpoint berada di bawah `/api/portfolio` dan dilayani oleh satu `PortfolioController`.

## Endpoint

| Method | URL                              | Keterangan                                                  |
| ------ | -------------------------------- | ----------------------------------------------------------- |
| GET    | `/api/portfolio/profile`         | Profil pemilik. 404 jika data profil belum ada.             |
| GET    | `/api/portfolio/skills`          | Semua skill, diurutkan per kategori lalu nama.              |
| GET    | `/api/portfolio/projects`        | Semua proyek beserta skill-nya (eager loading).             |
| GET    | `/api/portfolio/projects/{slug}` | Detail satu proyek. 404 jika slug tidak ada.                |
| GET    | `/api/portfolio/experiences`     | Pendidikan, organisasi, dan pengalaman kerja, terbaru dulu. |
| GET    | `/api/portfolio/certificates`    | Sertifikat, terbaru dulu.                                   |

Format respons sukses:

```json
{ "status": "success", "message": "...", "data": ... }
```

Format respons 404:

```json
{ "status": "error", "message": "Project not found.", "data": null }
```

Catatan desain:

- Field `created_at` dan `updated_at` tidak ditampilkan.
- Email dan nomor telepon sengaja **tidak** ditampilkan di API publik agar tidak mudah dikumpulkan bot spam. Kontak tetap bisa dilakukan lewat formulir di website.
- Nama kolom database dipetakan ke nama kunci respons: `full_name` menjadi `name`, `headline` menjadi `title`, `photo_url` menjadi `avatar_url`, `github_url` (proyek) menjadi `repo_url`, dan `icon` menjadi `icon_class`.

## Apa itu N+1 Query Problem?

N+1 terjadi saat kita mengambil daftar data (1 query), lalu untuk setiap barisnya Laravel menjalankan
satu query tambahan untuk mengambil relasinya (N query). Contoh: ada 4 proyek dan masing-masing punya
skill. Tanpa `with()`, Laravel menjalankan 1 query untuk proyek, lalu 4 query lagi untuk skill, total 5.
Kalau proyeknya 100, totalnya 101 query dan API menjadi lambat.

Solusinya adalah eager loading: `Project::with('skills')`. Laravel mengambil semua proyek dalam 1 query,
lalu semua skill yang dibutuhkan dalam 1 query lagi, sehingga totalnya selalu 2 query berapa pun jumlah proyeknya.
Pada API ini `with('skills')` dipakai di method `projects()` dan `projectDetail()`.

## Perbedaan Routing API: Laravel 10 vs Laravel 11/12

- **Laravel 10**: `routes/api.php` sudah ada sejak project dibuat. `RouteServiceProvider` otomatis memuatnya
  dengan prefix `/api` dan middleware group `api`. Tidak ada langkah tambahan.
- **Laravel 11 dan 12**: kerangka project dibuat lebih ramping, dan `routes/api.php` **tidak ada** secara default.
  Kita harus menjalankan `php artisan install:api`, yang membuat file `routes/api.php`, memasang Laravel Sanctum,
  dan mendaftarkan `api: __DIR__.'/../routes/api.php'` pada `withRouting()` di `bootstrap/app.php`.
  `RouteServiceProvider` sudah tidak dipakai lagi.

Project ini memakai Laravel 12, sehingga `install:api` sudah dijalankan.

## Hasil Pengujian (Postman)

### GET /api/portfolio/profile: 200 OK

![profile](docs/screenshots/lat5a-profile.png)

### GET /api/portfolio/skills: 200 OK

![skills](docs/screenshots/lat5a-skills.png)

### GET /api/portfolio/projects: 200 OK

![projects](docs/screenshots/lat5a-projects.png)

### GET /api/portfolio/projects/cleantrip: 200 OK

![project detail](docs/screenshots/lat5a-project-detail.png)

### GET /api/portfolio/experiences: 200 OK

![experiences](docs/screenshots/lat5a-experiences.png)

### GET /api/portfolio/certificates: 200 OK

![certificates](docs/screenshots/lat5a-certificates.png)

### GET /api/portfolio/projects/slug-tidak-ada: 404 Not Found

![404](docs/screenshots/lat5a-404.png)

## Menjalankan Project

```bash
composer install
cp .env.example .env
php artisan key:generate
# atur DB_* di .env, lalu:
php artisan migrate --seed
php artisan serve
```
