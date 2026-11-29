import Image from "next/image";
import Link from "next/link";

import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { formatMediaDuration, formatTakenAt } from "@/lib/memory/format";
import type { AdminMemoryData } from "@/lib/memory/types";
import { deleteMemoryAction } from "@/server/actions/admin-memories";
import styles from "./MemoryTable.module.css";

type MemoryTableProps = {
  memories: AdminMemoryData[];
  returnTo: string;
};

export function MemoryTable({ memories, returnTo }: MemoryTableProps) {
  return (
    <ul className={styles.grid}>
      {memories.map((memory) => {
        const thumbnail =
          memory.type === "VIDEO" ? memory.posterUrl : memory.mediaUrl;

        return (
          <li key={memory.id} className={styles.card}>
            <div className={styles.media}>
              {thumbnail ? (
                <Image
                  src={thumbnail}
                  alt={memory.caption || memory.title}
                  width={640}
                  height={360}
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 320px"
                  className={styles.image}
                />
              ) : (
                <span className={styles.mediaPlaceholder}>Tidak ada media</span>
              )}
              <span className={styles.typeBadge}>
                {memory.type === "VIDEO" ? "Video" : "Foto"}
              </span>
            </div>

            <div className={styles.body}>
              <div className={styles.titleRow}>
                <h3 className={styles.title}>{memory.title}</h3>
                <span
                  className={
                    memory.isPublished ? styles.statusOn : styles.statusOff
                  }
                >
                  {memory.isPublished ? "Tampil" : "Draf"}
                </span>
              </div>
              <p className={styles.date}>
                <time dateTime={memory.takenAt}>{formatTakenAt(memory.takenAt)}</time>
                <span aria-hidden="true"> · </span>
                urutan {memory.sortOrder}
              </p>
              {memory.type === "VIDEO" && memory.durationSeconds ? (
                <p className={styles.meta}>
                  Durasi {formatMediaDuration(memory.durationSeconds)}
                </p>
              ) : null}
              {memory.caption ? (
                <p className={styles.caption}>{memory.caption}</p>
              ) : null}
            </div>

            <div className={styles.actions}>
              <Link
                href={`/admin/memory-kelas/${memory.id}/edit`}
                className={styles.actionLink}
              >
                Edit
              </Link>
              <ConfirmDeleteButton
                action={deleteMemoryAction}
                fields={{ memoryId: memory.id, returnTo }}
                title="Hapus memory?"
                description="Memory ini akan dihapus dari halaman Memory beserta file media di penyimpanan. Tindakan ini tidak bisa dibatalkan."
                confirmLabel="Hapus Memory"
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
