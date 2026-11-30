import type { Metadata } from "next";

import { AboutFlipCards } from "@/components/explain/AboutFlipCards";
import { AboutRoleGuide } from "@/components/explain/AboutRoleGuide";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Tentang KaryaKelas.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/about",
    siteName: SITE_NAME,
    title: "Tentang KaryaKelas",
    description: "Tentang KaryaKelas.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tentang KaryaKelas",
    description: "Tentang KaryaKelas.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function AboutPage() {
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Tentang KaryaKelas",
    url: absoluteUrl("/about"),
    isPartOf: { "@id": `${SITE_URL.toString()}#website` },
    mainEntity: {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL.toString()}#organization`,
      name: SITE_NAME,
      url: SITE_URL.toString(),
      logo: absoluteUrl("/icons/icon-512.png?v=2"),
      description: "Foto dan video kenangan kelas XII RPL 1.",
    },
  };

  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <section className={cn("container", styles.hero)}>
        <p className={styles.eyebrow}>Tentang</p>
        <h1 className={styles.title}>Ruang untuk kenangan kelas.</h1>
        <p className={styles.lead}>
          KaryaKelas menyimpan foto dan video kenangan kelas XII RPL 1.
        </p>
        <div className={styles.actions}>
          <Button href="/memory-kelas" size="lg">
            Buka Memory
          </Button>
          <Button href="/" variant="outline" size="lg">
            Ke Beranda
          </Button>
        </div>
      </section>

      <section
        className={styles.guideSection}
        aria-labelledby="peran-karyakelas"
      >
        <div className="container">
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>Alur & Peran</p>
            <h2 id="peran-karyakelas" className={styles.sectionTitle}>
              Bagaimana KaryaKelas bekerja untukmu?
            </h2>
            <p className={styles.sectionText}>
              Pilih peran di bawah untuk melihat apa saja yang bisa kamu lakukan di dalam aplikasi.
            </p>
          </div>
          <AboutRoleGuide />
        </div>
      </section>

      <section
        className={styles.principlesSection}
        aria-labelledby="kenapa-karyakelas"
      >
        <div className="container">
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>Kenapa KaryaKelas?</p>
            <h2 id="kenapa-karyakelas" className={styles.sectionTitle}>
              Tiga hal, satu kelas.
            </h2>
            <p className={styles.sectionText}>
              Klik kartu untuk membalik dan melihat penjelasannya.
            </p>
          </div>
          <AboutFlipCards />
        </div>
      </section>
    </>
  );
}
