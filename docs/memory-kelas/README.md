# Memory — catatan desain

Dokumen ini merangkum keputusan teknis fitur Memory. Kode utama ada di:

- `src/app/(app)/memory-kelas/` — halaman publik.
- `src/app/(app)/admin/memory-kelas/` — panel admin.
- `src/app/api/memories/upload/route.ts` — token upload video.
- `src/components/memory/` — marquee, pemutar video, lightbox, dan paginasi.
- `src/lib/memory/` — query, tipe, format, matematika marquee, dan crop foto.
- `src/server/actions/admin-memories.ts` — CRUD, verifikasi, rollback, cleanup.
- `src/lib/storage/verify-video.ts` — verifikasi video di server.

## Model data

`ClassMemory` (`class_memories`) menyimpan satu baris untuk foto atau video:

- `type` (`IMAGE`/`VIDEO`), `title`, `caption`, `takenAt`.
- `mediaUrl` (foto 1600×1200 atau video), `posterUrl` (wajib untuk video).
- `width`, `height`, `durationSeconds`, `mimeType`, `sizeBytes`.
- `isPublished`, `sortOrder`, `createdAt`, `updatedAt`.
- Indeks `(isPublished, type, takenAt DESC)`.

Urutan publik: `takenAt DESC`, `sortOrder ASC`, `createdAt DESC`, `id DESC`. Foto maksimal 40 untuk marquee; video 9 per halaman.

Migrasi `20261128120000_add_class_memories` hanya menambah tabel dan indeks (aditif). Tidak ada drop/rename tabel lama.

## Upload foto

1. Admin memilih foto di `MemoryCropper` (react-easy-crop, 4:3).
2. Browser memotong ke 1600×1200, WebP kualitas menurun bertahap, JPEG fallback.
3. Hanya file hasil crop yang dikirim lewat Server Action.
4. `storeValidatedImage()` memeriksa MIME, magic byte, ukuran (≤3 MB), lalu menulis ke `memories/images/`.
5. Blob baru dihapus bila database gagal; blob lama dihapus setelah update sukses.

## Upload video

Server Action Vercel dibatasi ~4,5 MB, sehingga video tidak pernah melewati server aplikasi.

1. Browser memilih MP4/WebM. Metadata (durasi, lebar, tinggi) dibaca dari elemen video lokal.
2. Poster 1280×720 dibuat dari frame yang dipilih (slider 0..durasi) melalui canvas, lalu disimpan sebagai `File` WebP/JPEG.
3. Tombol **Unggah video** memanggil `upload()` dari `@vercel/blob/client` dengan:
   - `handleUploadUrl: "/api/memories/upload"`,
   - `multipart: true`,
   - `AbortController` untuk tombol batal,
   - progress dari `onUploadProgress`.
4. Route memakai `handleUpload` (dari `@vercel/blob/client`) dan hanya mengizinkan:
   - sesi admin (`requireAdminApi`: 401/403),
   - origin yang sama,
   - rate limit per admin,
   - `video/mp4` atau `video/webm`,
   - ukuran ≤ `MEMORY_MAX_VIDEO_MB`,
   - pathname `memories/videos/`,
   - `addRandomSuffix: true`.
5. Setelah upload selesai, Server Action menyimpan baris dengan memverifikasi URL:
   - Blob HTTPS + folder `memories/videos/`,
   - `head()`: objek ada, ukuran ≤ batas, `contentType` di allowlist,
   - Range `bytes=0-15` + magic byte (MP4 `ftyp`, WebM `1A 45 DF A3`).
6. Poster dikirim sebagai file terpisah di FormData dan disimpan ke `memories/posters/`.
7. Bila verifikasi/poster/database gagal, blob baru dihapus. Saat mengganti atau menghapus memory, video dan poster lama dibersihkan.

### Blob yatim

Tombol **Batal** memanggil `discardMemoryUploadAction()` yang hanya menghapus URL `memories/` yang belum direferensikan tabel `class_memories`. Ini best-effort: menutup tab secara paksa setelah upload dapat meninggalkan blob. Tidak ada sweeper terjadwal.

## Marquee foto

- CSS murni: track berisi dua set identik, animasi `translate3d(0) → translate3d(-50%)`.
- Durasi `max(45, jumlahFoto × 8)` detik lewat CSS variable `--memory-marquee-duration`.
- Set kedua `aria-hidden` + `inert` + `tabIndex -1`.
- Jika foto sedikit, set diulang hingga setengah track lebih lebar dari viewport (`getMarqueeRepeatCount`).
- Pause: hover, `:focus-within`, pointer down, dan tombol "Jeda/Putar gerakan".
- `prefers-reduced-motion: reduce`: animasi dimatikan, set duplikat disembunyikan, baris menjadi scroll horizontal + scroll-snap.
- Lightbox hanya menerima daftar foto asli; duplikat tidak menambah item navigasi.

## Pemutar video

- Tidak ada autoplay; render pertama hanya poster + tombol putar + durasi.
- `preload="none"`, `playsInline`, `poster`.
- Kontrol kustom setelah diputar: play/pause, ±10 detik, slider dengan `aria-valuetext`, waktu, mute, fullscreen (fallback `webkitEnterFullscreen`).
- Keyboard: Spasi/K, ←/→ ±5 detik, J/L ±10 detik, M, F. Slider dikecualikan dari shortcut.
- Event bus `memory-video-play` menjeda video lain.
- Error menampilkan pesan + tombol coba lagi; selesai menampilkan tombol putar ulang.

## Logo dan ikon

- `BrandMark` adalah sumber tunggal SVG untuk UI: "XII" di atas, "RPL 1" di bawah.
- `src/app/icon.svg` memakai warna literal untuk favicon.
- `scripts/generate-brand-icons.mjs` menghasilkan PNG 16/32/48/180/192/512, maskable 192/512, dan `favicon.ico` (ICO berisi PNG 16/32/48) dengan Sharp/librsvg dan font sistem.
- Ikon 16/32 px memakai varian penuh (tanpa border) agar teks lebih terbaca.
- Versi cache dinaikkan: `?v=2` pada manifest/metadata dan `karyakelas-static-v2` di service worker.

## CSP dan service worker

- `media-src 'self' https://*.public.blob.vercel-storage.com`.
- `connect-src 'self' https://vercel.com https://*.public.blob.vercel-storage.com` — `@vercel/blob/client` memakai `https://vercel.com/api/blob` (lihat `node_modules/@vercel/blob`).
- Service worker mengabaikan request `Range`, video/audio, dan path media; hanya aset statis yang di-cache.

## Batasan yang diketahui

- Migrasi belum dijalankan pada database target; halaman bergantung pada tabel baru.
- Upload video nyata, multipart, dan penghapusan Blob belum diuji tanpa token/store.
- Seek dan Range 206 belum diuji di Safari/iOS.
- Pembersihan blob yatim tidak 100% andal untuk tab yang ditutup paksa.
- `next/image` menerima poster/URL Blob; seed demo memakai `/seed/memories/` dan hanya untuk foto.
