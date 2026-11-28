import type { Metadata } from "next";

import { GalleryPhotoForm } from "@/components/admin/GalleryPhotoForm";
import { safeAdminReturnPath } from "@/lib/admin/paths";
import { requireAdmin } from "@/lib/auth/guards";
import { cn } from "@/lib/cn";
import styles from "../../admin.module.css";

export const metadata: Metadata = {
  title: "Tambah Foto Galeri",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function NewGalleryPhotoPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin("/admin/galeri-kelas/new");

  const params = await searchParams;
  const returnTo = safeAdminReturnPath(
    firstParam(params.returnTo),
    "/admin/galeri-kelas",
  );

  return (
    <section className={cn("container", styles.page)}>
      <div className={styles.headerText}>
        <p className={styles.eyebrow}>Galeri Kelas</p>
        <h1 className={styles.title}>Tambah Foto</h1>
        <p className={styles.text}>
          Pilih foto, atur area crop 4:3, lalu isi deskripsi dan tanggal kegiatan.
        </p>
      </div>

      <GalleryPhotoForm returnTo={returnTo} />
    </section>
  );
}
