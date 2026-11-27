import Link from "next/link";

import { getPaginationItems } from "@/lib/projects/pagination";
import styles from "./GalleryPagination.module.css";

type GalleryPaginationProps = {
  currentPage: number;
  totalPages: number;
};

function pageHref(page: number): string {
  return page <= 1 ? "/galeri-kelas" : `/galeri-kelas?page=${page}`;
}

export function GalleryPagination({
  currentPage,
  totalPages,
}: GalleryPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const items = getPaginationItems(currentPage, totalPages);

  return (
    <nav className={styles.nav} aria-label="Navigasi halaman galeri kelas">
      {currentPage > 1 ? (
        <Link href={pageHref(currentPage - 1)} className={styles.control} rel="prev">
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
            <li key={`ellipsis-${index}`}>
              <span className={styles.ellipsis} aria-hidden="true">
                …
              </span>
            </li>
          ) : (
            <li key={item}>
              {item === currentPage ? (
                <span className={styles.current} aria-current="page">
                  {item}
                </span>
              ) : (
                <Link href={pageHref(item)} className={styles.control}>
                  {item}
                </Link>
              )}
            </li>
          ),
        )}
      </ol>

      {currentPage < totalPages ? (
        <Link href={pageHref(currentPage + 1)} className={styles.control} rel="next">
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
