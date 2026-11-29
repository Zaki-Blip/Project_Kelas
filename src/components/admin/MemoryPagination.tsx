import Link from "next/link";

import type { AdminMemoryTypeFilter } from "@/lib/memory/types";
import { getPaginationItems } from "@/lib/projects/pagination";
import styles from "./AdminPagination.module.css";

type MemoryPaginationProps = {
  filter: AdminMemoryTypeFilter;
  currentPage: number;
  totalPages: number;
};

function pageHref(filter: AdminMemoryTypeFilter, page: number): string {
  const params = new URLSearchParams();

  if (filter === "IMAGE") {
    params.set("tipe", "foto");
  } else if (filter === "VIDEO") {
    params.set("tipe", "video");
  }

  if (page > 1) {
    params.set("halaman", String(page));
  }

  const query = params.toString();

  return query ? `/admin/memory-kelas?${query}` : "/admin/memory-kelas";
}

export function MemoryPagination({
  filter,
  currentPage,
  totalPages,
}: MemoryPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const items = getPaginationItems(currentPage, totalPages);

  return (
    <nav className={styles.nav} aria-label="Navigasi halaman memory kelas">
      {currentPage > 1 ? (
        <Link href={pageHref(filter, currentPage - 1)} className={styles.control} rel="prev">
          ← Sebelumnya
        </Link>
      ) : (
        <span className={styles.disabled} aria-disabled="true">
          ← Sebelumnya
        </span>
      )}

      <ol className={styles.list}>
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <li key={`ellipsis-${index}`} className={styles.ellipsis} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              {item === currentPage ? (
                <span className={styles.current} aria-current="page">
                  {item}
                </span>
              ) : (
                <Link
                  href={pageHref(filter, item)}
                  className={styles.control}
                  aria-label={`Halaman ${item}`}
                >
                  {item}
                </Link>
              )}
            </li>
          ),
        )}
      </ol>

      {currentPage < totalPages ? (
        <Link href={pageHref(filter, currentPage + 1)} className={styles.control} rel="next">
          Berikutnya →
        </Link>
      ) : (
        <span className={styles.disabled} aria-disabled="true">
          Berikutnya →
        </span>
      )}
    </nav>
  );
}
