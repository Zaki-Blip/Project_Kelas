# KaryaKelas

Katalog karya siswa untuk melihat, mencari, dan mencoba proyek kelas. Aplikasi ini juga menyediakan panel pengelola untuk CRUD project, kategori, teknologi, laporan PKL, serta profil kelas dan galeri foto siswa.

## Fitur

- Landing page publik dengan pratinjau project `PUBLISHED` terbaru.
- Halaman Tentang.
- Seluruh halaman dapat diakses tanpa registrasi atau login.
- Galeri karya dengan pencarian, filter kategori/teknologi, dan paginasi.
- Detail project dan live preview terbuka untuk publik; preview memakai iframe yang di-sandbox dan dibatasi host allowlist.
- Pembuat dan anggota project dipilih dari nama-nama anggota pada profil kelas.
- Halaman `/profil-kelas` dengan identitas kelas, galeri foto siswa, overlay tautan sosial siswa, dan modal profil.
- Panel `/admin` untuk CRUD project, kategori, teknologi, laporan PKL, serta profil kelas dan siswa.
- Halaman `/laporan-pkl` dengan status **Coming Soon**; pengumpulan laporan dibuka 1 bulan sebelum masa PKL selesai.
- Halaman `/admin/laporan-pkl` untuk admin meninjau, memberi catatan, dan menghapus laporan.
- Kotak saran anonim di beranda, terhubung ke Formspree.
- PWA Web Manifest (`/manifest.webmanifest`), ikon any/maskable, service worker production, dan halaman offline.
- OpenGraph generator dinamis (`/opengraph-image`), Twitter Card, canonical, dan metadata artikel untuk detail proyek.
- Structured Data Schema.org JSON-LD (`WebSite`, `EducationalOrganization`, `CollectionPage`/`ItemList`, `AboutPage`, `ProfilePage`, `CreativeWork`, `BreadcrumbList`) dengan serializer yang aman.
- Optimasi gambar modern Next.js dengan format AVIF & WebP otomatis, `sizes` eksplisit, lazy loading, dan cache headers statis.
- Loading skeleton dengan `aria-busy` dan live-region `visuallyHidden`, tab order galeri yang konsisten, dialog profil/hapus dengan focus trap dan focus return, serta navigasi aktif `aria-current`.
- Soft Neobrutalism dengan CSS Modules dan CSS variables, tanpa Tailwind, dengan kontras teks/badge yang diuji WCAG AA dan mode cetak (`@media print`) untuk proyek, profil kelas, galeri siswa, dan laporan PKL.

## Stack

- Next.js `16.4.6` App Router, React Server Components, TypeScript strict.
- React `19.3.0`.
- Prisma `7.10.1` dengan MySQL dan `@prisma/adapter-mariadb`.
- Zod `4.6.7` untuk validasi input.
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
- User lama tetap dibuat untuk data laporan PKL demo, tetapi tidak dipakai untuk login karena aplikasi tidak memiliki autentikasi.

Set `SEED_DEMO_DATA="false"` untuk deployment nyata. Seed bersifat idempotent, tetapi tetap tinjau data yang dibuat.

## Variabel environment

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | URL MySQL. Gunakan `sslaccept=strict` untuk database hosted. |
| `APP_URL` | Ya | Origin canonical aplikasi. Gunakan `https://...` di production. |
| `BLOB_READ_WRITE_TOKEN` | Upload | Token Vercel Blob. Upload gagal dengan pesan yang jelas jika kosong. |
| `FORMSPREE_ENDPOINT` | Saran | Endpoint Formspree untuk kotak saran beranda, misalnya `https://formspree.io/f/xxxxxxxx`. Jika kosong, form menampilkan pesan belum aktif. |
| `PREVIEW_ALLOWED_HOSTS` | Tidak | Daftar host preview dipisah koma. Mendukung wildcard, misalnya `*.vercel.app,*.netlify.app`. |
| `SEED_DEMO_DATA` | Seed | Set `true` untuk membuat project, laporan PKL, dan profil kelas/siswa demo. Project memakai profil siswa sebagai pembuat/anggota. |

## Kotak saran (Formspree)

Kotak saran ada di beranda, pada bagian `#kotak-saran`. Form bisa dikirim secara anonim tanpa akun.

Untuk mengaktifkannya:

1. Buat form baru di [Formspree](https://formspree.io).
2. Salin endpoint form, misalnya `https://formspree.io/f/xxxxxxxx`.
3. Isi `.env`:

   ```dotenv
   FORMSPREE_ENDPOINT="https://formspree.io/f/xxxxxxxx"
   ```

4. Restart `npm run dev`. Untuk production, tambahkan variabel yang sama di Vercel lalu redeploy.

Server Action mengirim nama pengirim anonim, jenis tanggapan, isi tanggapan, sumber halaman, dan waktu kirim ke Formspree. Endpoint divalidasi agar hanya menerima host resmi `formspree.io` dengan HTTPS. Jika `FORMSPREE_ENDPOINT` kosong atau tidak valid, form menampilkan pesan bahwa kotak saran belum aktif.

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

## Keamanan

- Aplikasi tidak memiliki registrasi, login, session, atau kata sandi. Halaman dan aksi publik dapat diakses siapa pun.
- Panel `/admin` sengaja tidak ditautkan di navigasi publik, tetapi URL-nya terbuka untuk siapa pun yang mengetahui alamatnya. Jangan simpan data sensitif di panel ini.
- Semua Server Action memvalidasi input dengan Zod dan memeriksa origin lewat `assertSameOrigin()`.
- Aksi unggah/hapus gambar juga memakai pemeriksaan origin yang sama.
- Upload memeriksa MIME, magic byte, ekstensi, dan ukuran.
- Foto profil hanya menerima aset seed di allowlist atau URL Vercel Blob HTTPS.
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

Target: Vercel untuk aplikasi, MySQL hosted (misalnya Railway) untuk database, dan Vercel Blob untuk gambar.

1. Buat database MySQL dan salin connection string ke `DATABASE_URL`. Untuk provider yang memerlukan TLS, tambahkan `sslaccept=strict`.
2. Set `APP_URL` ke domain production `https://...`.
3. Buat Vercel Blob store dan set `BLOB_READ_WRITE_TOKEN`.
4. Buat form Formspree dan set `FORMSPREE_ENDPOINT` ke endpoint form tersebut.
5. Set `PREVIEW_ALLOWED_HOSTS` sesuai domain preview yang diizinkan.
6. Jalankan migrasi production. Migrasi `20261121100000_project_student_attribution` menambahkan relasi pembuat/anggota project ke `student_profiles` dan mengisi data lama berdasarkan nama:

   ```bash
   npm run db:deploy
   ```

7. Jalankan seed jika ingin membuat data awal:

   ```bash
   npm run db:seed
   ```

   Set `SEED_DEMO_DATA="false"` di production. Seed bersifat idempotent, tetapi tetap tinjau data yang dibuat.

8. Deploy ke Vercel. Pastikan environment variable di atas tersedia di environment production.

## Pengujian

Status terakhir:

| Perintah | Hasil |
| --- | --- |
| `npm run test` | 9 file, 133 test, semua lulus. |
| `npm run typecheck` | Lulus. |
| `npm run lint` | Lulus. |
| `npm run build` | Lulus; semua rute terkompilasi, termasuk static icon, robots, sitemap, manifest, dan opengraph-image. |

CI GitHub Actions tersedia di `.github/workflows/ci.yml`. Workflow menjalankan MySQL service, migrasi, typecheck, lint, unit test, dan production build. Workflow belum dijalankan di GitHub pada environment ini.

Smoke test memverifikasi route publik `200`, `/does-not-exist` `404` dengan CSP nonce, dan security headers lengkap. `/`, `/dashboard`, `/projects/[slug]`, `/profil-kelas`, `/laporan-pkl`, dan `/admin` dapat dibuka tanpa login.

QA manual yang perlu diverifikasi: CRUD project dengan pembuat/anggota dari profil kelas, dialog hapus, CRUD kategori/teknologi, tinjauan laporan PKL, hapus laporan, simpan profil kelas, CRUD profil siswa, tautan sosial siswa dinamis (tambah/hapus URL), overlay sosial, modal profil, keyboard focus, dan pengiriman kotak saran anonim.

Lighthouse untuk beranda, Tentang, galeri, profil kelas, detail proyek, dan admin profil kelas menghasilkan Accessibility `1`, Best Practices `1`, dan SEO `1` tanpa failure. Production smoke test juga memverifikasi service worker aktif, cache offline terisi, metadata OpenGraph/Twitter, CSP nonce, dan service worker yang tidak menyimpan HTML privat.

Detail audit dan laporan peningkatan tersedia di:

- [`docs/audit-2026-11/README.md`](docs/audit-2026-11/README.md)
- [`docs/audit-2026-11/IMPROVEMENT_REPORT.md`](docs/audit-2026-11/IMPROVEMENT_REPORT.md)

Belum diverifikasi karena keterbatasan environment:

- Upload Vercel Blob nyata dengan token valid.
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
