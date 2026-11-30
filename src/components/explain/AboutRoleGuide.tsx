"use client";

import { useId, useState } from "react";
import Link from "next/link";

import { cn } from "@/lib/cn";
import styles from "./AboutRoleGuide.module.css";

const ROLES = [
  {
    id: "pengunjung",
    title: "Pengunjung & Umum",
    badge: "Akses Terbuka",
    desc: "Untuk siapa saja yang ingin melihat arsip kenangan dan profil siswa XII RPL 1.",
    points: [
      "Melihat foto kegiatan dan momen kenangan kelas XII RPL 1.",
      "Menonton video dokumentasi kelas tanpa buffering dan tanpa gangguan autoplay.",
      "Melihat profil dan informasi siswa untuk terhubung langsung.",
      "Menikmati seluruh konten publik tanpa perlu registrasi atau login akun.",
    ],
    actionText: "Buka Memory Kelas",
    actionHref: "/memory-kelas",
  },
  {
    id: "siswa",
    title: "Siswa XII RPL 1",
    badge: "Profil & Siswa",
    desc: "Ruang bagi siswa untuk mendokumentasikan momen dan memantau administrasi sekolah.",
    points: [
      "Memiliki kartu profil digital lengkap dengan peran dan keahlian masing-masing.",
      "Menyimpan rekam jejak momen kebersamaan selama masa belajar di sekolah.",
      "Memantau status dan catatan evaluasi dokumen laporan PKL dari pembimbing.",
      "Mendapatkan tautan portofolio dan profil sosial yang terverifikasi.",
    ],
    actionText: "Lihat Profil Kelas",
    actionHref: "/profil-kelas",
  },
  {
    id: "pengelola",
    title: "Guru & Pengelola",
    badge: "Panel Admin",
    desc: "Alat kurasi dan pengelolaan agar seluruh arsip dan data kelas tetap teratur.",
    points: [
      "Mengunggah foto kenangan dengan pemotong rasio 4:3 otomatis.",
      "Mengunggah video kenangan langsung ke storage dengan aman.",
      "Memeriksa, memberi catatan evaluasi, dan memvalidasi laporan PKL siswa.",
      "Memperbarui profil kelas dan informasi siswa secara terpusat.",
    ],
    actionText: "Masuk ke Panel Pengelola",
    actionHref: "/login",
  },
] as const;

export function AboutRoleGuide() {
  const baseId = useId();
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);

  const role = ROLES[selectedRoleIndex] ?? ROLES[0]!;

  return (
    <div className={styles.wrapper}>
      {/* Selector Button Group */}
      <div className={styles.roleNav} role="tablist" aria-label="Peran Pengguna">
        {ROLES.map((item, idx) => {
          const isSelected = selectedRoleIndex === idx;

          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              className={cn(styles.roleTab, isSelected ? styles.roleTabActive : null)}
              onClick={() => setSelectedRoleIndex(idx)}
            >
              <span className={styles.roleTitle}>{item.title}</span>
              <span className={styles.roleBadge}>{item.badge}</span>
            </button>
          );
        })}
      </div>

      {/* Role Detail Card */}
      <div
        id={`${baseId}-panel-${role.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${role.id}`}
        className={styles.contentCard}
      >
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.cardTitle}>{role.title}</h3>
            <p className={styles.cardDesc}>{role.desc}</p>
          </div>
          <span className={styles.activeTag}>{role.badge}</span>
        </div>

        <div className={styles.pointsList}>
          <p className={styles.listLabel}>Aktivitas & Akses:</p>
          <ul>
            {role.points.map((pt, i) => (
              <li key={i} className={styles.pointItem}>
                <span className={styles.bulletCheck} aria-hidden="true">
                  ✓
                </span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.actionFooter}>
          <Link href={role.actionHref} className={styles.btnAction}>
            {role.actionText} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
