import { ImageResponse } from "next/og";
import { site } from "@/data/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background: "#121416",
        color: "#e9e6dc",
        fontFamily: "Georgia, serif",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 28,
          letterSpacing: 4,
          textTransform: "uppercase",
          color: "#9a978c",
        }}
      >
        Portfolio · {site.city}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 112,
          lineHeight: 1,
          marginTop: 24,
        }}
      >
        <span style={{ display: "flex" }}>{site.name.split(" ")[0]}</span>
        <span style={{ display: "flex", color: "#5eead4", fontStyle: "italic" }}>
          {site.name.split(" ").slice(1).join(" ")}.
        </span>
      </div>
      <div style={{ display: "flex", fontSize: 32, marginTop: 24, color: "#9a978c" }}>
        {site.role}
      </div>
    </div>,
    { ...size }
  );
}
