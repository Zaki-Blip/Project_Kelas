import type { Metadata } from "next";

import { AdminNotice } from "@/components/admin/AdminNotice";
import { MemoryPagination } from "@/components/admin/MemoryPagination";
import { MemoryTable } from "@/components/admin/MemoryTable";
import { Button } from "@/components/ui/Button";
import { getAdminNotice } from "@/lib/admin/notices";
import { requireAdmin } from "@/lib/auth/guards";
import { cn } from "@/lib/cn";
import { MEMORY_ADMIN_PAGE_SIZE } from "@/lib/memory/constants";
import { getAdminMemories } from "@/lib/memory/queries";
import { parseMemoryPage, parseMemoryTypeFilter } from "@/lib/validation/memory";
import styles from "../admin.module.css";

export const metadata: Metadata = {
  title: "Memory",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminMemoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin("/admin/memory-kelas");

  const params = await searchParams;
  const notice = getAdminNotice(firstParam(params.notice));
  const filter = parseMemoryTypeFilter(params.tipe);
  const page = parseMemoryPage(params.halaman);
  const { items, total } = await getAdminMemories(filter, page);
  const totalPages = Math.max(1, Math.ceil(total / MEMORY_ADMIN_PAGE_SIZE));
  const pageOutOfRange = total > 0 && page > totalPages;
  const start = total === 0 ? 0 : (page - 1) * MEMORY_ADMIN_PAGE_SIZE + 1;
  const end = Math.min(page * MEMORY_ADMIN_PAGE_SIZE, total);
  const query = new URLSearchParams();

  if (filter === "IMAGE") {
    query.set("tipe", "foto");
  } else if (filter === "VIDEO") {
    query.set("tipe", "video");
  }

  if (page > 1) {
    query.set("halaman", String(page));
  }

  const queryString = query.toString();
  const returnTo = queryString
    ? `/admin/memory-kelas?${queryString}`
    : "/admin/memory-kelas";

  return (
    <section className={cn("container", styles.page)}>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>Pengelola</p>
          <h1 className={styles.title}>Memory</h1>
          <p className={styles.text}>
            Kelola foto dan video kenangan kelas. Hanya admin yang dapat menambah,
            mengubah, dan menghapus memory.
          </p>
        </div>
        <div className={styles.searchActions}>
          <Button href="/memory-kelas" variant="outline">
            Lihat Halaman
          </Button>
          <Button href="/admin/memory-kelas/new">Tambah Memory</Button>
        </div>
      </div>

      <AdminNotice notice={notice} />

      <div className={styles.searchActions} role="group" aria-label="Filter jenis memory">
        <Button
          href="/admin/memory-kelas"
          variant={filter === "all" ? "primary" : "outline"}
        >
          Semua
        </Button>
        <Button
          href="/admin/memory-kelas?tipe=foto"
          variant={filter === "IMAGE" ? "primary" : "outline"}
        >
          Foto
        </Button>
        <Button
          href="/admin/memory-kelas?tipe=video"
          variant={filter === "VIDEO" ? "primary" : "outline"}
        >
          Video
        </Button>
      </div>

      <div className={styles.resultsRow}>
        <div className={styles.sectionHeading}>
          <h2 className={styles.sectionTitle}>Daftar Memory</h2>
          <p className={styles.text}>
            Foto memakai hasil crop 4:3. Video memakai poster 1280×720 dan file
            video di Vercel Blob.
          </p>
        </div>
        <span className={styles.countBadge}>{total} memory</span>
      </div>

      <p className={styles.results} aria-live="polite">
        {pageOutOfRange
          ? "Halaman tidak tersedia."
          : total === 0
            ? "Belum ada memory."
            : `Menampilkan ${start}–${end} dari ${total} memory.`}
      </p>

      {pageOutOfRange ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>Halaman tidak tersedia.</h2>
          <p className={styles.emptyText}>
            Halaman yang kamu buka melebihi jumlah memory yang ada.
          </p>
          <Button href="/admin/memory-kelas">Ke Halaman Pertama</Button>
        </div>
      ) : items.length === 0 ? (
        <div className={styles.empty}>
          <h3 className={styles.emptyTitle}>
            {filter === "all" ? "Belum ada memory." : "Belum ada memory jenis ini."}
          </h3>
          <p className={styles.emptyText}>
            Tambahkan foto atau video kenangan pertama agar halaman Memory
            mulai terisi.
          </p>
          <Button href="/admin/memory-kelas/new">Tambah Memory</Button>
        </div>
      ) : (
        <>
          <MemoryTable memories={items} returnTo={returnTo} />
          <MemoryPagination
            filter={filter}
            currentPage={page}
            totalPages={totalPages}
          />
        </>
      )}
    </section>
  );
}
