import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { FeedbackSection } from "@/components/feedback/FeedbackSection";
import { HomePlayground } from "@/components/explain/HomePlayground";
import { MemoryMarquee } from "@/components/memory/MemoryMarquee";
import { MemoryVideoPlayer } from "@/components/memory/MemoryVideoPlayer";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { LoadingStatus } from "@/components/ui/LoadingStatus";
import { cn } from "@/lib/cn";
import {
  MEMORY_HOME_PHOTO_LIMIT,
  MEMORY_HOME_VIDEO_LIMIT,
} from "@/lib/memory/constants";
import {
  getLatestMemoryVideos,
  getMemoryPhotos,
} from "@/lib/memory/queries";
import {
  absoluteUrl,
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: "KaryaKelas — Memory" },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: SITE_NAME,
    title: "KaryaKelas — Memory",
    description: "Foto dan video kenangan kelas XII RPL 1.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "KaryaKelas — Memory",
    description: "Foto dan video kenangan kelas XII RPL 1.",
    images: [DEFAULT_OG_IMAGE],
  },
};

type HomeSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function LatestMemoriesHeading() {
  return (
    <div className={styles.latestHead}>
      <div>
        <h2 className={styles.latestTitle}>Memory terbaru</h2>
      </div>
      <Link href="/memory-kelas" className={styles.latestLink}>
        Lihat semua <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

async function LatestMemories() {
  const [photos, videos] = await Promise.all([
    getMemoryPhotos(MEMORY_HOME_PHOTO_LIMIT),
    getLatestMemoryVideos(MEMORY_HOME_VIDEO_LIMIT),
  ]);
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Memory terbaru",
    url: absoluteUrl("/#memory-terbaru"),
    isPartOf: { "@id": `${SITE_URL.toString()}#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: photos.length + videos.length,
      itemListElement: [
        ...photos.map((photo, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: photo.title,
          url: absoluteUrl("/memory-kelas"),
        })),
        ...videos.map((video, index) => ({
          "@type": "ListItem",
          position: photos.length + index + 1,
          name: video.title,
          url: absoluteUrl("/memory-kelas"),
        })),
      ],
    },
  };

  return (
    <>
      <JsonLd data={collectionJsonLd} />
      <section id="memory-terbaru" className={styles.latest}>
        <div className="container">
          <LatestMemoriesHeading />

          {photos.length > 0 ? (
            <MemoryMarquee photos={photos} />
          ) : (
            <p className={styles.latestEmpty}>Belum ada foto.</p>
          )}

          {videos.length > 0 ? (
            <>
              <h3 className={styles.latestSubhead}>Video terbaru</h3>
              <div className={styles.memoryVideoGrid}>
                {videos.map((video) => (
                  <MemoryVideoPlayer key={video.id} video={video} />
                ))}
              </div>
            </>
          ) : null}
        </div>
      </section>
    </>
  );
}

function LatestMemoriesFallback() {
  return (
    <section className={styles.latest} aria-busy="true">
      <div className="container">
        <LatestMemoriesHeading />
        <LoadingStatus label="Memuat memory terbaru…" />
        <div className={styles.latestSkeletonRow} aria-hidden="true">
          {Array.from({ length: 5 }).map((_, index) => (
            <span key={index} className={styles.latestSkeletonCard} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: HomeSearchParams;
}) {
  const params = await searchParams;
  const feedbackSuccess = firstParam(params.feedback) === "success";
  const siteJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL.toString()}#website`,
        name: SITE_NAME,
        url: SITE_URL.toString(),
        description: SITE_DESCRIPTION,
        inLanguage: "id-ID",
        publisher: { "@id": `${SITE_URL.toString()}#organization` },
      },
      {
        "@type": "EducationalOrganization",
        "@id": `${SITE_URL.toString()}#organization`,
        name: SITE_NAME,
        alternateName: "XII RPL 1",
        url: SITE_URL.toString(),
        logo: absoluteUrl("/icons/icon-512.png?v=2"),
        description:
          "Foto dan video kenangan kelas XII RPL 1.",
      },
    ],
  };

  return (
    <>
      <JsonLd data={siteJsonLd} />
      <section className={styles.hero}>
        <div className={cn("container", styles.heroGrid)}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowMark} aria-hidden="true" />
              Memory
            </p>
            <h1 className={styles.title}>
              Kenangan kelas,
              <br />
              <span className={styles.highlight}>dalam satu tempat.</span>
            </h1>
            <p className={styles.lead}>
              Foto dan video kenangan kelas XII RPL 1.
            </p>
            <div className={styles.actions}>
              <Button href="/memory-kelas" size="lg">
                Buka Memory
              </Button>
              <Button href="/about" variant="secondary" size="lg">
                Tentang
              </Button>
            </div>
          </div>

          <div className={styles.visual} aria-hidden="true">
            <div className={styles.visualCard}>
              <div className={styles.visualTop}>
                <span className={styles.windowDots}>
                  <span />
                  <span />
                  <span />
                </span>
                <span className={styles.visualLabel}>memory</span>
              </div>
              <div className={styles.visualBody}>
                <div className={styles.visualSidebar}>
                  <span className={styles.sidebarBrand}>XII</span>
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className={styles.visualContent}>
                  <div className={styles.visualHero}>
                    <span className={styles.visualHeroTitle} />
                    <span className={styles.visualHeroText} />
                    <span className={styles.visualHeroTextShort} />
                    <span className={styles.visualHeroButton} />
                  </div>
                  <div className={styles.visualGrid}>
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className={styles.visualRows}>
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>
            <span className={styles.stickerBlue}>Foto</span>
            <span className={styles.stickerYellow}>Video</span>
          </div>
        </div>
      </section>

      <Suspense fallback={<LatestMemoriesFallback />}>
        <LatestMemories />
      </Suspense>

      <HomePlayground />

      <FeedbackSection showSuccess={feedbackSuccess} />
    </>
  );
}
