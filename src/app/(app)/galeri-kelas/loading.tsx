import { LoadingStatus } from "@/components/ui/LoadingStatus";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import styles from "./galeri-kelas.module.css";

export default function ClassGalleryLoading() {
  return (
    <>
      <LoadingStatus label="Memuat galeri kelas…" />
      <section className={cn("container", styles.page)} aria-busy="true">
        <div className={styles.header} aria-hidden="true">
          <Skeleton style={{ width: 110, height: 14 }} />
          <Skeleton style={{ width: 260, height: 44 }} />
          <Skeleton style={{ width: "80%", height: 18 }} />
        </div>

        <div
          aria-hidden="true"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
            gap: "var(--space-4)",
            marginTop: "var(--space-6)",
          }}
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton
              key={index}
              style={{ width: "100%", aspectRatio: "4 / 3", borderRadius: "var(--radius-lg)" }}
            />
          ))}
        </div>
      </section>
    </>
  );
}
