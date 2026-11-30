import Link from "next/link";

import { BrandMark } from "@/components/brand/BrandMark";
import { getCurrentUser } from "@/lib/auth/session";
import { cn } from "@/lib/cn";
import styles from "./SiteFooter.module.css";

export async function SiteFooter() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "ADMIN";

  return (
    <footer className={styles.footer}>
      <div className={cn("container", styles.inner)}>
        <div className={styles.brandBlock}>
          <Link href="/" className={styles.brand} aria-label="XII RPL 1, kembali ke beranda">
            <BrandMark size={36} decorative />
            <span>KaryaKelas</span>
          </Link>
          <p className={styles.description}>
            Foto dan video kenangan kelas XII RPL 1.
          </p>
        </div>

        <nav className={styles.nav} aria-label="Navigasi footer">
          <Link href="/">Beranda</Link>
          <Link href="/memory-kelas">Memory</Link>
          <Link href="/profil-kelas">Profil</Link>
          <Link href="/laporan-pkl">Laporan PKL</Link>
          {isAdmin ? <Link href="/admin/memory-kelas">Admin</Link> : null}
          <Link href="/about">Tentang</Link>
        </nav>

        <p className={styles.copy}>© 2026 KaryaKelas. XII RPL 1.</p>
      </div>
    </footer>
  );
}
