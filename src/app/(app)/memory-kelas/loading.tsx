import { LoadingStatus } from "@/components/ui/LoadingStatus";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import styles from "./memory-kelas.module.css";

export default function MemoryLoading() {
  return (
    <>
      <LoadingStatus label="Memuat memory…" />
      <section className={cn("container", styles.page)} aria-busy="true">
        <header className={styles.header} aria-hidden="true">
          <Skeleton style={{ width: 110, height: 14 }} />
          <Skeleton style={{ width: 320, height: 48 }} />
          <Skeleton style={{ width: "78%", height: 18 }} />
        </header>

        <section className={styles.section} aria-hidden="true">
          <div className={styles.sectionHead}>
            <Skeleton style={{ width: 180, height: 30 }} />
            <Skeleton style={{ width: 70, height: 26, borderRadius: 999 }} />
          </div>
          <div style={{ display: "flex", gap: "var(--space-4)", overflow: "hidden" }}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton
                key={index}
                style={{
                  flex: "0 0 auto",
                  width: 300,
                  height: 225,
                  borderRadius: "var(--radius-lg)",
                }}
              />
            ))}
          </div>
        </section>

        <section className={styles.section} aria-hidden="true">
          <div className={styles.sectionHead}>
            <Skeleton style={{ width: 180, height: 30 }} />
            <Skeleton style={{ width: 70, height: 26, borderRadius: 999 }} />
          </div>
          <div className={styles.videoGrid}>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton
                key={index}
                style={{
                  width: "100%",
                  aspectRatio: "16 / 13",
                  borderRadius: "var(--radius-lg)",
                }}
              />
            ))}
          </div>
        </section>
      </section>
    </>
  );
}
