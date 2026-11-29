import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MemoryForm } from "@/components/admin/MemoryForm";
import { safeAdminReturnPath } from "@/lib/admin/paths";
import { requireAdmin } from "@/lib/auth/guards";
import { cn } from "@/lib/cn";
import { env } from "@/lib/env";
import { getAdminMemory } from "@/lib/memory/queries";
import { parseAdminId } from "@/lib/validation/admin";
import styles from "../../../admin.module.css";

export const metadata: Metadata = {
  title: "Edit Memory",
};

type Params = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function EditMemoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id: rawId } = await params;
  const id = parseAdminId(rawId);

  if (!id) {
    notFound();
  }

  await requireAdmin(`/admin/memory-kelas/${id}/edit`);

  const memory = await getAdminMemory(id);

  if (!memory) {
    notFound();
  }

  const search = await searchParams;
  const returnTo = safeAdminReturnPath(
    firstParam(search.returnTo),
    "/admin/memory-kelas",
  );

  return (
    <section className={cn("container", styles.page)}>
      <div className={styles.headerText}>
        <p className={styles.eyebrow}>Memory</p>
        <h1 className={styles.title}>Edit Memory</h1>
        <p className={styles.text}>
          Perbarui judul, keterangan, tanggal, status, atau media. Tanpa media
          baru, media saat ini tetap dipakai.
        </p>
      </div>

      <MemoryForm
        memory={memory}
        returnTo={returnTo}
        maxVideoMb={env.MEMORY_MAX_VIDEO_MB}
      />
    </section>
  );
}
