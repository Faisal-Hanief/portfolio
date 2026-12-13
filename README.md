# Portfolio Website — Laravel REST API dan Admin Dashboard

| Identitas   | Keterangan                                                |
| ----------- | --------------------------------------------------------- |
| Nama        | Muhammad Faisal Hanief                                    |
| NPM         | 24312201                                                  |
| Kelas       | IF 24 B                                                   |
| Mata Kuliah | Pemrograman Web II                                        |
| Branch      | `Lat-8_Deployment` (melanjutkan Latihan 5a, 5b, 6, dan 7) |

## Demo Online

| Item        | Keterangan                                                           |
| ----------- | -------------------------------------------------------------------- |
| URL Live    | https://faisal-portfolio-d7953.containers.snapdeploy.app             |
| Hosting     | SnapDeploy (paket gratis) — status **Active**                        |
| Branch      | `Lat-8_Deployment`                                                   |
| Database    | TiDB Cloud Starter (remote, kompatibel MySQL)                        |
| Login Admin | https://faisal-portfolio-d7953.containers.snapdeploy.app/admin/login |
| Akun Demo   | `admin@demo.com` / `asdf1234` (read-only)                            |

> **Catatan:** paket gratis menidurkan container setelah 15 menit tanpa trafik. Kunjungan pertama setelah idle dapat membutuhkan sekitar 60–90 detik untuk membangunkan container; permintaan berikutnya berjalan cepat.
>
> Akun demo bersifat **read-only**: dashboard admin dapat dilihat, tetapi aksi tambah, ubah, hapus, Trash, dan Messages dinonaktifkan.

## Deskripsi Proyek

Proyek ini merupakan pengembangan REST API untuk website portofolio pribadi menggunakan **Laravel 12 dan MySQL**.

Pada Latihan 5a, REST API digunakan untuk mengambil informasi profil, keterampilan, proyek, pengalaman, dan sertifikat melalui metode GET.

Pada Latihan 5b, API dikembangkan dengan menambahkan metode POST untuk menerima dan menyimpan pesan pengunjung ke database.

Seluruh endpoint latihan berada di bawah prefix `/api/portfolio` dan ditangani oleh `PortfolioController`.

## Daftar Endpoint

| Method | Endpoint                         | Keterangan                                                 |
| ------ | -------------------------------- | ---------------------------------------------------------- |
| GET    | `/api/portfolio/profile`         | Mengambil profil pemilik portofolio                        |
| GET    | `/api/portfolio/skills`          | Mengambil seluruh keterampilan                             |
| GET    | `/api/portfolio/projects`        | Mengambil seluruh proyek beserta relasi keterampilan       |
| GET    | `/api/portfolio/projects/{slug}` | Mengambil detail proyek berdasarkan slug                   |
| GET    | `/api/portfolio/experiences`     | Mengambil pengalaman dan pendidikan                        |
| GET    | `/api/portfolio/certificates`    | Mengambil daftar sertifikat                                |
| POST   | `/api/portfolio/messages`        | Mengirim pesan kontak, maksimal 5 request per menit per IP |

Endpoint publik ini dapat diakses tanpa autentikasi.

# Latihan 5a — REST API GET

## Implementasi GET

Enam endpoint GET digunakan untuk menyediakan data portofolio dalam format JSON.

Data diambil menggunakan Eloquent ORM dan diurutkan sesuai kebutuhan. Untuk proyek, relasi keterampilan diambil menggunakan eager loading.

Seluruh respons berhasil memiliki tiga komponen utama:

```json
{
    "status": "success",
    "message": "Projects retrieved successfully.",
    "data": []
}
```

Apabila proyek tidak ditemukan, API menghasilkan respons HTTP 404:

```json
{
    "status": "error",
    "message": "Project not found.",
    "data": null
}
```

Field `created_at` dan `updated_at` tidak ditampilkan pada respons GET.

### Pemetaan Atribut Database

Beberapa nama kolom database berbeda dari nama atribut yang digunakan dalam respons API.

| Kolom Database           | Atribut API  |
| ------------------------ | ------------ |
| `full_name`              | `name`       |
| `headline`               | `title`      |
| `photo_url`              | `avatar_url` |
| `github_url` pada proyek | `repo_url`   |
| `icon`                   | `icon_class` |

Pemetaan ini dilakukan di controller tanpa mengubah struktur database.

Email dan nomor telepon pemilik tidak ditampilkan melalui endpoint profil publik untuk mengurangi paparan informasi kontak terhadap pengumpulan otomatis oleh bot. Pengunjung tetap dapat menghubungi pemilik melalui formulir kontak pada website.

## N+1 Query Problem

N+1 Query Problem terjadi ketika aplikasi mengambil daftar data menggunakan satu query, kemudian menjalankan query tambahan untuk mengambil relasi setiap data.

Sebagai contoh, apabila terdapat empat proyek, Laravel dapat menjalankan satu query untuk mengambil proyek dan empat query tambahan untuk mengambil keterampilan masing-masing proyek.

Akibatnya, semakin banyak proyek yang ditampilkan, semakin banyak query yang dijalankan.

Untuk mengatasi masalah tersebut, digunakan **eager loading**:

```php
$projects = Project::with('skills')->get();
```

Dengan pendekatan ini, Laravel dapat mengambil seluruh proyek melalui satu query utama dan keterampilan terkait melalui satu query tambahan.

Cara tersebut lebih efisien dibandingkan mengambil relasi proyek satu per satu. Pada aplikasi ini, eager loading digunakan dalam method `projects()` dan `projectDetail()`.

## Perbedaan Routing API Laravel 10 dan Laravel 11/12

Pada **Laravel 10**, file `routes/api.php` tersedia dalam struktur proyek standar. Route API dimuat melalui `RouteServiceProvider` dengan prefix `/api` dan middleware API.

Pada **Laravel 11 dan Laravel 12**, struktur awal proyek dibuat lebih sederhana. File `routes/api.php` tidak selalu tersedia secara otomatis.

Untuk mengaktifkan API routing pada instalasi standar Laravel 11/12, dapat digunakan perintah:

```bash
php artisan install:api
```

Perintah tersebut menyiapkan dukungan API, termasuk Laravel Sanctum dan pendaftaran route API.

Konfigurasi routing menggunakan `withRouting()` di `bootstrap/app.php`, bukan mekanisme `RouteServiceProvider` bawaan seperti pada Laravel 10.

Proyek portofolio ini menggunakan Laravel 12 dengan route API yang sudah dikonfigurasi.

## Hasil Pengujian Latihan 5a

Pengujian dilakukan melalui Postman menggunakan metode GET tanpa autentikasi.

### 1. GET Profile — 200 OK

`GET /api/portfolio/profile`

![Pengujian GET Profile](docs/screenshots/lat5a-profile.png)

### 2. GET Skills — 200 OK

`GET /api/portfolio/skills`

![Pengujian GET Skills](docs/screenshots/lat5a-skills.png)

### 3. GET Projects — 200 OK

`GET /api/portfolio/projects`

Endpoint mengembalikan empat proyek: CleanTrip, Nusantara Journey, GameVault, dan Teknoji.

![Pengujian GET Projects](docs/screenshots/lat5a-projects.png)

### 4. GET Project Detail — 200 OK

`GET /api/portfolio/projects/cleantrip`

![Pengujian GET Project Detail](docs/screenshots/lat5a-project-detail.png)

### 5. GET Experiences — 200 OK

`GET /api/portfolio/experiences`

![Pengujian GET Experiences](docs/screenshots/lat5a-experiences.png)

### 6. GET Certificates — 200 OK

`GET /api/portfolio/certificates`

![Pengujian GET Certificates](docs/screenshots/lat5a-certificates.png)

### 7. GET Project Not Found — 404

`GET /api/portfolio/projects/slug-tidak-ada`

![Pengujian GET 404](docs/screenshots/lat5a-404.png)

Berdasarkan hasil pengujian Postman, keenam endpoint GET berhasil mengembalikan data, dan endpoint detail proyek menghasilkan HTTP 404 ketika slug tidak ditemukan.

---

# Latihan 5b — REST API POST Messages

## Implementasi POST

Pada Latihan 5b, ditambahkan endpoint:

`POST /api/portfolio/messages`

Endpoint ini digunakan untuk menerima pesan kontak dari pengunjung, memvalidasi input, dan menyimpannya ke tabel `messages` pada database MySQL.

Validasi dilakukan menggunakan `StoreMessageRequest`, sedangkan penyimpanan dilakukan melalui model `Message`.

## Format Request JSON

Contoh data pengiriman:

```json
{
    "sender_name": "Budi Santoso",
    "sender_email": "budi.santoso@gmail.com",
    "subject": "Tawaran magang",
    "body": "Halo Faisal, kami tertarik dengan portofolio kamu untuk posisi magang web developer."
}
```

## Aturan Validasi

| Field          | Aturan                                                                          |
| -------------- | ------------------------------------------------------------------------------- |
| `sender_name`  | Wajib, string, minimal 3 dan maksimal 100 karakter                              |
| `sender_email` | Wajib, format email valid dengan pemeriksaan RFC dan DNS, maksimal 255 karakter |
| `subject`      | Wajib, string, minimal 3 dan maksimal 150 karakter                              |
| `body`         | Wajib, string, minimal 10 dan maksimal 2000 karakter                            |

Pesan kesalahan validasi disediakan dalam bahasa Indonesia.

Apabila pengiriman tidak memenuhi aturan, API menghasilkan HTTP `422 Unprocessable Entity` dengan rincian kesalahan pada objek `errors`.

## Format Respons POST

### 201 Created

Jika pesan berhasil disimpan, API mengembalikan status HTTP 201 dengan format:

```json
{
    "status": "success",
    "message": "Pesan Anda berhasil dikirim! Terima kasih telah menghubungi saya.",
    "data": {
        "id": 3,
        "sender_name": "Budi Santoso",
        "sender_email": "budi.santoso@gmail.com",
        "subject": "Tawaran magang",
        "body": "Halo Faisal, kami tertarik dengan portofolio kamu untuk posisi magang web developer.",
        "created_at": "4 Desember 2026, 15:12"
    }
}
```

Respons tersebut merupakan contoh hasil pengujian lokal. Waktu pembuatan diformat menggunakan zona waktu `Asia/Jakarta` dan bahasa Indonesia.

### 422 Unprocessable Entity

Jika data tidak valid, API mengembalikan struktur:

```json
{
    "status": "error",
    "message": "Validasi data gagal. Silakan periksa kembali form isian Anda.",
    "errors": {
        "sender_name": ["Nama pengirim minimal terdiri dari 3 karakter."],
        "sender_email": ["Format alamat email tidak valid."],
        "subject": ["Subjek pesan wajib diisi."],
        "body": [
            "Isi pesan terlalu pendek, minimal 10 karakter agar maksud pesan jelas."
        ]
    }
}
```

Respons validasi dibuat menggunakan method `failedValidation()` pada `StoreMessageRequest`, sehingga tetap menggunakan JSON meskipun klien tidak mengirim header `Accept: application/json`.

### 429 Too Many Requests

Endpoint POST menggunakan middleware:

```php
->middleware('throttle:5,1');
```

Konfigurasi ini membatasi pengiriman menjadi maksimal lima request per menit berdasarkan identitas pembatasan request dari middleware, yang pada penggunaan publik tanpa autentikasi umumnya menggunakan alamat IP.

Apabila batas terlampaui, server akan menolak request berikutnya dengan HTTP 429.

Middleware sudah terverifikasi melalui `php artisan route:list -v`, tetapi pengujian langsung HTTP 429 belum didokumentasikan.

## Keamanan Endpoint POST

Keamanan pengiriman pesan diterapkan melalui beberapa mekanisme:

1. **Form Request Validation** — `StoreMessageRequest` memeriksa seluruh input sebelum data diproses oleh controller.
2. **Sanitasi input** — `strip_tags()` digunakan untuk menghapus tag HTML pada nama, subjek, dan isi pesan, sedangkan email diproses menggunakan `FILTER_SANITIZE_EMAIL`.
3. **Rate Limiting** — Middleware `throttle:5,1` membatasi jumlah pengiriman untuk mengurangi spam.
4. **Mass Assignment Protection** — Model `Message` membatasi `$fillable` pada `sender_name`, `sender_email`, `subject`, dan `body`.
5. **Status pesan** — Kolom `is_read` tidak diisi dari request publik dan menggunakan nilai bawaan `false`.

Penggunaan `strip_tags()` bukan perlindungan XSS yang lengkap. Ketika pesan ditampilkan kembali dalam website atau dashboard admin, output tetap perlu menggunakan escaping yang aman.

## Hasil Pengujian Latihan 5b

### 1. Validasi Gagal — HTTP 422

Pengujian menggunakan data tidak valid untuk memastikan semua field divalidasi dan menghasilkan pesan kesalahan dalam bahasa Indonesia.

![Pengujian POST 422](docs/screenshots/lat5b-422.png)

### 2. Pengiriman Berhasil — HTTP 201

Pengujian menggunakan data valid dan menghasilkan respons `201 Created` yang mengembalikan informasi pesan yang tersimpan.

![Pengujian POST 201](docs/screenshots/lat5b-201.png)

### 3. Verifikasi Database MySQL

Hasil pengujian diperiksa melalui HeidiSQL pada tabel `messages`.

Data pesan berhasil tersimpan dengan `sender_name` Budi Santoso, subjek Tawaran magang, dan nilai `is_read = 0`.

![Verifikasi Database Messages](docs/screenshots/lat5b-db.png)

## Latihan 6: Integrasi Frontend dengan Fetch API

Website portofolio sekarang mengambil datanya langsung dari REST API buatan sendiri (Latihan 5a dan 5b)
memakai `fetch()` dan `async/await`, tanpa reload halaman.

### Endpoint yang dikonsumsi

| Bagian               | Request                                          | Keterangan                                                    |
| -------------------- | ------------------------------------------------ | ------------------------------------------------------------- |
| Skills               | `GET /api/portfolio/skills`                      | Dikelompokkan per kategori di JavaScript, dengan badge level. |
| Projects             | `GET /api/portfolio/projects`                    | Thumbnail, chip skill, tombol GitHub dan Demo.                |
| Experience           | `GET /api/portfolio/experiences`                 | Timeline pendidikan, organisasi, dan kerja.                   |
| Certificates         | `GET /api/portfolio/certificates`                | Judul, penerbit, dan tahun.                                   |
| Contact form         | `POST /api/portfolio/messages`                   | Dikirim lewat `fetch()` tanpa reload.                         |
| GitHub stats (bonus) | `GET https://api.github.com/users/Faisal-Hanief` | Avatar, jumlah repo publik, dan followers di footer.          |

### Alur tampilan data

Setiap section memakai tiga state yang bergantian: **loading**, **ready**, dan **error**.

1. **Loading:** kerangka abu-abu (skeleton) berdenyut dengan kelas Tailwind `animate-pulse` selama data diambil.
2. **Ready:** kartu dibuat dari JSON memakai `createElement` dan `textContent`, sehingga teks dari API tidak pernah
   dibaca sebagai HTML (aman dari XSS).
3. **Error:** pesan ramah dan tombol _Try again_ jika request gagal atau data kosong.

### Badge level skill

API menyediakan atribut `level` untuk setiap skill. Frontend menampilkan badge Beginner, Intermediate, atau Advanced dengan indikator tiga batang.

Skill dikelompokkan berdasarkan kategori Frontend, Backend, Database, dan Tools menggunakan desain _Compact Category Grid_ yang responsif.

Pembagian level saat ini:

- **Beginner:** JavaScript, MySQL, dan Figma.
- **Intermediate:** 12 skill lainnya.
- **Advanced:** Belum ada.

Level dikelola melalui `SkillLevelSeeder` dan dapat diperbarui seiring perkembangan kemampuan.

Atribut `level` digunakan untuk mengikuti struktur database Latihan 4b, meskipun panduan menggunakan nama `tingkat_keahlian`.

### Formulir kontak

- Tombol dikunci dan menampilkan spinner selama request berjalan, sehingga pesan tidak terkirim dua kali.
- **201 Created:** toast hijau "Message sent" dan formulir dikosongkan.
- **422 Unprocessable Entity:** pesan error dari server (Bahasa Indonesia) tampil tepat di bawah kolom yang salah,
  ditambah toast merah. Atribut `novalidate` dipasang agar validasi dilakukan oleh server, bukan pop-up browser.
- **429 Too Many Requests:** toast peringatan agar menunggu satu menit.
- Gagal terhubung ke server: toast error.

### Fitur tambahan

- **Fallback gambar proyek:** jika thumbnail gagal dimuat (`onerror`), kartu menampilkan placeholder gradient.
- **GitHub stats:** pil kecil di footer. Jika GitHub tidak bisa dijangkau atau kena batas request, pil tidak ditampilkan
  dan halaman tetap normal.

### Hasil pengujian

**Skeleton loading** (throttling jaringan diperlambat):

![skeleton](docs/screenshots/lat6-skeleton.png)

**Skills dengan badge level:**

![skills](docs/screenshots/lat6-skills.png)

**Projects dengan thumbnail dan chip skill:**

![projects](docs/screenshots/lat6-projects.png)

**Validasi 422 tampil inline di bawah kolom:**

![422](docs/screenshots/lat6-422.png)

**Pengiriman berhasil (201) dengan toast:**

![201 toast](docs/screenshots/lat6-201-toast.png)

**GitHub stats di footer:**

![github](docs/screenshots/lat6-github.png)

## Hasil Akhir Pengujian

| Pengujian                             | HTTP | Hasil           |
| ------------------------------------- | ---- | --------------- |
| GET Profile                           | 200  | Berhasil        |
| GET Skills                            | 200  | Berhasil        |
| GET Projects                          | 200  | Berhasil        |
| GET Project Detail                    | 200  | Berhasil        |
| GET Experiences                       | 200  | Berhasil        |
| GET Certificates                      | 200  | Berhasil        |
| GET Project Tidak Ditemukan           | 404  | Berhasil        |
| POST Data Tidak Valid                 | 422  | Berhasil        |
| POST Data Valid                       | 201  | Berhasil        |
| Verifikasi data pada tabel `messages` | —    | Berhasil        |
| Pengujian langsung rate limit         | 429  | Belum dilakukan |

## Menjalankan Project

### Persyaratan

- PHP dan Composer
- Laravel 12
- MySQL
- Node.js dan npm
- Laragon atau lingkungan lokal yang mendukung Laravel

### Instalasi

Clone repository dan masuk ke direktori proyek:

```bash
git clone https://github.com/Faisal-Hanief/portfolio.git
cd portfolio
git switch Lat-5b_RestAPI_POST
```

Instal dependensi:

```bash
composer install
npm install
```

Buat konfigurasi lingkungan:

```cmd
copy .env.example .env
php artisan key:generate
```

Sesuaikan konfigurasi `DB_*` pada file `.env`, kemudian jalankan migrasi dan seeder pada database baru:

```bash
php artisan migrate --seed
```

Bangun aset frontend:

```bash
npm run build
```

Jalankan Laravel:

```bash
php artisan serve
```

API dapat diakses melalui:

`http://127.0.0.1:8000/api/portfolio/projects`

Untuk pengujian endpoint POST, gunakan Postman dengan metode POST dan Body berformat JSON.

**Catatan:** Jangan menjalankan `migrate:fresh` pada database yang memiliki data penting. File `.env` berisi konfigurasi lokal dan tidak boleh diunggah ke GitHub.

## Kesimpulan

Latihan 5a berhasil mengimplementasikan enam endpoint GET untuk menyediakan data portofolio dalam format JSON, termasuk eager loading dan penanganan data proyek yang tidak ditemukan.

Latihan 5b berhasil menambahkan endpoint POST untuk menerima pesan pengunjung dengan validasi, sanitasi input, pembatasan request, serta penyimpanan ke MySQL.

Pengujian melalui Postman dan verifikasi database telah menunjukkan bahwa respons HTTP 200, 201, 404, dan 422 berjalan sesuai skenario yang diuji.

Pengujian langsung respons 429 serta pengujian otomatis tambahan masih dapat dilakukan sebagai pengembangan berikutnya.

## Latihan 7 — Admin CRUD Dashboard

### Deskripsi

Pada Latihan 7, website portofolio dikembangkan dengan menambahkan dashboard admin untuk mengelola proyek dan pesan pengunjung.

Autentikasi menggunakan Laravel Sanctum dengan Bearer Token yang berlaku selama satu hari. Endpoint admin dilindungi middleware autentikasi dan pembatasan akses.

### Fitur Utama

- Login dan Logout administrator.
- Menampilkan daftar proyek aktif.
- Menambahkan dan mengubah proyek.
- Menghapus proyek sementara menggunakan Soft Delete.
- Mengembalikan proyek melalui fitur Restore.
- Menampilkan pesan pengunjung dan mengubah statusnya menjadi Read.
- Validasi formulir dengan pesan kesalahan pada masing-masing kolom.
- Pemilihan keterampilan dan pratinjau thumbnail.
- Notifikasi Toast untuk memberikan umpan balik.
- Dashboard responsif untuk desktop dan mobile.

### Akun Demo Read-only

Aplikasi menyediakan akun demo khusus untuk kebutuhan pengujian dan penilaian.

| Konfigurasi   | Keterangan                                  |
| ------------- | ------------------------------------------- |
| Email         | `admin@demo.com`                            |
| Password      | Dikonfigurasi melalui `DEMO_ADMIN_PASSWORD` |
| Status bawaan | Nonaktif                                    |
| Akses         | Hanya melihat proyek aktif                  |

Akun demo diaktifkan menggunakan `ENABLE_DEMO_ACCOUNT=true`. Pembatasan akses dilakukan melalui middleware Laravel, sedangkan dashboard menampilkan banner read-only dan menyembunyikan tombol pengelolaan.

Pada deployment Latihan 8, variabel `ENABLE_DEMO_ACCOUNT=true` diatur di dashboard hosting selama masa penilaian, sehingga akun demo dapat dipakai langsung dari URL live.

Password akun administrator asli tidak dicantumkan dalam repository.

### Halaman Admin

| URL                | Fungsi                                  |
| ------------------ | --------------------------------------- |
| `/admin/login`     | Halaman autentikasi                     |
| `/admin/dashboard` | Dashboard Projects, Trash, dan Messages |

Informasi sesi frontend disimpan pada Local Storage dengan key `admin_token`, `admin_name`, dan `admin_is_demo`.

Status `admin_is_demo` hanya digunakan untuk mengatur antarmuka. Otorisasi tetap dilakukan oleh server.

### Endpoint API

| Method | Endpoint                           | Fungsi                      |
| ------ | ---------------------------------- | --------------------------- |
| POST   | `/api/login`                       | Login dan penerbitan token  |
| POST   | `/api/logout`                      | Logout dan pencabutan token |
| GET    | `/api/admin/projects`              | Daftar proyek aktif         |
| POST   | `/api/admin/projects`              | Menambahkan proyek          |
| PUT    | `/api/admin/projects/{id}`         | Memperbarui proyek          |
| DELETE | `/api/admin/projects/{id}`         | Soft Delete proyek          |
| GET    | `/api/admin/projects/trashed`      | Daftar proyek di Trash      |
| POST   | `/api/admin/projects/{id}/restore` | Restore proyek              |
| GET    | `/api/admin/messages`              | Daftar pesan pengunjung     |
| PATCH  | `/api/admin/messages/{id}/read`    | Tandai pesan sebagai dibaca |

Endpoint admin yang dilindungi Laravel Sanctum membutuhkan header `Authorization: Bearer <token>`. Permintaan tanpa autentikasi akan ditolak dengan HTTP 401, sedangkan operasi tanpa izin menghasilkan HTTP 403.

Endpoint login bersifat publik dan tidak membutuhkan Bearer Token.

### Keputusan Teknis

- Laravel Sanctum digunakan untuk autentikasi berbasis token.
- `AdminProjectController` menangani operasi CRUD proyek.
- `AdminProjectResource` menyajikan data proyek untuk dashboard.
- Soft Delete menggunakan kolom `deleted_at`.
- Middleware `EnsureDemoAccountEnabled` dan `EnsureAdminWriteAccess` membatasi akses akun demo.
- Teks dari API ditampilkan menggunakan `textContent` untuk mengurangi risiko XSS dari konten dinamis.
- Token autentikasi disimpan di Local Storage untuk kebutuhan implementasi latihan.

### Hasil Pengujian

| Pengujian                       | Hasil |
| ------------------------------- | ----- |
| Login admin asli                | PASS  |
| Menampilkan empat proyek        | PASS  |
| Create dan Edit Project         | PASS  |
| Validasi 422                    | PASS  |
| Preview thumbnail               | PASS  |
| Soft Delete dan Restore         | PASS  |
| Pengelolaan Messages            | PASS  |
| Mark as read                    | PASS  |
| Logout dan redirect tanpa token | PASS  |
| Tampilan responsif mobile       | PASS  |
| Pembatasan akun demo            | PASS  |
| Build Vite                      | PASS  |

Proyek sementara yang digunakan selama pengujian telah dihapus secara permanen. Empat proyek asli tetap tersedia.

### Dokumentasi Screenshot

**Halaman Login**

![Login Admin](docs/screenshots/lat7-login.png)

**Penyimpanan Sesi**

![Local Storage](docs/screenshots/lat7-localstorage.png)

**Dashboard Admin**

![Dashboard](docs/screenshots/lat7-dashboard.png)

**Modal Tambah Proyek dan Preview Thumbnail**

![Modal Project](docs/screenshots/lat7-modal.png)

**Modal Konfirmasi Delete**

![Konfirmasi Delete](docs/screenshots/lat7-delete.png)

**Notifikasi Toast**

![Toast](docs/screenshots/lat7-toast.png)

**Trash dan Restore**

![Trash](docs/screenshots/lat7-trash.png)

### Kesimpulan

Latihan 7 berhasil mengimplementasikan dashboard administrasi proyek berbasis Laravel Sanctum. Fitur utama telah diuji melalui browser dan API, termasuk operasi CRUD, pengelolaan pesan, pembatasan akun demo, serta penanganan autentikasi.

Implementasi telah disimpan pada branch `Lat-7_AdminCRUD` di repository GitHub.

## Latihan 8 — Deployment

### Deskripsi

Pada Latihan 8, website portofolio dipublikasikan ke cloud sehingga dapat diakses publik melalui HTTPS dan terhubung ke database MySQL-compatible di cloud, bukan database lokal.

### Ringkasan Deployment

| Komponen | Keterangan                                                                         |
| -------- | ---------------------------------------------------------------------------------- |
| Hosting  | SnapDeploy, paket gratis (container Docker)                                        |
| Runtime  | PHP 8.4 + Apache; build Docker dua tahap (Node 24 untuk aset Vite, lalu image PHP) |
| Database | TiDB Cloud Starter, kompatibel MySQL, koneksi TLS (port 4000)                      |
| HTTPS    | Disediakan platform hosting                                                        |
| Branch   | `Lat-8_Deployment`                                                                 |
| URL Live | https://faisal-portfolio-d7953.containers.snapdeploy.app                           |

Alur permintaan:

```text
Browser --HTTPS--> edge SnapDeploy --> container (Apache + Laravel) --TLS--> TiDB Cloud
```

### Pemilihan Platform

Layanan dipilih dengan syarat **gratis tanpa kartu kredit**. Render meminta verifikasi kartu, Fly.io tidak lagi memiliki paket gratis, dan paket MySQL gratis Aiven sudah dihentikan. SnapDeploy (hosting) dan TiDB Cloud Starter (database) memenuhi syarat tersebut.

### Konfigurasi Produksi

Seluruh variabel diatur di dashboard hosting. Nilai rahasia tidak pernah disimpan di repository.

| Variabel                     | Nilai / Keterangan                                              |
| ---------------------------- | --------------------------------------------------------------- |
| `APP_ENV`                    | `production`                                                    |
| `APP_DEBUG`                  | `false`                                                         |
| `APP_URL`                    | URL live (juga menjadi satu-satunya origin yang diizinkan CORS) |
| `APP_KEY`                    | Dibuat khusus produksi, diisi di dashboard hosting              |
| `DB_CONNECTION`              | `mysql`                                                         |
| `DB_HOST`, `DB_PORT`         | Host TiDB Cloud, port `4000`                                    |
| `DB_USERNAME`, `DB_PASSWORD` | Kredensial TiDB, diisi di dashboard hosting                     |
| `MYSQL_ATTR_SSL_CA`          | `/etc/ssl/certs/ca-certificates.crt` (TiDB mewajibkan TLS)      |
| `SESSION_DRIVER`             | `cookie`                                                        |
| `CACHE_STORE`                | `database`                                                      |
| `LOG_CHANNEL`                | `stderr` (log tampil di panel Logs hosting)                     |
| `ENABLE_DEMO_ACCOUNT`        | `true` selama masa penilaian                                    |

Variabel untuk layanan yang tidak dipakai (Redis, Memcached, S3) diisi nilai pengganti karena platform mewajibkan semua variabel dari `.env.example` terisi. Aplikasi tidak menggunakan layanan tersebut.

Database produksi diisi dari komputer lokal dengan `php artisan migrate --seed --force --env=tidb`. File `.env.tidb` berisi kredensial, tidak pernah di-commit, dan dikecualikan oleh `.gitignore` serta `.dockerignore`.

### Pengerasan Keamanan

- `APP_DEBUG=false`, sehingga error tidak menampilkan stack trace kepada pengunjung.
- Document root Apache adalah `public/`, sehingga `/.env` tidak dapat dijangkau (hasil: 404).
- File `.env` dan `.env.*` tidak masuk ke repository maupun image Docker.
- CORS tidak memakai `*`; `allowed_origins` hanya berisi `APP_URL` (`config/cors.php`). Pengujian lintas-origin secara langsung belum dilakukan.
- `URL::forceScheme('https')` pada production dan `trustProxies` agar HTTPS serta IP klien terbaca benar di belakang proxy hosting (penting untuk `throttle`).
- Cache konfigurasi, route, dan view dibangun saat container mulai (`docker/entrypoint.sh`), setelah variabel lingkungan tersedia.
- Aset frontend dibangun untuk produksi (`npm run build`) di dalam image Docker.

### Optimasi Performa

Pengukuran awal menunjukkan waktu respons server (TTFB) sekitar 2,5 detik, sedangkan halaman `/up` yang tidak memakai database hanya sekitar 0,6 detik. Selisihnya berasal dari koneksi ke database remote.

Perbaikan yang dilakukan:

1. Profil di beranda disimpan di cache file selama 10 menit (`Cache::store('file')->remember(...)` pada `HomeController`), sehingga sebagian besar permintaan tidak menyentuh database.
2. Google Fonts dimuat tanpa memblokir render (`media="print"` dengan `onload`).

Hasilnya TTFB beranda turun menjadi sekitar 0,9 detik.

### Hasil Lighthouse (Mobile)

| Alat                               | Performance | Accessibility | Best Practices | SEO |
| ---------------------------------- | ----------- | ------------- | -------------- | --- |
| Chrome DevTools (sebelum optimasi) | 84–87       | 92            | 81             | 66  |
| Chrome DevTools (iPhone 16)        | 92–93       | 92            | 81\*           | 66  |
| PageSpeed Insights                 | 98          | 92            | 100            | 66  |

\* Pada pengukuran DevTools lokal, Best Practices turun karena satu peringatan API usang (`StorageType.persistent`) yang berasal dari skrip yang disisipkan jaringan edge penyedia hosting (`/cdn-cgi/challenge-platform/`), bukan dari kode aplikasi. PageSpeed Insights, yang menguji dari server Google, melaporkan 100. Temuan keamanan lain pada laporan (CSP, HSTS, COOP) berstatus _Unscored_ dan tidak memengaruhi skor.

### Hasil Pengujian Produksi

| Pengujian                                                                | Hasil |
| ------------------------------------------------------------------------ | ----- |
| Beranda tampil lengkap dengan CSS, 4 proyek, dan 15 teknologi dari TiDB  | PASS  |
| Halaman dimuat melalui HTTPS (audit _Uses HTTPS_ lulus)                  | PASS  |
| Formulir kontak menyimpan pesan, tampil di tab Messages admin            | PASS  |
| Login admin asli, tombol pengelolaan proyek tampil                       | PASS  |
| Login akun demo, banner read-only tampil, tombol pengelolaan tersembunyi | PASS  |
| `/.env` menghasilkan 404                                                 | PASS  |
| Rute yang tidak ada menghasilkan 404 bersih tanpa stack trace            | PASS  |
| `/api/projects` menghasilkan JSON empat proyek                           | PASS  |
| `/up` menghasilkan "Application up"                                      | PASS  |

### Kendala dan Solusi

| Kendala                                                                             | Solusi                                                                                  |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Paket gratis hanya mengizinkan Dockerfile dengan maksimal 2 tahap build             | Tahap `vendor` digabung ke tahap runtime; Composer disalin dari image `composer:2`.     |
| Platform mendeteksi proyek sebagai Node.js karena ada `package.json`                | `Dockerfile Path` diisi eksplisit dan _Start Command_ diatur `sh docker/entrypoint.sh`. |
| Apache mengabaikan `public/.htaccess` secara bawaan                                 | `AllowOverride All` ditulis saat container mulai pada `docker/entrypoint.sh`.           |
| Platform menolak deploy karena `REDIS_HOST` dan `MEMCACHED_HOST` bernilai localhost | Diganti nama host pengganti, karena aplikasi tidak memakai Redis maupun Memcached.      |
| Halaman utama error 500 setelah container berjalan                                  | Variabel `DB_CONNECTION` belum terbaca sehingga Laravel memakai SQLite; diatur `mysql`. |
| MySQL gratis Aiven sudah dihentikan                                                 | Database dipindahkan ke TiDB Cloud Starter dengan koneksi TLS.                          |
| TTFB sekitar 2,5 detik                                                              | Cache profil beranda dan font non-blocking (lihat Optimasi Performa).                   |

### Keterbatasan

- Container tidur setelah 15 menit tanpa trafik. Kunjungan pertama setelah idle dapat memakan sekitar 60–90 detik.
- Paket gratis tidak memiliki disk persisten. Data disimpan di TiDB, sedangkan gambar aplikasi dibawa dalam image Docker.
- Paket gratis dibatasi 5 deploy per 12 jam (build gagal ikut dihitung), sehingga Auto Deploy dimatikan dan deploy dipicu secara terkontrol.
- Akun demo bersifat read-only dan diaktifkan melalui `ENABLE_DEMO_ACCOUNT=true` selama masa penilaian.
- Custom domain tidak digunakan karena membutuhkan paket berbayar.

### Dokumentasi Screenshot

**Situs live dengan HTTPS**

![Situs live](docs/screenshots/lat8-live-site.png)

**Dashboard hosting (status, branch, domain)**

![Dashboard hosting](docs/screenshots/lat8-hosting-dashboard.png)

**Pengaturan container (repository, branch `Lat-8_Deployment`, status Active)**

![Pengaturan container](docs/screenshots/lat8-hosting-branch.png)

**`/.env` menghasilkan 404**

![.env 404](docs/screenshots/lat8-env-404.png)

**Lighthouse (PageSpeed Insights, Mobile)**

![Lighthouse](docs/screenshots/lat8-lighthouse.png)

**Lighthouse (Chrome DevTools, iPhone 16)**

![Lighthouse DevTools](docs/screenshots/lat8-lighthouse-devtools.png)

### Kesimpulan

Latihan 8 berhasil mempublikasikan portofolio ke cloud melalui HTTPS dengan database TiDB Cloud, konfigurasi produksi yang aman, dan akun demo read-only untuk penilaian. Skor Lighthouse mobile mencapai Performance 92–98 dan Accessibility 92, dengan Best Practices 100 pada PageSpeed Insights.

Implementasi disimpan pada branch `Lat-8_Deployment` di repository GitHub.
