import Image from "next/image";
import Link from "next/link";

import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import type { AdminGalleryPhotoData } from "@/lib/gallery/types";
import { deleteGalleryPhotoAction } from "@/server/actions/admin-gallery";
import styles from "./GalleryPhotoTable.module.css";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(value: string): string {
  return dateFormatter.format(new Date(`${value}T00:00:00.000Z`));
}

type GalleryPhotoTableProps = {
  photos: AdminGalleryPhotoData[];
  returnTo: string;
};

export function GalleryPhotoTable({ photos, returnTo }: GalleryPhotoTableProps) {
  return (
    <ul className={styles.grid}>
      {photos.map((photo) => (
        <li key={photo.id} className={styles.card}>
          <div className={styles.media}>
            <Image
              src={photo.imagePath}
              alt={photo.description}
              width={640}
              height={480}
              sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 320px"
              className={styles.image}
            />
          </div>

          <div className={styles.body}>
            <p className={styles.description}>{photo.description}</p>
            <p className={styles.date}>
              <time dateTime={photo.activityDate}>
                {formatDate(photo.activityDate)}
              </time>
            </p>
          </div>

          <div className={styles.actions}>
            <Link
              href={`/admin/galeri-kelas/${photo.id}/edit`}
              className={styles.actionLink}
            >
              Edit
            </Link>
            <ConfirmDeleteButton
              action={deleteGalleryPhotoAction}
              fields={{ photoId: photo.id, returnTo }}
              title="Hapus foto galeri?"
              description="Foto ini akan dihapus dari galeri dan penyimpanan. Tindakan ini tidak bisa dibatalkan."
              confirmLabel="Hapus Foto"
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
