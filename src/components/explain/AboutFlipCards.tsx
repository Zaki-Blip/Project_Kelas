"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";
import styles from "./AboutFlipCards.module.css";

const CARDS = [
  {
    number: "01",
    title: "Satu tempat",
    tone: "yellow",
    front: "Foto, video, dan profil kelas.",
    back: "Momen kegiatan sampai perpisahan disimpan rapi, jadi tidak tercecer di galeri ponsel.",
  },
  {
    number: "02",
    title: "Tanpa akun",
    tone: "blue",
    front: "Pengunjung langsung bisa lihat.",
    back: "Halaman Memory dan Profil terbuka untuk siapa saja. Login hanya dipakai pengelola.",
  },
  {
    number: "03",
    title: "Dikelola kelas",
    tone: "surface",
    front: "Rapi dan bisa diperbarui.",
    back: "Pengelola menambah foto, video, dan profil siswa, lalu mengatur urutan tampilnya.",
  },
] as const;

export function AboutFlipCards() {
  const [flipped, setFlipped] = useState<boolean[]>(() =>
    CARDS.map(() => false),
  );

  function toggle(index: number) {
    setFlipped((current) =>
      current.map((value, cardIndex) => (cardIndex === index ? !value : value)),
    );
  }

  return (
    <div className={styles.grid}>
      {CARDS.map((card, index) => {
        const isFlipped = flipped[index];

        return (
          <button
            key={card.number}
            type="button"
            className={cn(styles.card, isFlipped ? styles.flipped : null)}
            aria-expanded={isFlipped}
            data-tone={card.tone}
            onClick={() => toggle(index)}
          >
            <span className={styles.inner}>
              <span
                className={cn(styles.face, styles.front)}
                aria-hidden={isFlipped}
              >
                <span className={styles.number}>{card.number}</span>
                <span className={styles.title}>{card.title}</span>
                <span className={styles.text}>{card.front}</span>
                <span className={styles.hint}>Klik untuk detail</span>
              </span>
              <span
                className={cn(styles.face, styles.back)}
                aria-hidden={!isFlipped}
              >
                <span className={styles.number}>{card.number}</span>
                <span className={styles.title}>{card.title}</span>
                <span className={styles.text}>{card.back}</span>
                <span className={styles.hint}>Klik untuk menutup</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
