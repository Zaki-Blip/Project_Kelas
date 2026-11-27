import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/security/urls";
import styles from "../auth-card.module.css";

export const metadata: Metadata = {
  title: "Masuk Admin",
  alternates: {
    canonical: "/login",
  },
  robots: {
    index: false,
    follow: false,
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const nextPath = safeNextPath(firstParam(params.next));
  const currentUser = await getCurrentUser();

  if (currentUser?.role === "ADMIN") {
    redirect(nextPath);
  }

  const notice =
    firstParam(params.expired) === "1"
      ? "Sesi berakhir. Silakan masuk lagi."
      : undefined;

  return (
    <section className={styles.card}>
      <p className={styles.eyebrow}>Admin</p>
      <h1 className={styles.title}>Masuk Admin</h1>
      <p className={styles.text}>
        Halaman ini khusus pengelola KaryaKelas. Pengunjung tidak perlu masuk
        untuk melihat galeri, profil kelas, dan detail proyek.
      </p>
      <LoginForm nextPath={nextPath} notice={notice} />
    </section>
  );
}
