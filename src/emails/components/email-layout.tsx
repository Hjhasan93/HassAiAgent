import { Body, Container, Head, Hr, Html, Preview, Section, Text } from "@react-email/components";
import type { ReactNode } from "react";

/** Brand tokens, matched to the site. Emails use a light canvas for client compatibility. */
export const brand = {
  primary: "#4D8EFF",
  primaryDark: "#13264A",
  ink: "#0B1221",
  muted: "#5B6B82",
  border: "#E3E8F0",
  canvas: "#F4F6FA",
  font: '"Instrument Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
  mono: '"Source Code Pro", ui-monospace, SFMono-Regular, Menlo, monospace',
};

export const text = { fontSize: "15px", lineHeight: "24px", color: brand.ink, margin: "0 0 16px" } as const;
export const muted = { ...text, color: brand.muted, fontSize: "13px", lineHeight: "20px" } as const;
export const heading = { fontSize: "22px", lineHeight: "30px", fontWeight: 700, color: brand.ink, margin: "0 0 16px" } as const;
export const eyebrow = {
  fontFamily: brand.mono,
  fontSize: "11px",
  letterSpacing: "0.6px",
  textTransform: "uppercase",
  color: brand.primary,
  fontWeight: 600,
  margin: "0 0 8px",
} as const;
export const button = {
  backgroundColor: brand.primary,
  color: "#001A42",
  borderRadius: "8px",
  fontSize: "14px",
  fontWeight: 600,
  padding: "12px 20px",
  textDecoration: "none",
  display: "inline-block",
} as const;

export function EmailLayout({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: brand.canvas, fontFamily: brand.font, margin: 0, padding: "32px 0" }}>
        <Container style={{ maxWidth: "560px", margin: "0 auto", padding: "0 16px" }}>
          <Text style={{ fontSize: "16px", fontWeight: 700, color: brand.ink, margin: "0 0 16px" }}>
            <span style={{ color: brand.primary }}>◆</span> Kestrel AI
          </Text>
          <Section
            style={{ backgroundColor: "#FFFFFF", border: `1px solid ${brand.border}`, borderRadius: "16px", padding: "32px" }}
          >
            {children}
          </Section>
          <Hr style={{ borderColor: brand.border, margin: "24px 0 12px" }} />
          <Text style={{ ...muted, fontSize: "12px", margin: 0 }}>
            Kestrel AI Labs, Inc. · San Francisco &amp; Remote
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Text style={{ ...text, margin: "0 0 6px", fontSize: "14px" }}>
      <span style={{ color: brand.muted, display: "inline-block", width: "120px" }}>{label}</span>
      {value}
    </Text>
  );
}
