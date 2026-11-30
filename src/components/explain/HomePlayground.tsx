"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { cn } from "@/lib/cn";
import styles from "./HomePlayground.module.css";

const TABS = [
  { id: "memory", label: "Memory Kelas", desc: "Foto & video kenangan" },
  { id: "profil", label: "Profil Siswa", desc: "Identitas talenta kelas" },
  { id: "pkl", label: "Laporan PKL", desc: "Pantau alur laporan" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const MOCK_MEMORIES = [
  {
    title: "Kemah Kebersamaan Cibubur",
    category: "Kegiatan Luar",
    type: "Foto Dokumentasi",
    summary: "Dokumentasi kebersamaan kemah blok dan api unggun kelas XII RPL 1.",
    sampleAction: "Lightbox dibuka: Tampilan foto rasio 4:3 resolusi tajam dengan deskripsi kegiatan.",
  },
  {
    title: "Kemenangan Final Class Meeting",
    category: "Olahraga",
    type: "Video Dokumenter",
    summary: "Cuplikan video detik-detik gol penentu kemenangan futsal antar-jurusan.",
    sampleAction: "Player siap: Video 1080p tanpa autoplay, kontrol volume dan fullscreen aktif.",
  },
  {
    title: "Sesi Kolaborasi Lab RPL 2",
    category: "Akademik",
    type: "Foto Dokumentasi",
    summary: "Suasana belajar kelompok dan penyusunan tugas akhir di laboratorium komputer.",
    sampleAction: "Lightbox dibuka: Foto dokumentasi lab dengan keterangan nama-nama tim.",
  },
] as const;

const MOCK_STUDENTS = [
  {
    name: "Budi Santoso",
    role: "Ketua Kelas & Fullstack",
    initial: "BS",
    bio: "Fokus pada pengembangan web terstruktur dengan Next.js dan basis data relasional.",
    social: "@budi.santoso",
  },
  {
    name: "Sari Dewi",
    role: "UI/UX & Frontend",
    initial: "SD",
    bio: "Merancang antarmuka bersih, ramah aksesibilitas, dan nyaman di semua ukuran layar.",
    social: "@sari.dewi",
  },
  {
    name: "Raka Pratama",
    role: "Backend & Database",
    initial: "RP",
    bio: "Mengelola integrasi data, pengamanan rute server, dan efisiensi query.",
    social: "@raka.pratama",
  },
] as const;

export function HomePlayground() {
  const baseId = useId();
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [activeTab, setActiveTab] = useState<TabId>("memory");
  const [memoryIndex, setMemoryIndex] = useState(0);
  const [studentIndex, setStudentIndex] = useState(0);
  const [pklReviewed, setPklReviewed] = useState(false);
  const [actionCount, setActionCount] = useState(1);

  const memory = MOCK_MEMORIES[memoryIndex] ?? MOCK_MEMORIES[0]!;
  const student = MOCK_STUDENTS[studentIndex] ?? MOCK_STUDENTS[0]!;

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowLeft" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }

    event.preventDefault();
    let nextIndex = index;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TABS.length - 1;
    }

    const nextId = TABS[nextIndex]?.id ?? "memory";
    setActiveTab(nextId);
    tabRefs.current[nextId]?.focus();
  }

  return (
    <section className={styles.section} aria-labelledby="playground-title">
      <div className="container">
        <div className={styles.head}>
          <p className={styles.eyebrow}>Interaktif</p>
          <h2 id="playground-title" className={styles.title}>
            Cara kerja KaryaKelas
          </h2>
          <p className={styles.lead}>
            Pilih salah satu tab di bawah untuk melihat cara kerja arsip memory foto & video, kartu profil siswa,
            dan pemantauan laporan PKL.
          </p>
        </div>

        <div className={styles.cardShell}>
          {/* Tab Bar */}
          <div className={styles.tabList} role="tablist" aria-label="Simulasi Fitur">
            {TABS.map((tab, idx) => {
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    tabRefs.current[tab.id] = node;
                  }}
                  id={`${baseId}-tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls={`${baseId}-panel-${tab.id}`}
                  tabIndex={active ? 0 : -1}
                  className={cn(styles.tabItem, active ? styles.tabItemActive : null)}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  <span className={styles.tabName}>{tab.label}</span>
                  <span className={styles.tabDesc}>{tab.desc}</span>
                </button>
              );
            })}
          </div>

          {/* Panel Konten */}
          <div className={styles.panelContent}>
            {/* Panel 1: Memory Foto & Video */}
            <div
              id={`${baseId}-panel-memory`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-memory`}
              hidden={activeTab !== "memory"}
              className={styles.panel}
            >
              <div className={styles.gridTwo}>
                <div className={styles.descCol}>
                  <h3 className={styles.featureHeading}>Arsip Dokumentasi & Momen</h3>
                  <p className={styles.textMuted}>
                    Koleksi foto dan video kegiatan kelas tersimpan rapi tanpa tercecer. Pengunjung dapat melihat
                    marquee foto berjalan atau memutar video dengan kontrol yang nyaman tanpa autoplay.
                  </p>

                  <div className={styles.selectorGroup}>
                    <span className={styles.labelSmall}>Pilih Contoh Momen:</span>
                    <div className={styles.pillRow}>
                      {MOCK_MEMORIES.map((item, idx) => (
                        <button
                          key={item.title}
                          type="button"
                          className={cn(styles.pillBtn, memoryIndex === idx ? styles.pillBtnActive : null)}
                          onClick={() => {
                            setMemoryIndex(idx);
                            setActionCount(1);
                          }}
                        >
                          {item.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Link href="/memory-kelas" className={styles.linkAction}>
                    Buka Halaman Memory Lengkap <span aria-hidden="true">→</span>
                  </Link>
                </div>

                <div className={styles.previewBox}>
                  <div className={styles.previewHeader}>
                    <span className={styles.previewTitle}>{memory.title}</span>
                    <span className={styles.badge}>{memory.type}</span>
                  </div>

                  <p className={styles.projectSummary}>{memory.summary}</p>

                  <div className={styles.techList}>
                    <span className={styles.techTag}>Kategori: {memory.category}</span>
                    <span className={styles.techTag}>XII RPL 1</span>
                  </div>

                  <div className={styles.actionSimBox}>
                    <p className={styles.labelSmall}>Simulasi Pratinjau:</p>
                    <p className={styles.actionStateText}>{memory.sampleAction}</p>
                    <button
                      type="button"
                      className={styles.btnSecondary}
                      onClick={() => setActionCount((c) => c + 1)}
                    >
                      Uji Respon Interaksi (#{actionCount})
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Panel 2: Profil Siswa */}
            <div
              id={`${baseId}-panel-profil`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-profil`}
              hidden={activeTab !== "profil"}
              className={styles.panel}
            >
              <div className={styles.gridTwo}>
                <div className={styles.descCol}>
                  <h3 className={styles.featureHeading}>Profil Kelas & Direktori Siswa</h3>
                  <p className={styles.textMuted}>
                    Halaman profil kelas merangkum foto dan identitas siswa. Tiap kartu memiliki peran, bio singkat,
                    dan tautan sosial resmi yang divalidasi.
                  </p>

                  <div className={styles.selectorGroup}>
                    <span className={styles.labelSmall}>Pilih Siswa:</span>
                    <div className={styles.pillRow}>
                      {MOCK_STUDENTS.map((item, idx) => (
                        <button
                          key={item.name}
                          type="button"
                          className={cn(styles.pillBtn, studentIndex === idx ? styles.pillBtnActive : null)}
                          onClick={() => setStudentIndex(idx)}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Link href="/profil-kelas" className={styles.linkAction}>
                    Buka Halaman Profil Kelas <span aria-hidden="true">→</span>
                  </Link>
                </div>

                <div className={styles.previewBox}>
                  <div className={styles.avatarRow}>
                    <div className={styles.avatarCircle}>{student.initial}</div>
                    <div>
                      <p className={styles.previewTitle}>{student.name}</p>
                      <span className={styles.badge}>{student.role}</span>
                    </div>
                  </div>

                  <p className={styles.projectSummary}>{student.bio}</p>

                  <div className={styles.socialBox}>
                    <span className={styles.labelSmall}>Tautan Resmi Terverifikasi:</span>
                    <span className={styles.socialTag}>{student.social}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Panel 3: Laporan PKL */}
            <div
              id={`${baseId}-panel-pkl`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-pkl`}
              hidden={activeTab !== "pkl"}
              className={styles.panel}
            >
              <div className={styles.gridTwo}>
                <div className={styles.descCol}>
                  <h3 className={styles.featureHeading}>Alur Laporan PKL Terstruktur</h3>
                  <p className={styles.textMuted}>
                    Fitur laporan memfasilitasi pengumpulan dokumen praktek kerja lapangan. Status laporan dapat
                    dipantau secara transparan, lengkap dengan catatan evaluasi pembimbing.
                  </p>

                  <div className={styles.selectorGroup}>
                    <span className={styles.labelSmall}>Simulasi Status Evaluasi:</span>
                    <div className={styles.toggleRow}>
                      <button
                        type="button"
                        className={cn(styles.pillBtn, !pklReviewed ? styles.pillBtnActive : null)}
                        onClick={() => setPklReviewed(false)}
                      >
                        Menunggu Tinjauan
                      </button>
                      <button
                        type="button"
                        className={cn(styles.pillBtn, pklReviewed ? styles.pillBtnActive : null)}
                        onClick={() => setPklReviewed(true)}
                      >
                        Telah Disetujui
                      </button>
                    </div>
                  </div>

                  <Link href="/laporan-pkl" className={styles.linkAction}>
                    Buka Halaman Laporan PKL <span aria-hidden="true">→</span>
                  </Link>
                </div>

                <div className={styles.previewBox}>
                  <div className={styles.previewHeader}>
                    <span className={styles.previewTitle}>Laporan PKL — PT Inovasi Digital</span>
                    <span
                      className={cn(
                        styles.badge,
                        pklReviewed ? styles.badgeSuccess : styles.badgeWarning,
                      )}
                    >
                      {pklReviewed ? "Disetujui" : "Menunggu Tinjauan"}
                    </span>
                  </div>

                  <p className={styles.projectSummary}>
                    Siswa: Budi Santoso • Periode: Juli – Desember 2025 • Bidang: Web Development
                  </p>

                  <div className={styles.statusCallout}>
                    <p className={styles.calloutTitle}>
                      {pklReviewed ? "Catatan Pembimbing:" : "Keterangan Proses:"}
                    </p>
                    <p className={styles.calloutBody}>
                      {pklReviewed
                        ? "Laporan telah ditinjau dan dinyatakan memenuhi kualifikasi kompetensi RPL."
                        : "Laporan baru saja diunggah dan sedang dalam antrean verifikasi guru pembimbing."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
