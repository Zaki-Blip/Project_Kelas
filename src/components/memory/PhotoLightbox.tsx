"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";

import styles from "./PhotoLightbox.module.css";

export type PhotoLightboxItem = {
  id: string;
  src: string;
  alt: string;
  description?: string;
  /** Date-only value formatted as `YYYY-MM-DD`. */
  date?: string;
  width?: number;
  height?: number;
};

type PhotoLightboxProps = {
  items: PhotoLightboxItem[];
  selectedIndex: number | null;
  dialogId: string;
  titleId: string;
  descriptionId: string;
  heading: string;
  onClose: () => void;
  onMove: (index: number) => void;
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(value: string): string {
  return dateFormatter.format(new Date(`${value}T00:00:00.000Z`));
}

/**
 * Accessible lightbox for Memory photos: native dialog focus trap, backdrop and
 * Escape close, arrow/Home/End navigation, and focus return handled by the
 * caller's `onClose`.
 */
export function PhotoLightbox({
  items,
  selectedIndex,
  dialogId,
  titleId,
  descriptionId,
  heading,
  onClose,
  onMove,
}: PhotoLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const active =
    selectedIndex === null ? null : (items[selectedIndex] ?? null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (active) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [active]);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();

      if (selectedIndex !== null) {
        onMove((selectedIndex + 1) % items.length);
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();

      if (selectedIndex !== null) {
        onMove((selectedIndex - 1 + items.length) % items.length);
      }
    } else if (event.key === "Home") {
      event.preventDefault();
      onMove(0);
    } else if (event.key === "End") {
      event.preventDefault();
      onMove(items.length - 1);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id={dialogId}
      className={styles.dialog}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={active ? descriptionId : undefined}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeDialog();
        }
      }}
      onKeyDown={handleKeyDown}
    >
      {active && selectedIndex !== null ? (
        <div className={styles.dialogCard}>
          <h2 id={titleId} className="visuallyHidden">
            {heading}
          </h2>

          <button
            type="button"
            className={styles.closeButton}
            onClick={closeDialog}
            aria-label="Tutup foto"
          >
            ×
          </button>

          <div className={styles.dialogMedia}>
            <Image
              src={active.src}
              alt={active.alt}
              width={active.width ?? 1600}
              height={active.height ?? 1200}
              sizes="(max-width: 1023px) 100vw, 960px"
              loading="eager"
              className={styles.dialogImage}
            />
          </div>

          <div className={styles.dialogBody}>
            <p className={styles.counter}>
              {selectedIndex + 1} / {items.length}
            </p>
            {active.description ? (
              <p id={descriptionId} className={styles.description}>
                {active.description}
              </p>
            ) : (
              <p id={descriptionId} className={styles.description}>
                {active.alt}
              </p>
            )}
            {active.date ? (
              <p className={styles.date}>
                <time dateTime={active.date}>{formatDate(active.date)}</time>
              </p>
            ) : null}
          </div>

          {items.length > 1 ? (
            <div className={styles.dialogNav}>
              <button
                type="button"
                className={styles.navButton}
                onClick={() =>
                  onMove((selectedIndex - 1 + items.length) % items.length)
                }
                aria-label="Foto sebelumnya"
              >
                ← Sebelumnya
              </button>
              <button
                type="button"
                className={styles.navButton}
                onClick={() => onMove((selectedIndex + 1) % items.length)}
                aria-label="Foto berikutnya"
              >
                Berikutnya →
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}
