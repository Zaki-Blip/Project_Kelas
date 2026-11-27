import type { Metadata } from "next";

import { ClassGallery } from "@/components/gallery/ClassGallery";
import { GalleryPagination } from "@/components/gallery/GalleryPagination";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { GALLERY_PAGE_SIZE } from "@/lib/gallery/constants";
import { getGalleryPage } from "@/lib/gallery/queries";
import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo";
import { parseGalleryPage } from "@/lib/validation/gallery";
import styles from "./galeri-kelas.module.css";

export const metadata: Metadata = {
  title: "Galeri Kelas",
  description: "Dokumentasi foto kegiatan kelas XII RPL 1, terbaru lebih dulu.",
  alternates: {
    canonical: "/galeri-kelas",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/galeri-kelas",
    siteName: "KaryaKelas",
    title: "Galeri Kelas — KaryaKelas",
    description: "Dokumentasi foto kegiatan kelas XII RPL 1, terbaru lebih dulu.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Galeri Kelas — KaryaKelas",
    description: "Dokumentasi foto kegiatan kelas XII RPL 1, terbaru lebih dulu.",
    images: [DEFAULT_OG_IMAGE],
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ClassGalleryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const page = parseGalleryPage(params.page);
  const result = await getGalleryPage(page);
  const totalPages = Math.max(1, Math.ceil(result.total / GALLERY_PAGE_SIZE));
  const pageOutOfRange = result.total > 0 && page > totalPages;
  const start = result.items.length > 0 ? (page - 1) * GALLERY_PAGE_SIZE + 1 : 0;
  const end = result.items.length > 0 ? start + result.items.length - 1 : 0;
  const galleryJsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: "Galeri Kelas XII RPL 1",
    url: absoluteUrl("/galeri-kelas"),
    isPartOf: { "@id": `${SITE_URL.toString()}#website` },
    image: result.items.map((photo) => absoluteUrl(photo.imagePath)),
  };

  return (
    <>
      <JsonLd data={galleryJsonLd} />
      <section className={cn("container", styles.page)}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Dokumentasi</p>
          <div className={styles.headerRow}>
            <h1 className={styles.title}>Galeri Kelas</h1>
            <span className={styles.count}>{result.total} foto</span>
          </div>
          <p className={styles.text}>
            Momen dan kegiatan kelas XII RPL 1. Foto terbaru tampil lebih dulu.
          </p>
        </header>

        <p className={styles.results} aria-live="polite">
          {pageOutOfRange
            ? `Halaman ${page} tidak memiliki foto.`
            : result.total === 0
              ? "Belum ada foto."
              : `Menampilkan ${start}–${end} dari ${result.total} foto`}
        </p>

        {pageOutOfRange ? (
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>Halaman ini tidak memiliki foto.</h2>
            <p className={styles.emptyText}>
              Kembali ke halaman pertama untuk melihat foto yang tersedia.
            </p>
            <div>
              <Button href="/galeri-kelas">Ke Halaman Pertama</Button>
            </div>
          </div>
        ) : result.items.length === 0 ? (
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>Belum ada foto.</h2>
            <p className={styles.emptyText}>
              Foto kegiatan yang ditambahkan pengelola akan tampil di sini.
            </p>
          </div>
        ) : (
          <>
            <h2 className="visuallyHidden">Daftar foto kegiatan</h2>
            <ClassGallery photos={result.items} />
            <GalleryPagination currentPage={page} totalPages={totalPages} />
          </>
        )}
      </section>
    </>
  );
}
