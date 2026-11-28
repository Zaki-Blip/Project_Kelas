import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GalleryPhotoForm } from "@/components/admin/GalleryPhotoForm";
import { safeAdminReturnPath } from "@/lib/admin/paths";
import { requireAdmin } from "@/lib/auth/guards";
import { cn } from "@/lib/cn";
import { getAdminGalleryPhoto } from "@/lib/gallery/queries";
import { parseAdminId } from "@/lib/validation/admin";
import styles from "../../../admin.module.css";

export const metadata: Metadata = {
  title: "Edit Foto Galeri",
};

type Params = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function EditGalleryPhotoPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id: rawId } = await params;
  const id = parseAdminId(rawId);

  if (!id) {
    notFound();
  }

  await requireAdmin(`/admin/galeri-kelas/${id}/edit`);

  const photo = await getAdminGalleryPhoto(id);

  if (!photo) {
    notFound();
  }

  const search = await searchParams;
  const returnTo = safeAdminReturnPath(
    firstParam(search.returnTo),
    "/admin/galeri-kelas",
  );

  return (
    <section className={cn("container", styles.page)}>
      <div className={styles.headerText}>
        <p className={styles.eyebrow}>Galeri Kelas</p>
        <h1 className={styles.title}>Edit Foto</h1>
        <p className={styles.text}>
          Perbarui foto, deskripsi, atau tanggal kegiatan. Tanpa foto baru, foto
          saat ini tetap dipakai.
        </p>
      </div>

      <GalleryPhotoForm photo={photo} returnTo={returnTo} />
    </section>
  );
}
