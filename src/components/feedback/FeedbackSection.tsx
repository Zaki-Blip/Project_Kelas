import { FeedbackForm } from "@/components/feedback/FeedbackForm";
import styles from "./FeedbackSection.module.css";

type FeedbackSectionProps = {
  showSuccess?: boolean;
};

export function FeedbackSection({ showSuccess = false }: FeedbackSectionProps) {
  return (
    <section id="kotak-saran" className={styles.section}>
      <div className="container">
        <div className={styles.card}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>Kotak saran</p>
            <h2 className={styles.title}>Ada masukan untuk KaryaKelas?</h2>
            <p className={styles.text}>
              Ceritakan pengalamanmu memakai situs ini. Saran, kritik, atau
              laporan bug akan membantu kami membuat KaryaKelas lebih nyaman.
            </p>
            <ul className={styles.points}>
              <li>Saran fitur atau konten</li>
              <li>Masukan tampilan dan kemudahan pakai</li>
              <li>Laporan bug atau tautan bermasalah</li>
            </ul>
            <p className={styles.note}>
              Tidak perlu membuat akun. Kirim tanggapanmu langsung dari sini.
            </p>
          </div>

          <div className={styles.formWrap}>
            {showSuccess ? (
              <div className={styles.success} role="status">
                <strong>Terima kasih!</strong>
                <p>
                  Tanggapanmu sudah terkirim. Masukanmu membantu KaryaKelas
                  jadi lebih baik.
                </p>
              </div>
            ) : null}

            <FeedbackForm />
          </div>
        </div>
      </div>
    </section>
  );
}
