import { Text } from "@react-email/components";
import { DetailRow, EmailLayout, eyebrow, heading, muted } from "./components/email-layout";

type Props = { email: string; company: string; focusArea: string; signedIn: boolean; submittedAt: string };

/** Internal notification to the team inbox. */
export default function ScopingAlertEmail({ email, company, focusArea, signedIn, submittedAt }: Props) {
  return (
    <EmailLayout preview={`New scoping request: ${company} — ${focusArea}`}>
      <Text style={eyebrow}>New lead · reply within 24h</Text>
      <Text style={heading}>{company}</Text>
      <DetailRow label="Contact" value={email} />
      <DetailRow label="Focus area" value={focusArea} />
      <DetailRow label="Account" value={signedIn ? "Signed-in client" : "Anonymous visitor"} />
      <DetailRow label="Submitted" value={submittedAt} />
      <Text style={{ ...muted, marginTop: "16px", marginBottom: 0 }}>Reply to this email to respond directly to the requester.</Text>
    </EmailLayout>
  );
}

ScopingAlertEmail.PreviewProps = {
  email: "alex@meridian.health",
  company: "Meridian Health",
  focusArea: "Enterprise RAG",
  signedIn: false,
  submittedAt: "Dec 14, 2026, 7:30 PM UTC",
} satisfies Props;
