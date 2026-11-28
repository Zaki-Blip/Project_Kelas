# KaryaKelas

Katalog karya siswa untuk melihat, mencari, dan mencoba proyek kelas. Aplikasi ini juga menyediakan panel pengelola untuk CRUD project, kategori, teknologi, laporan PKL, serta profil kelas, galeri foto siswa, dan Galeri Kelas.

## Fitur

- Landing page publik dengan pratinjau project `PUBLISHED` terbaru.
- Halaman Tentang.
- Login admin (khusus pengelola) dan logout dengan session opaq server-side. Pengunjung tidak perlu akun.
- Galeri karya dengan pencarian, filter kategori/teknologi, dan paginasi.
- Detail project terbuka untuk publik; live preview memakai iframe yang di-sandbox dan dibatasi host allowlist.
- Pembuat dan anggota project dipilih dari nama-nama anggota pada profil kelas.
- Halaman `/profil-kelas` dengan identitas kelas, galeri foto siswa, overlay tautan sosial siswa, dan modal profil.
- Halaman `/galeri-kelas` berisi grid foto kegiatan kelas dengan urutan tanggal terbaru, paginasi, dan lightbox aksesibel (tombol sebelumnya/berikutnya, tombol panah, Escape, focus trap, serta fokus kembali ke foto asal).
- Panel `/admin` untuk CRUD project, kategori, teknologi, laporan PKL, serta profil kelas, siswa, dan Galeri Kelas.
- Halaman `/laporan-pkl` dengan status **Coming Soon**; pengumpulan laporan dibuka 1 bulan sebelum masa PKL selesai.
- Halaman `/admin/laporan-pkl` untuk admin meninjau, memberi catatan, dan menghapus laporan.
- Kotak saran di beranda untuk semua pengunjung tanpa akun, terhubung ke Formspree.
- Cache data publik berbasis tag (`unstable_cache`) agar kunjungan berulang tidak selalu memukul database; aksi admin otomatis memanggil `revalidateTag`.
- PWA Web Manifest (`/manifest.webmanifest`), ikon any/maskable, service worker production, dan halaman offline.
- OpenGraph generator dinamis (`/opengraph-image`), Twitter Card, canonical, dan metadata artikel untuk detail proyek.
- Structured Data Schema.org JSON-LD (`WebSite`, `EducationalOrganization`, `CollectionPage`/`ItemList`, `AboutPage`, `ProfilePage`, `CreativeWork`, `BreadcrumbList`) dengan serializer yang aman.
- Optimasi gambar modern Next.js dengan format AVIF & WebP otomatis, `sizes` eksplisit, lazy loading, dan cache headers statis.
- Loading skeleton dengan `aria-busy` dan live-region `visuallyHidden`, tab order galeri yang konsisten, dialog profil/hapus dengan focus trap dan focus return, serta navigasi aktif `aria-current`.
- Soft Neobrutalism dengan CSS Modules dan CSS variables, tanpa Tailwind, dengan kontras teks/badge yang diuji WCAG AA dan mode cetak (`@media print`) untuk proyek, profil kelas, galeri siswa, dan laporan PKL.
- Cropper khusus admin dengan grid 3×3, geser, zoom, reset, dan pratinjau. Hasil crop diproses di browser menjadi 4:3 1600×1200 (WebP, JPEG sebagai fallback); foto asli tidak pernah diunggah.

## Stack

- Next.js `16.4.6` App Router, React Server Components, TypeScript strict.
- React `19.3.0`.
- Prisma `7.10.1` dengan MySQL dan `@prisma/adapter-mariadb`.
- Zod `4.6.7` untuk validasi input.
- `react-easy-crop` `6.2.5` untuk cropper 4:3 khusus admin.
- `@node-rs/argon2` untuk hashing password.
- Vercel Blob untuk penyimpanan gambar.
- Vitest `5.1.0` untuk unit test.

## Persyaratan

- Node.js 20 atau lebih baru.
- npm.
- MySQL 8 (lokal atau hosted).
- Vercel Blob token untuk upload gambar.
- Endpoint Formspree untuk kotak saran beranda (opsional; form menampilkan pesan belum aktif jika kosong).

## Menjalankan secara lokal

1. Install dependency:

   ```bash
   npm install
   ```

2. Salin environment contoh:

   ```bash
   copy .env.example .env
   ```

   Di macOS/Linux gunakan `cp .env.example .env`.

3. Isi `.env` minimal:

   ```dotenv
   DATABASE_URL="mysql://root@localhost:3306/karyakelas"
   APP_URL="http://localhost:3000"
   AUTH_SECRET="isi-dengan-secret-acak-minimal-32-byte"
   BLOB_READ_WRITE_TOKEN=""
   FORMSPREE_ENDPOINT=""
   PREVIEW_ALLOWED_HOSTS="*.vercel.app"
   SEED_DEMO_DATA="true"
   ```

4. Jalankan migrasi dan seed:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. Jalankan development server:

   ```bash
   npm run dev
   ```

6. Buka [http://localhost:3000](http://localhost:3000).

### Data seed lokal

- Profil kelas demo `XII RPL 1` dan enam profil siswa dibuat saat `SEED_DEMO_DATA="true"`. Foto placeholder tersedia di `public/seed/profiles/`.
- Project demo memakai nama profil siswa tersebut sebagai pembuat dan anggota tim.
- User demo hanya dipakai sebagai data relasi project lama; login pengunjung sudah dihapus sehingga akun `USER` tidak bisa masuk. Login hanya tersedia untuk akun `ADMIN` lewat `/login`.

Set `SEED_DEMO_DATA="false"` untuk deployment nyata. Seed bersifat idempotent, tetapi tetap tinjau data yang dibuat.

## Variabel environment

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | URL MySQL. Gunakan `sslaccept=strict` untuk database hosted. |
| `DATABASE_CONNECTION_LIMIT` | Tidak | Ukuran pool MySQL (1–20). Default `3`, cocok untuk TiDB Cloud di serverless. |
| `DATABASE_HOST_OVERRIDE` | Tidak | Override hostname database saja. Berguna jika `DATABASE_URL` disimpan sebagai secret write-only dan hostname perlu dikoreksi tanpa mengganti password. |
| `APP_URL` | Ya | Origin canonical aplikasi. Gunakan `https://...` di production. Di Vercel, nilai `localhost` diabaikan dan aplikasi memakai hostname deployment. |
| `AUTH_SECRET` | Ya | Secret acak minimal 32 byte untuk HMAC session/rate-limit. |
| `BLOB_READ_WRITE_TOKEN` | Upload | Token Vercel Blob. Upload gagal dengan pesan yang jelas jika kosong. |
| `FORMSPREE_ENDPOINT` | Saran | Endpoint Formspree untuk kotak saran beranda, misalnya `https://formspree.io/f/xxxxxxxx`. Jika kosong, form menampilkan pesan belum aktif. |
| `PREVIEW_ALLOWED_HOSTS` | Tidak | Daftar host preview dipisah koma. Mendukung wildcard, misalnya `*.vercel.app,*.netlify.app`. |
| `SEED_DEMO_DATA` | Seed | Set `true` untuk membuat project, laporan PKL, dan profil kelas/siswa demo. Project memakai profil siswa sebagai pembuat/anggota. |

## Akses admin

- Semua halaman publik terbuka tanpa login: beranda, Tentang, galeri, detail proyek, profil kelas, dan laporan PKL.
- Login admin ada di `/login` dan sengaja tidak ditautkan dari header maupun footer.
- Hanya akun dengan role `ADMIN` yang bisa masuk. Akun `USER` lama ditolak.
- Buat akun admin lewat seed (`SEED_ADMIN_*`) atau langsung di database dengan role `ADMIN`.

## Kotak saran (Formspree)

Kotak saran ada di beranda, pada bagian `#kotak-saran`. Form terbuka untuk semua pengunjung tanpa perlu membuat akun.

Untuk mengaktifkannya:

1. Buat form baru di [Formspree](https://formspree.io).
2. Salin endpoint form, misalnya `https://formspree.io/f/xxxxxxxx`.
3. Isi `.env`:

   ```dotenv
   FORMSPREE_ENDPOINT="https://formspree.io/f/xxxxxxxx"
   ```

4. Restart `npm run dev`. Untuk production, tambahkan variabel yang sama di Vercel lalu redeploy.

Server Action mengirim jenis tanggapan, isi tanggapan, sumber halaman, dan waktu kirim ke Formspree. Endpoint divalidasi agar hanya menerima host resmi `formspree.io` dengan HTTPS. Jika `FORMSPREE_ENDPOINT` kosong atau tidak valid, form menampilkan pesan bahwa kotak saran belum aktif.

## Skrip

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Development server. |
| `npm run build` | Generate Prisma Client lalu build production. |
| `npm run start` | Jalankan hasil build. |
| `npm run lint` | ESLint. |
| `npm run typecheck` | TypeScript tanpa emit. |
| `npm run test` | Vitest unit test. |
| `npm run db:generate` | Generate Prisma Client. |
| `npm run db:migrate` | Migrasi development. |
| `npm run db:deploy` | Migrasi production. |
| `npm run db:seed` | Seed idempotent. |
| `npm run db:studio` | Prisma Studio. |

## Alur laporan PKL

- `/laporan-pkl` menampilkan status **Coming Soon**. Pengumpulan laporan akan dibuka **1 bulan sebelum masa PKL selesai**.
- Form pengumpulan belum tersedia karena aplikasi tidak memakai akun/login. Halaman admin tetap bisa meninjau, memberi catatan, dan menghapus laporan lama.
- Satu siswa lama hanya punya satu laporan (`userId` unik).
- Panel `/admin/laporan-pkl` dapat mencari, membuka tautan laporan, menandai `REVIEWED` atau `REVISION`, memberi catatan, dan menghapus laporan.
- Perubahan status mengembalikan laporan ke `SUBMITTED` dan menghapus catatan/tanggal tinjauan.
- URL laporan wajib HTTPS, tanpa kredensial, tanpa port khusus, dan bukan host lokal.

## Alur profil kelas

- `/profil-kelas` terbuka untuk publik dan menampilkan identitas kelas, foto utama, dan galeri siswa.
- Nama anggota profil kelas inilah yang dipakai sebagai pembuat dan anggota tim project.
- Profil kelas tidak memiliki tautan sosial. Tautan sosial hanya tersedia di profil siswa.
- Tautan sosial siswa diisi satu URL per baris, maksimal 5 tautan, dan wajib HTTPS tanpa kredensial, port khusus, atau host lokal.
- Platform siswa terdeteksi otomatis dari domain (misalnya TikTok, Instagram, GitHub, LinkedIn, YouTube, X, atau Facebook). Domain lain tetap diterima dan ditampilkan dengan label domainnya.
- Arahkan kursor atau fokuskan keyboard ke kartu siswa untuk melihat overlay tautan sosial siswa.
- Klik atau sentuh foto siswa untuk membuka modal profil berisi foto, nama, peran, bio, dan tautan sosial. Modal bisa ditutup lewat tombol, tombol Escape, atau klik backdrop; fokus kembali ke kartu asal.
- Admin mengatur profil kelas di `/admin/profil-kelas`, lalu menambah atau mengubah siswa di `/admin/profil-kelas/siswa/new` dan `/admin/profil-kelas/siswa/[id]/edit`.
- Profil siswa punya urutan tampil dan status visibilitas. Profil yang disembunyikan tetap tersimpan tetapi tidak muncul di halaman publik.
- Foto siswa wajib diunggah. Foto kelas opsional. Keduanya memakai pipeline upload yang sama dengan project dan disimpan di folder Blob `profiles/`.

## Alur galeri kelas

- `/galeri-kelas` terbuka untuk publik dan menampilkan grid foto kegiatan kelas, 12 foto per halaman, diurutkan berdasarkan tanggal kegiatan terbaru lalu waktu dibuat.
- Klik atau tekan foto untuk membuka lightbox berisi foto, deskripsi, dan tanggal kegiatan. Lightbox mendukung tombol tutup, Escape, klik backdrop, tombol sebelumnya/berikutnya, serta tombol panah kiri/kanan dan Home/End; fokus kembali ke foto asal saat ditutup.
- Deskripsi foto dipakai sebagai teks alternatif gambar. Semua gambar memakai `width`/`height` eksplisit dan `next/image` dengan domain Vercel Blob yang sudah diizinkan.
- Admin mengelola foto di `/admin/galeri-kelas`, menambah lewat `/admin/galeri-kelas/new`, dan mengubah lewat `/admin/galeri-kelas/[id]/edit`. Hapus foto memakai dialog konfirmasi.
- Form admin memakai cropper khusus admin: pilih foto, atur area dengan grid 3×3, geser, zoom, reset, dan lihat pratinjau. Hasil crop 4:3 1600×1200 diproses di canvas browser menjadi WebP (JPEG jika browser tidak mendukung) dan hanya file hasil crop yang dikirim ke Server Action.
- Server memvalidasi MIME, magic byte, ekstensi, dan ukuran file sebelum menyimpannya ke folder Blob `gallery/`. Jika penyimpanan database gagal, blob baru dihapus; saat foto diganti atau dihapus, blob lama ikut dibersihkan.
- Migrasi `20261127120000_add_class_gallery` hanya membuat tabel baru `class_gallery_photos` dan indeksnya; tidak mengubah tabel atau data lama.

## Keamanan

- Semua halaman publik (`/`, `/about`, `/dashboard`, `/projects/[slug]`, `/profil-kelas`, `/laporan-pkl`) dapat diakses tanpa login.
- Tidak ada registrasi akun pengunjung. Login hanya untuk `ADMIN` dan tidak ditautkan di navigasi publik; buka `/login` secara langsung.
- Panel `/admin` dijaga oleh `requireAdmin()` dan proxy. Akun non-admin ditolak meskipun berhasil login.
- Login admin memakai session opaq server-side, cookie `__Host-` di production, rate limit per identifier/IP, dan password Argon2id.
- Semua Server Action memvalidasi input dengan Zod dan memeriksa origin lewat `assertSameOrigin()`.
- Aksi unggah/hapus gambar juga memakai pemeriksaan origin yang sama.
- Upload memeriksa MIME, magic byte, ekstensi, dan ukuran.
- Foto profil hanya menerima aset seed di allowlist atau URL Vercel Blob HTTPS.
- Foto Galeri Kelas hanya menerima hasil crop dari form admin; file asli tidak pernah diunggah. URL yang disimpan juga dibatasi ke aset seed atau Vercel Blob HTTPS.
- Aksi galeri memakai Server Action khusus admin dengan pemeriksaan sesi, origin, validasi Zod, rollback blob, pembersihan blob saat hapus, dan revalidasi cache tag `gallery`.
- Tautan sosial siswa menerima host HTTPS apa pun tanpa kredensial, port khusus, atau host lokal. Setiap baris URL divalidasi dan dinormalisasi sebelum disimpan.
- CSP per-request dengan nonce, `strict-dynamic`, `unsafe-eval` hanya di development, security headers, dan allowlist `next/image`.
- Service worker hanya menyimpan aset statis dan halaman offline; HTML privat dan request non-GET tidak di-cache.
- Preview iframe memakai `sandbox="allow-scripts allow-forms allow-modals"` tanpa `allow-same-origin`, top navigation, atau popup.
- Kode sumber yang diunggah tidak pernah dieksekusi di server.

## Catatan Next.js 16

Next.js `16.4.6` memiliki bug streaming: pada full page load, fallback `loading.tsx` bisa tertinggal di layar sementara konten asli masuk ke `div#S:*` yang tersembunyi. Soft navigation tidak terkena bug ini.

`src/components/layout/StreamingBoundaryRecovery.tsx` mendeteksi kondisi tersebut, memanggil `router.refresh()` sekali, lalu membersihkan segmen tersembunyi yang yatim agar ID statis tidak duplikat. Komponen ini dipasang di root layout. Jangan menghapusnya tanpa memeriksa apakah bug upstream sudah diperbaiki.

Jika membuka dev server dari perangkat lain di jaringan lokal dan muncul peringatan cross-origin HMR, tambahkan host/IP tersebut ke `allowedDevOrigins` di `next.config.ts`. Ini hanya memengaruhi mode development.

## Deployment

Target: Vercel untuk aplikasi, MySQL hosted (misalnya TiDB Cloud atau Railway) untuk database, dan Vercel Blob untuk gambar.

1. Buat database MySQL dan salin connection string ke `DATABASE_URL`. Untuk provider yang memerlukan TLS, tambahkan `sslaccept=strict`.
2. Set `APP_URL` ke domain production `https://...`.
3. Set `AUTH_SECRET` ke string acak minimal 32 karakter, misalnya hasil `openssl rand -base64 32`.
4. Buat Vercel Blob store dan set `BLOB_READ_WRITE_TOKEN`.
5. Buat form Formspree dan set `FORMSPREE_ENDPOINT` ke endpoint form tersebut.
6. Set `PREVIEW_ALLOWED_HOSTS` sesuai domain preview yang diizinkan.
7. Jalankan migrasi production. Dua migrasi terbaru bersifat aditif:
   - `20261121100000_project_student_attribution` menambahkan relasi pembuat/anggota project ke `student_profiles` dan mengisi data lama berdasarkan nama.
   - `20261127120000_add_class_gallery` membuat tabel `class_gallery_photos` beserta indeksnya untuk Galeri Kelas.

   ```bash
   npm run db:deploy
   ```

   Perintah ini menerapkan semua migrasi yang belum tercatat. Tinjau dulu database target sebelum menjalankannya; jangan arahkan `DATABASE_URL` ke production saat hanya ingin menguji secara lokal.

8. Jalankan seed jika ingin membuat data awal:

   ```bash
   npm run db:seed
   ```

   Set `SEED_DEMO_DATA="false"` di production. Seed bersifat idempotent, tetapi tetap tinjau data yang dibuat.

9. Deploy ke Vercel. Pastikan environment variable di atas tersedia di environment production. Pilih region fungsi yang dekat dengan database (misalnya `sin1` untuk TiDB Cloud Singapore) agar latensi dan timeout koneksi berkurang.

### Troubleshooting koneksi database

Jika log production menampilkan `P2039` atau `pool failed to retrieve a connection from pool`:

- Periksa host di `DATABASE_URL`. Untuk TiDB Cloud, host berbentuk `gateway01.<region>.prod.aws.tidbcloud.com`; host yang salah akan gagal resolve (`ENOTFOUND`).
- Jika `DATABASE_URL` tidak bisa diedit (secret write-only), set `DATABASE_HOST_OVERRIDE` ke host yang benar lalu redeploy. Kredensial dan nama database tetap dibaca dari `DATABASE_URL`.
- Pastikan password tidak kosong dan karakter khusus sudah di-URL-encode.
- Pastikan database hosted memakai `?sslaccept=strict` (atau parameter TLS lain yang didukung).
- Periksa `DATABASE_CONNECTION_LIMIT`. Default `3` cocok untuk serverless; jangan melebihi batas koneksi database.
- Log `[db] MariaDB error (...)` sekarang menampilkan kode driver (misalnya `ENOTFOUND`, `ECONNREFUSED`, `ER_ACCESS_DENIED_ERROR`) tanpa membocorkan kredensial.

## Pengujian

Status terakhir:

| Perintah | Hasil |
| --- | --- |
| `npm run test` | 16 file, 191 test, semua lulus. |
| `npm run typecheck` | Lulus. |
| `npm run lint` | Lulus. |
| `npm run build` | Lulus; semua rute terkompilasi, termasuk static icon, robots, sitemap, manifest, dan opengraph-image. |

CI GitHub Actions tersedia di `.github/workflows/ci.yml`. Workflow menjalankan MySQL service, migrasi, typecheck, lint, unit test, dan production build. Workflow belum dijalankan di GitHub pada environment ini.

Smoke test memverifikasi route publik `200`, `/does-not-exist` `404` dengan CSP nonce, dan security headers lengkap. `/`, `/about`, `/dashboard`, `/projects/[slug]`, `/profil-kelas`, dan `/laporan-pkl` terbuka untuk publik; hanya `/admin` yang mengarahkan pengunjung tanpa sesi ke `/login`.

QA manual yang perlu diverifikasi: CRUD project dengan pembuat/anggota dari profil kelas, dialog hapus, CRUD kategori/teknologi, tinjauan laporan PKL, hapus laporan, simpan profil kelas, CRUD profil siswa, tautan sosial siswa dinamis (tambah/hapus URL), overlay sosial, modal profil, keyboard focus, pengiriman kotak saran tanpa login, serta CRUD Galeri Kelas dengan cropper 4:3 dan lightbox publik.

Lighthouse untuk beranda, Tentang, galeri, profil kelas, detail proyek, dan admin profil kelas menghasilkan Accessibility `1`, Best Practices `1`, dan SEO `1` tanpa failure. Production smoke test juga memverifikasi service worker aktif, cache offline terisi, metadata OpenGraph/Twitter, CSP nonce, dan service worker yang tidak menyimpan HTML privat.

Detail audit dan laporan peningkatan tersedia di:

- [`docs/audit-2026-11/README.md`](docs/audit-2026-11/README.md)
- [`docs/audit-2026-11/IMPROVEMENT_REPORT.md`](docs/audit-2026-11/IMPROVEMENT_REPORT.md)

Belum diverifikasi karena keterbatasan environment:

- Upload Vercel Blob nyata dengan token valid.
- Uji runtime Galeri Kelas (halaman publik, lightbox, dan cropper admin) dengan database. Migrasi `20261127120000_add_class_gallery` belum diterapkan pada environment ini karena `.env` menunjuk ke TiDB production; lihat langkah deployment di atas.
- Host preview production di `PREVIEW_ALLOWED_HOSTS`.
- Navigasi offline nyata dengan network throttling; cache service worker dan `/offline.html` sudah terverifikasi.
- E2E browser test otomatis dan integration test MySQL.

## Struktur singkat

```text
src/
  app/                  # route App Router
  components/           # UI, layout, admin, profiles, feedback
  lib/                  # validasi, query, security, env
  server/actions/       # Server Actions
  generated/prisma/     # Prisma Client hasil generate
prisma/
  schema.prisma
  migrations/
  seed.ts
tests/
  unit/                 # Vitest unit test
docs/
  phase-1/ ... phase-9/
  audit-2026-11/       # audit performa, SEO, a11y, keamanan, dan laporan
```
