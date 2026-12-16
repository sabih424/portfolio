import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** The link preview card: a name, one line, and one measured number with how it was measured. */
export function ogCard({ title, line, value, label, note }: { title: string; line: string; value?: string; label?: string; note?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f4f6f8",
          color: "#13203a",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -2, lineHeight: 1 }}>{title}</div>
          <div style={{ marginTop: 24, fontSize: 34, color: "#4b5567", maxWidth: 980 }}>{line}</div>
        </div>
        {value ? (
          <div style={{ display: "flex", flexDirection: "column", borderTop: "4px solid #13203a", paddingTop: 20 }}>
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1 }}>{value}</div>
              <div style={{ marginLeft: 28, fontSize: 34 }}>{label}</div>
            </div>
            {note ? (
              <div style={{ marginTop: 18, fontSize: 24, padding: "10px 16px", background: "#fdf3cf", borderLeft: "8px solid #f5c542", display: "flex" }}>
                {note}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    ),
    OG_SIZE,
  );
}
