import type { Metadata } from "next";

import { MemoryForm } from "@/components/admin/MemoryForm";
import { safeAdminReturnPath } from "@/lib/admin/paths";
import { requireAdmin } from "@/lib/auth/guards";
import { cn } from "@/lib/cn";
import { env } from "@/lib/env";
import styles from "../../admin.module.css";

export const metadata: Metadata = {
  title: "Tambah Memory",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function NewMemoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin("/admin/memory-kelas/new");

  const params = await searchParams;
  const returnTo = safeAdminReturnPath(
    firstParam(params.returnTo),
    "/admin/memory-kelas",
  );

  return (
    <section className={cn("container", styles.page)}>
      <div className={styles.headerText}>
        <p className={styles.eyebrow}>Memory</p>
        <h1 className={styles.title}>Tambah Memory</h1>
        <p className={styles.text}>
          Pilih jenis memory, isi detailnya, lalu unggah foto hasil crop atau
          video beserta posternya.
        </p>
      </div>

      <MemoryForm returnTo={returnTo} maxVideoMb={env.MEMORY_MAX_VIDEO_MB} />
    </section>
  );
}
