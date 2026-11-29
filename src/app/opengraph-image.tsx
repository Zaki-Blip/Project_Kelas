import { ImageResponse } from "next/og";

export const alt = "KaryaKelas — Memory";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "#faf7f0",
          fontFamily: "sans-serif",
          color: "#111111",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "72px",
              height: "72px",
              background: "#ffd83d",
              border: "4px solid #111111",
              borderRadius: "14px",
              boxShadow: "5px 5px 0 #111111",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ fontSize: "27px", fontWeight: 900, lineHeight: 1 }}>XII</span>
            <span style={{ fontSize: "13px", fontWeight: 900, lineHeight: 1, marginTop: "3px" }}>
              RPL 1
            </span>
          </div>
          <span
            style={{
              fontSize: "36px",
              fontWeight: 900,
              letterSpacing: "-0.03em",
            }}
          >
            KaryaKelas
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "68px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.045em",
            }}
          >
            <span>Kenangan kelas,</span>
            <span>dalam satu tempat.</span>
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#5a5a5a",
              maxWidth: "900px",
              lineHeight: 1.4,
            }}
          >
            Foto dan video kenangan kelas XII RPL 1.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "3px solid #111111",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", gap: "32px", fontSize: "20px", fontWeight: 800 }}>
            <span>Foto</span>
            <span>Video</span>
            <span>Profil</span>
          </div>
          <div style={{ fontSize: "20px", fontWeight: 900, color: "#2f5bff" }}>
            XII RPL 1
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
