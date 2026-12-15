import { Button, Text } from "@react-email/components";
import { DetailRow, EmailLayout, button, eyebrow, heading, muted, text } from "./components/email-layout";

type Props = { company: string; focusArea: string; dashboardUrl: string };

export default function ScopingReceivedEmail({ company, focusArea, dashboardUrl }: Props) {
  return (
    <EmailLayout preview={`We received your ${focusArea} scoping request — brief within 24 hours.`}>
      <Text style={eyebrow}>Scoping request logged</Text>
      <Text style={heading}>Your architecture brief is queued.</Text>
      <Text style={text}>
        Thanks for reaching out. A principal AI engineer is reviewing your request and will reply within 24 hours with a
        concrete architecture brief and a fixed-scope pilot plan.
      </Text>
      <DetailRow label="Company" value={company} />
      <DetailRow label="Focus area" value={focusArea} />
      <Text style={{ ...text, marginTop: "24px" }}>
        Want to move faster? Sign in to your client portal to reserve a pilot slot.
      </Text>
      <Button href={dashboardUrl} style={button}>
        Open client portal
      </Button>
      <Text style={{ ...muted, marginTop: "24px", marginBottom: 0 }}>
        Just reply to this email if you want to add context — it goes straight to the engineering team.
      </Text>
    </EmailLayout>
  );
}

ScopingReceivedEmail.PreviewProps = {
  company: "Meridian Health",
  focusArea: "Autonomous Agent",
  dashboardUrl: "http://localhost:3000/dashboard",
} satisfies Props;
