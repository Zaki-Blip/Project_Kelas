import Link from "next/link";
import { headers } from "next/headers";

import { LogoutButton } from "@/components/auth/LogoutButton";
import { BrandMark } from "@/components/brand/BrandMark";
import { getCurrentUser } from "@/lib/auth/session";
import { cn } from "@/lib/cn";
import styles from "./SiteHeader.module.css";

type NavItem = {
  href: string;
  label: string;
  isActive: (pathname: string) => boolean;
};

export async function SiteHeader() {
  const [user, headerStore] = await Promise.all([getCurrentUser(), headers()]);
  const isAdmin = user?.role === "ADMIN";
  const pathname = (headerStore.get("x-pathname") ?? "/").split(/[?#]/)[0] ?? "/";

  const navItems: NavItem[] = [
    {
      href: "/",
      label: "Beranda",
      isActive: (path) => path === "/",
    },
    {
      href: "/memory-kelas",
      label: "Memory",
      isActive: (path) =>
        path === "/memory-kelas" || path.startsWith("/memory-kelas/"),
    },
    {
      href: "/profil-kelas",
      label: "Profil",
      isActive: (path) =>
        path === "/profil-kelas" || path.startsWith("/profil-kelas/"),
    },
    {
      href: "/laporan-pkl",
      label: "Laporan PKL",
      isActive: (path) =>
        path === "/laporan-pkl" || path.startsWith("/laporan-pkl/"),
    },
    ...(isAdmin
      ? [
          {
            href: "/admin/memory-kelas",
            label: "Admin",
            isActive: (path: string) =>
              path === "/admin" || path.startsWith("/admin/"),
          },
        ]
      : []),
    {
      href: "/about",
      label: "Tentang",
      isActive: (path) => path === "/about",
    },
  ];

  return (
    <header className={styles.header}>
      <div className={cn("container", styles.inner)}>
        <Link href="/" className={styles.brand} aria-label="XII RPL 1, kembali ke beranda">
          <BrandMark size={40} decorative />
          <span className={styles.brandName}>KaryaKelas</span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Navigasi utama">
          {navItems.map((item) => {
            const active = item.isActive(pathname);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={styles.navLink}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.desktopActions}>
          {user?.role === "ADMIN" ? (
            <>
              <span className={styles.userName} title={user.fullName}>
                {user.fullName} (Admin)
              </span>
              <LogoutButton variant="ghost" />
            </>
          ) : null}
        </div>

        <details className={styles.mobileMenu} suppressHydrationWarning>
          <summary className={styles.menuButton}>Menu</summary>
          <nav className={styles.mobileNav} aria-label="Navigasi mobile">
            {navItems.map((item) => {
              const active = item.isActive(pathname);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={styles.mobileNavLink}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}

            {user?.role === "ADMIN" ? (
              <>
                <p className={styles.mobileUser}>
                  Masuk sebagai <strong>{user.fullName}</strong> (Admin)
                </p>
                <div className={styles.mobileLogout}>
                  <LogoutButton fullWidth variant="outline" />
                </div>
              </>
            ) : null}
          </nav>
        </details>
      </div>
    </header>
  );
}
