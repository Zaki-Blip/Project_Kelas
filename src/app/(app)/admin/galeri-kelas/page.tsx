import type { Metadata } from "next";

import { AdminNotice } from "@/components/admin/AdminNotice";
import { GalleryPhotoTable } from "@/components/admin/GalleryPhotoTable";
import { Button } from "@/components/ui/Button";
import { getAdminNotice } from "@/lib/admin/notices";
import { requireAdmin } from "@/lib/auth/guards";
import { cn } from "@/lib/cn";
import { getAdminGalleryPhotos } from "@/lib/gallery/queries";
import styles from "../admin.module.css";

export const metadata: Metadata = {
  title: "Galeri Kelas",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminGalleryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin("/admin/galeri-kelas");

  const params = await searchParams;
  const notice = getAdminNotice(firstParam(params.notice));
  const photos = await getAdminGalleryPhotos();
  const returnTo = "/admin/galeri-kelas";

  return (
    <section className={cn("container", styles.page)}>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>Pengelola</p>
          <h1 className={styles.title}>Galeri Kelas</h1>
          <p className={styles.text}>
            Kelola foto kegiatan kelas. Foto terbaru tampil lebih dulu di halaman
            galeri.
          </p>
        </div>
        <div className={styles.searchActions}>
          <Button href="/galeri-kelas" variant="outline">
            Lihat Halaman
          </Button>
          <Button href="/admin/galeri-kelas/new">Tambah Foto</Button>
        </div>
      </div>

      <AdminNotice notice={notice} />

      <div className={styles.resultsRow}>
        <div className={styles.sectionHeading}>
          <h2 className={styles.sectionTitle}>Daftar Foto</h2>
          <p className={styles.text}>
            Setiap foto memakai area 4:3. Deskripsi dipakai sebagai teks alternatif
            dan isi lightbox.
          </p>
        </div>
        <span className={styles.countBadge}>{photos.length} foto</span>
      </div>

      {photos.length > 0 ? (
        <GalleryPhotoTable photos={photos} returnTo={returnTo} />
      ) : (
        <div className={styles.empty}>
          <h3 className={styles.emptyTitle}>Belum ada foto.</h3>
          <p className={styles.emptyText}>
            Tambahkan foto kegiatan pertama agar galeri kelas mulai terisi.
          </p>
          <Button href="/admin/galeri-kelas/new">Tambah Foto</Button>
        </div>
      )}
    </section>
  );
}
