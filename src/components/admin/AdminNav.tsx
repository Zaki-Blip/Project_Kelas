import Link from "next/link";

import { cn } from "@/lib/cn";
import styles from "./AdminNav.module.css";

const navItems = [
  {
    href: "/admin/memory-kelas",
    label: "Memory",
    isActive: (pathname: string) => pathname.startsWith("/admin/memory-kelas"),
  },
  {
    href: "/admin/laporan-pkl",
    label: "Laporan PKL",
    isActive: (pathname: string) => pathname.startsWith("/admin/laporan-pkl"),
  },
  {
    href: "/admin/profil-kelas",
    label: "Profil",
    isActive: (pathname: string) => pathname.startsWith("/admin/profil-kelas"),
  },
  {
    href: "/",
    label: "Lihat Situs",
    isActive: () => false,
  },
] as const;

type AdminNavProps = {
  pathname: string;
};

export function AdminNav({ pathname }: AdminNavProps) {
  return (
    <nav className={styles.nav} aria-label="Navigasi panel pengelola">
      <div className={cn("container", styles.inner)}>
        {navItems.map((item) => {
          const active = item.isActive(pathname);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(styles.link, active && styles.active)}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
