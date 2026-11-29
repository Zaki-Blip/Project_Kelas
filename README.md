# KaryaKelas

Memory XII RPL 1: kumpulan foto dan video kenangan kelas. Aplikasi ini juga mempertahankan profil, panel pengelola, dan halaman project lama yang kini dialihkan ke Memory.

## Fitur

- Landing page publik dengan **Memory terbaru**: marquee 12 foto terbaru dan 3 video terbaru, plus tautan ke `/memory-kelas`.
- Halaman `/memory-kelas`: marquee foto bergerak pelan (maksimal 40 foto terbaru), grid video dengan paginasi 9 per halaman (`?halaman=`), dan pemutar video tanpa autoplay.
- Lightbox foto aksesibel untuk Memory (tombol sebelumnya/berikutnya, tombol panah, Escape, focus trap, dan fokus kembali ke foto asal).
- Halaman Tentang yang menjelaskan KaryaKelas.
- Login admin (khusus pengelola) dan logout dengan session opaq server-side. Pengunjung tidak perlu akun.
- Panel `/admin/memory-kelas` untuk CRUD foto/video Memory, filter tipe, paginasi, dan dialog hapus.
- Halaman `/profil-kelas` dengan identitas kelas, galeri foto siswa, overlay tautan sosial siswa, dan modal profil.
- Halaman `/laporan-pkl` dengan status **Coming Soon**; halaman admin tetap bisa meninjau laporan.
- Kotak saran di beranda untuk semua pengunjung tanpa akun, terhubung ke Formspree.
- Cache data publik berbasis tag (`unstable_cache`) dengan tag `memories` untuk Memory; aksi admin otomatis memanggil `revalidateTag`.
- PWA Web Manifest, ikon any/maskable, service worker production (tidak menyimpan media/range request), dan halaman offline.
- OpenGraph generator dinamis, Twitter Card, canonical, structured data `CollectionPage` + `ItemList` (`ImageObject`/`VideoObject`) + `BreadcrumbList` untuk Memory.
- Logo kelas **XII RPL 1** sebagai komponen sumber tunggal (`BrandMark`), dipakai di header, footer, halaman login, ikon PWA, favicon, OpenGraph, dan JSON-LD.
- Soft Neobrutalism dengan CSS Modules dan CSS variables, tanpa Tailwind, dengan kontras WCAG AA dan mode cetak.
- Upload foto admin memakai cropper 4:3 (1600×1200, WebP/JPEG). Upload video langsung dari browser ke Vercel Blob dengan progress bar, pembatalan, poster 1280×720, dan verifikasi magic byte di server.

## Stack

- Next.js `16.4.6` App Router, React Server Components, TypeScript strict.
- React `19.3.0`.
- Prisma `7.10.1` dengan MySQL dan `@prisma/adapter-mariadb`.
- Zod `4.6.7` untuk validasi input.
- `react-easy-crop` `6.2.5` untuk cropper 4:3 khusus admin.
- `@node-rs/argon2` untuk hashing password.
- Vercel Blob untuk penyimpanan foto/video dan poster.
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
   MEMORY_MAX_VIDEO_MB="50"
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
- Enam foto Memory demo memakai placeholder di `public/seed/memories/`; tidak ada video demo.
- Project demo lama tetap dibuat dan memakai nama profil siswa sebagai pembuat/anggota, tetapi rute publiknya dialihkan ke Memory.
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
| `MEMORY_MAX_VIDEO_MB` | Tidak | Batas ukuran video Memory (1–500 MB). Default `50`. Dipakai token upload klien dan verifikasi `head()`. |
| `SEED_DEMO_DATA` | Seed | Set `true` untuk membuat project, laporan PKL, profil kelas/siswa, dan 6 foto Memory demo. Tidak ada video demo. |

## Akses admin

- Semua halaman publik terbuka tanpa login: beranda, Tentang, Memory, Profil, dan laporan PKL. `/dashboard` dan `/projects/*` dialihkan ke `/memory-kelas`.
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

## Alur Memory

- `/memory-kelas` terbuka untuk publik dan menampilkan dua bagian: **Foto** (marquee) dan **Video** (grid).
- Foto: maksimal 40 foto terbaru yang dipublikasikan. Marquee memakai CSS murni (`translate3d` + `@keyframes`), dua set identik, durasi satu putaran `max(45, jumlahFoto × 8)` detik. Animasi berhenti saat hover, focus-within, disentuh/ditahan, atau lewat tombol **Jeda/Putar gerakan**. Dengan `prefers-reduced-motion: reduce`, animasi berhenti dan baris menjadi scroll horizontal dengan scroll-snap.
- Klik/Enter pada foto membuka lightbox; navigasi hanya melewati 40 foto asli, bukan duplikat marquee.
- Video: 9 video per halaman (`?halaman=`). Tidak ada autoplay di mana pun. Tampilan awal hanya poster 16:9, durasi, dan tombol putar. Setelah diputar, kontrol menampilkan Putar/Jeda, ±10 detik, slider posisi (dengan `aria-valuetext`), waktu berjalan/total, senyap/suarakan, dan layar penuh (fallback `webkitEnterFullscreen` untuk iOS).
- Keyboard pada pemutar: Spasi/K, panah kiri/kanan ±5 detik, J/L ±10 detik, M senyap, F layar penuh. Shortcut tidak aktif saat fokus berada di slider.
- Hanya satu video yang boleh berputar; event bus ringan menjeda video lain. `onError` menampilkan "Video gagal dimuat" dan tombol coba lagi; video yang selesai menampilkan tombol putar ulang.
- Admin mengelola memory di `/admin/memory-kelas`, menambah di `/admin/memory-kelas/new`, dan mengubah di `/admin/memory-kelas/[id]/edit`. Filter tipe memakai `?tipe=foto|video`, paginasi admin memakai `?halaman=`.
- Hanya admin yang dapat menambah, mengubah, dan menghapus memory. Pengunjung tanpa login hanya bisa melihat dan memutar; tidak ada form upload di halaman publik.

### Upload foto

- Form admin memakai cropper `react-easy-crop` 4:3. Hasil crop 1600×1200 (WebP, JPEG fallback) diunggah lewat Server Action.
- Server memvalidasi MIME, magic byte, ekstensi, dan ukuran 3 MB, lalu menyimpan ke folder Blob `memories/images/`.
- Saat foto diganti atau dihapus, blob lama dibersihkan setelah database berhasil diperbarui. Jika penulisan database gagal, blob baru dihapus.

### Upload video (tanpa melewati Server Action)

- Server Action Vercel dibatasi sekitar 4,5 MB, jadi video diunggah langsung dari browser memakai `upload()` dari `@vercel/blob/client` dengan `multipart: true`, progress bar, dan tombol batal (`AbortController`).
- Route `POST /api/memories/upload` memakai `handleUpload` dari `@vercel/blob/client`: wajib sesi admin, origin sama, rate limit per admin, `allowedContentTypes` hanya `video/mp4` dan `video/webm`, `maximumSizeInBytes` dari `MEMORY_MAX_VIDEO_MB`, pathname wajib `memories/videos/`, dan `addRandomSuffix: true`.
- Route mengembalikan 401 tanpa sesi, 403 untuk non-admin/cross-origin, dan 429 saat rate limit.
- `onUploadCompleted` tidak diandalkan karena callback Vercel Blob tidak berjalan di localhost. Baris database dibuat oleh Server Action terpisah setelah upload selesai.
- Di browser, metadata video (durasi, lebar, tinggi) dibaca dari elemen video. Poster 1280×720 dibuat dari frame pilihan lewat slider, lalu dikirim sebagai file ke Server Action dan disimpan melalui pipeline gambar server ke `memories/posters/`.
- Server Action menyimpan video wajib memverifikasi: URL HTTPS host Vercel Blob, path `memories/videos/`, `head()` (ada, ukuran ≤ batas, `contentType` di allowlist), lalu Range `bytes=0-15` dan magic byte (MP4 `ftyp` di byte 4–8; WebM `1A 45 DF A3`). Jika gagal, blob baru dihapus dan pesan error dikembalikan.
- Mengganti video menghapus video dan poster lama setelah database sukses. Menghapus memory menghapus video dan poster.
- Pembersihan blob yatim: tombol **Batal** memanggil aksi pembersihan yang hanya menghapus blob `memories/` yang belum direferensikan database. Pembersihan ini best-effort: menutup tab secara paksa setelah upload dapat meninggalkan blob yatim (lihat bagian **Belum diverifikasi**).
- Catatan: upload video nyata memerlukan `BLOB_READ_WRITE_TOKEN` dan store Vercel Blob. Di localhost, `upload()` memakai `https://vercel.com/api/blob`; `VERCEL_BLOB_API_URL` hanya perlu diisi bila memakai emulator/store lain.

### Migrasi dan data

- Migrasi `20261128120000_add_class_memories` bersifat aditif: hanya membuat tabel `class_memories` beserta indeks `(is_published, type, taken_at DESC)`. Tidak ada drop/rename/ubah tabel atau data lama.
- Tabel project, kategori, teknologi, anggota, gambar project, dan profil tetap ada. Rute `/dashboard` dan `/projects/*` dialihkan sementara (307) ke `/memory-kelas`, tetapi kode dan datanya tidak dihapus.
- Seed demo (`SEED_DEMO_DATA="true"`) menambahkan 6 foto memory memakai placeholder di `public/seed/memories/`. Tidak ada video demo karena video memerlukan objek Vercel Blob nyata.

## Keamanan

- Semua halaman publik (`/`, `/about`, `/profil-kelas`, `/memory-kelas`, `/laporan-pkl`) dapat diakses tanpa login. `/dashboard` dan `/projects/*` dialihkan ke `/memory-kelas`.
- Tidak ada registrasi akun pengunjung. Login hanya untuk `ADMIN` dan tidak ditautkan di navigasi publik; buka `/login` secara langsung.
- Panel `/admin` dijaga oleh `requireAdmin()` dan proxy. Akun non-admin ditolak meskipun berhasil login.
- Login admin memakai session opaq server-side, cookie `__Host-` di production, rate limit per identifier/IP, dan password Argon2id.
- Semua Server Action memvalidasi input dengan Zod dan memeriksa origin lewat `assertSameOrigin()`.
- Aksi Memory memakai `getAdminSession()`, `assertSameOrigin()`, validasi Zod, rollback blob, pembersihan blob saat ganti/hapus, dan revalidasi tag `memories`.
- Route upload video memakai `requireAdminApi()` (401/403), `assertSameOrigin()`, rate limit per admin, pembatasan tipe/ukuran/pathname, dan token Blob berumur pendek.
- Upload memeriksa MIME, magic byte, ekstensi, dan ukuran. Video diverifikasi ulang di server dengan `head()` dan Range 16 byte sebelum baris database dibuat.
- URL foto/video hanya menerima aset seed memory atau URL Vercel Blob HTTPS di folder `memories/images|videos|posters`.
- CSP per-request dengan nonce, `strict-dynamic`, `unsafe-eval` hanya di development, security headers, dan allowlist `next/image`. `media-src` mengizinkan Vercel Blob; `connect-src` mengizinkan `https://vercel.com` untuk upload klien Blob.
- Service worker hanya menyimpan aset statis dan halaman offline; request media, `Range`, HTML privat, dan non-GET tidak di-cache.
- Preview iframe memakai `sandbox="allow-scripts allow-forms allow-modals"` tanpa `allow-same-origin`, top navigation, atau popup.
- Kode sumber yang diunggah tidak pernah dieksekusi di server.

## Catatan Next.js 16

Next.js `16.4.6` memiliki bug streaming: pada full page load, fallback `loading.tsx` bisa tertinggal di layar sementara konten asli masuk ke `div#S:*` yang tersembunyi. Soft navigation tidak terkena bug ini.

`src/components/layout/StreamingBoundaryRecovery.tsx` mendeteksi kondisi tersebut, memanggil `router.refresh()` sekali, lalu membersihkan segmen tersembunyi yang yatim agar ID statis tidak duplikat. Komponen ini dipasang di root layout. Jangan menghapusnya tanpa memeriksa apakah bug upstream sudah diperbaiki.

Jika membuka dev server dari perangkat lain di jaringan lokal dan muncul peringatan cross-origin HMR, tambahkan host/IP tersebut ke `allowedDevOrigins` di `next.config.ts`. Ini hanya memengaruhi mode development.

## Deployment

Target: Vercel untuk aplikasi, MySQL hosted (misalnya TiDB Cloud atau Railway) untuk database, dan Vercel Blob untuk foto/video.

1. Buat database MySQL dan salin connection string ke `DATABASE_URL`. Untuk provider yang memerlukan TLS, tambahkan `sslaccept=strict`.
2. Set `APP_URL` ke domain production `https://...`.
3. Set `AUTH_SECRET` ke string acak minimal 32 karakter, misalnya hasil `openssl rand -base64 32`.
4. Buat Vercel Blob store dan set `BLOB_READ_WRITE_TOKEN`.
5. Buat form Formspree dan set `FORMSPREE_ENDPOINT` ke endpoint form tersebut.
6. Set `PREVIEW_ALLOWED_HOSTS` sesuai domain preview yang diizinkan, dan `MEMORY_MAX_VIDEO_MB` bila batas video 50 MB tidak sesuai (misalnya `25` atau `100`).
7. Jalankan migrasi production. Migrasi terbaru bersifat aditif:
   - `20261121100000_project_student_attribution` menambahkan relasi pembuat/anggota project ke `student_profiles` dan mengisi data lama berdasarkan nama.
   - `20261127120000_add_class_gallery` tetap ada di riwayat migrasi; tabel `class_gallery_photos` tidak lagi dipakai.
   - `20261128120000_add_class_memories` membuat tabel `class_memories` beserta indeks `(is_published, type, taken_at DESC)` untuk Memory. Tidak mengubah tabel/data lama.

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

Status terakhir setelah perubahan Memory:

| Perintah | Hasil |
| --- | --- |
| `npm run test` | 22 file, 229 test, semua lulus. |
| `npm run typecheck` | Lulus. |
| `npm run lint` | Lulus. |
| `npm run build` | Lulus; 29 rute terkompilasi, termasuk `/memory-kelas`, `/admin/memory-kelas*`, `/api/memories/upload`, ikon statis, robots, sitemap, manifest, dan opengraph-image. |

Smoke test production pada environment ini memverifikasi:

- `/dashboard` dan `/projects/kasirkita` mengembalikan `307` dengan `Location: /memory-kelas`.
- `/memory-kelas` mengembalikan `200` dan CSP memuat `media-src` Vercel Blob, `connect-src https://vercel.com`, serta nonce per request.
- `/manifest.webmanifest` memakai ikon `?v=2`, `/icon.svg` berisi teks `XII`, dan `/favicon.ico` tersedia.
- `/` menampilkan teks Memory dan `aria-label="XII RPL 1, kembali ke beranda"`.
- `POST /api/memories/upload` tanpa sesi mengembalikan `401`.
- Service worker `karyakelas-static-v2` tidak menangani request media atau `Range`.

QA manual yang masih perlu dilakukan (butuh database dan Blob nyata):

- Marquee: kecepatan, pause hover/focus/tombol, perilaku `prefers-reduced-motion`, dan lightbox hanya melewati foto asli.
- Player video: kontrol, keyboard, hanya satu video berputar, error/retry, putar ulang, dan layar penuh (termasuk iOS).
- Admin Memory: tambah/edit/hapus foto, cropper, upload video multipart + progress + batal, slider poster, filter tipe, dan paginasi.
- Logo/ikon di 16/32/48/180/192/512 px sudah diperiksa secara visual dari hasil render Sharp; favicon `.ico` belum diuji di browser nyata.

Belum diverifikasi karena keterbatasan environment:

- Migrasi `20261128120000_add_class_memories` **belum diterapkan** ke database. Environment ini tidak menjalankan `db:migrate`/`db:deploy` karena `DATABASE_URL` bukan database lokal dan database tidak boleh disentuh. Tabel `class_memories` harus dibuat lewat langkah deployment di atas.
- Halaman yang membaca database (termasuk isi `/memory-kelas`, marquee, player, dan admin Memory) belum bisa dirender di environment ini: koneksi database ditolak (`ER_ACCESS_DENIED_ERROR`). Yang terverifikasi adalah build, typecheck, unit test, redirect, CSP, manifest, ikon, dan respons 401 route upload.
- Upload video Vercel Blob nyata (token valid, multipart, progress, callback, dan penghapusan blob) belum diuji.
- Dukungan `Range`/`206` untuk seek video produksi dan perilaku seek di Safari/iOS belum diuji.
- Pembersihan blob yatim best-effort: menutup tab secara paksa setelah upload dapat meninggalkan blob `memories/videos/` yang tidak direferensikan database.
- E2E browser otomatis dan integration test MySQL.

## Struktur singkat

```text
src/
  app/                  # route App Router (memory-kelas, admin, api)
  components/           # UI, brand, layout, admin, memory, profiles
  lib/                  # validasi, query, security, storage, env
  server/actions/       # Server Actions (memory, project, profil)
prisma/
  schema.prisma
  migrations/
  seed.ts
tests/
  unit/                 # Vitest unit test
docs/
  memory-kelas/         # catatan desain Memory
  phase-1/ ... phase-9/
  audit-2026-11/        # audit performa, SEO, a11y, keamanan, dan laporan
```
