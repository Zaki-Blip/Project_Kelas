import Link from "next/link";
import type { ReactNode } from "react";

import { BrandMark } from "@/components/brand/BrandMark";
import styles from "./auth-layout.module.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="XII RPL 1, kembali ke beranda">
          <BrandMark size={36} decorative />
          <span>KaryaKelas</span>
        </Link>
      </header>
      <main id="konten" className={styles.main}>
        {children}
      </main>
    </div>
  );
}
