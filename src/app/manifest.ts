import type { MetadataRoute } from "next";

const ICON_VERSION = "2";

const icon = (src: string) => `${src}?v=${ICON_VERSION}`;

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "KaryaKelas — Memory",
    short_name: "KaryaKelas",
    description:
      "Foto dan video kenangan kelas XII RPL 1.",
    start_url: "/memory-kelas",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#faf7f0",
    theme_color: "#faf7f0",
    lang: "id-ID",
    dir: "ltr",
    categories: ["education", "photo", "video"],
    icons: [
      {
        src: icon("/icons/icon-192.png"),
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: icon("/icons/icon-512.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: icon("/icons/icon-maskable-192.png"),
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: icon("/icons/icon-maskable-512.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Memory",
        short_name: "Memory",
        description: "Lihat foto dan video kenangan kelas.",
        url: "/memory-kelas",
        icons: [
          {
            src: icon("/icons/icon-192.png"),
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      {
        name: "Profil",
        short_name: "Profil",
        description: "Lihat profil dan galeri siswa.",
        url: "/profil-kelas",
        icons: [
          {
            src: icon("/icons/icon-192.png"),
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
    ],
  };
}
