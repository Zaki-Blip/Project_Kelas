import type { Metadata } from "next";

import { MemoryPagination } from "@/components/memory/MemoryPagination";
import { MemoryMarquee } from "@/components/memory/MemoryMarquee";
import { MemoryVideoPlayer } from "@/components/memory/MemoryVideoPlayer";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import {
  MEMORY_PHOTO_LIMIT,
  MEMORY_VIDEO_PAGE_SIZE,
} from "@/lib/memory/constants";
import { toIsoDuration } from "@/lib/memory/format";
import {
  getMemoryPhotos,
  getMemoryVideoPage,
} from "@/lib/memory/queries";
import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";
import { parseMemoryPage } from "@/lib/validation/memory";
import styles from "./memory-kelas.module.css";

export const metadata: Metadata = {
  title: "Memory",
  description: "Foto dan video kenangan kelas XII RPL 1.",
  alternates: {
    canonical: "/memory-kelas",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/memory-kelas",
    siteName: SITE_NAME,
    title: "Memory — KaryaKelas",
    description: "Foto dan video kenangan kelas XII RPL 1.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Memory — KaryaKelas",
    description: "Foto dan video kenangan kelas XII RPL 1.",
    images: [DEFAULT_OG_IMAGE],
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function MemoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const page = parseMemoryPage(params.halaman);
  const [photos, videoPage] = await Promise.all([
    getMemoryPhotos(MEMORY_PHOTO_LIMIT),
    getMemoryVideoPage(page),
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(videoPage.total / MEMORY_VIDEO_PAGE_SIZE),
  );
  const pageOutOfRange = videoPage.total > 0 && page > totalPages;
  const start =
    videoPage.items.length > 0 ? (page - 1) * MEMORY_VIDEO_PAGE_SIZE + 1 : 0;
  const end = videoPage.items.length > 0 ? start + videoPage.items.length - 1 : 0;
  const hasAnyContent = photos.length > 0 || videoPage.total > 0;

  const listItems = [
    ...photos.map((photo, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "ImageObject",
        name: photo.title,
        description: photo.caption ?? photo.title,
        thumbnailUrl: absoluteUrl(photo.mediaUrl),
        contentUrl: absoluteUrl(photo.mediaUrl),
        uploadDate: photo.createdAt,
      },
    })),
    ...videoPage.items.map((video, index) => ({
      "@type": "ListItem",
      position: photos.length + index + 1,
      item: {
        "@type": "VideoObject",
        name: video.title,
        description: video.caption ?? video.title,
        thumbnailUrl: absoluteUrl(video.posterUrl),
        contentUrl: absoluteUrl(video.mediaUrl),
        uploadDate: video.createdAt,
        duration: toIsoDuration(video.durationSeconds),
      },
    })),
  ];

  const pageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "Memory",
        url: absoluteUrl("/memory-kelas"),
        description: "Foto dan video kenangan kelas XII RPL 1.",
        isPartOf: { "@id": `${SITE_URL.toString()}#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: listItems.length,
          itemListElement: listItems,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Memory",
            item: absoluteUrl("/memory-kelas"),
          },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={pageJsonLd} />
      <section className={cn("container", styles.page)}>
        <header className={styles.header}>
          <div className={styles.headerRow}>
            <h1 className={styles.title}>Memory</h1>
            <span className={styles.count}>{photos.length + videoPage.total}</span>
          </div>
        </header>

        {!hasAnyContent ? (
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>Belum ada memory.</h2>
            <p className={styles.emptyText}>Foto dan video akan tampil di sini.</p>
          </div>
        ) : null}

        <section className={styles.section} aria-labelledby="memory-foto">
          <div className={styles.sectionHead}>
            <h2 id="memory-foto" className={styles.sectionTitle}>
              Foto
            </h2>
            <span className={styles.sectionCount}>{photos.length} foto</span>
          </div>

          {photos.length > 0 ? (
            <MemoryMarquee photos={photos} />
          ) : (
            <p className={styles.sectionEmpty}>Belum ada foto.</p>
          )}
        </section>

        <section className={styles.section} aria-labelledby="memory-video">
          <div className={styles.sectionHead}>
            <h2 id="memory-video" className={styles.sectionTitle}>
              Video
            </h2>
            <span className={styles.sectionCount}>{videoPage.total} video</span>
          </div>

          <p className={styles.results} aria-live="polite">
            {pageOutOfRange
              ? "Halaman tidak tersedia."
              : videoPage.total === 0
                ? "Belum ada video."
                : `Menampilkan ${start}–${end} dari ${videoPage.total} video`}
          </p>

          {pageOutOfRange ? (
            <div className={styles.empty}>
              <h2 className={styles.emptyTitle}>Halaman tidak tersedia.</h2>
              <Button href="/memory-kelas">Ke Halaman Pertama</Button>
            </div>
          ) : videoPage.items.length === 0 ? (
            <p className={styles.sectionEmpty}>Belum ada video.</p>
          ) : (
            <>
              <div className={styles.videoGrid}>
                {videoPage.items.map((video) => (
                  <MemoryVideoPlayer key={video.id} video={video} />
                ))}
              </div>
              <MemoryPagination
                currentPage={page}
                totalPages={totalPages}
                basePath="/memory-kelas"
                pageParam="halaman"
              />
            </>
          )}
        </section>
      </section>
    </>
  );
}
