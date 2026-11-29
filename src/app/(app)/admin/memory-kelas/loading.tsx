import { AdminTableSkeleton } from "@/components/admin/AdminTableSkeleton";
import { LoadingStatus } from "@/components/ui/LoadingStatus";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import styles from "../admin.module.css";

export default function AdminMemoryLoading() {
  return (
    <>
      <LoadingStatus label="Memuat memory…" />
      <section className={cn("container", styles.page)} aria-busy="true">
        <div className={styles.header} aria-hidden="true">
          <div className={styles.headerText}>
            <Skeleton style={{ width: 100, height: 14 }} />
            <Skeleton style={{ width: "min(100%, 320px)", height: 48 }} />
            <Skeleton style={{ width: "min(100%, 580px)", height: 20 }} />
          </div>
        </div>

        <div className={styles.loadingStack} aria-hidden="true">
          <Skeleton className={styles.loadingSection} />
          <AdminTableSkeleton rows={4} />
        </div>
      </section>
    </>
  );
}
