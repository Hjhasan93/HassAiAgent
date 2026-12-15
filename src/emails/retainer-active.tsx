import { Button, Text } from "@react-email/components";
import { DetailRow, EmailLayout, button, eyebrow, heading, text } from "./components/email-layout";

type Props = { renewsOn: string | null; dashboardUrl: string };

export default function RetainerActiveEmail({ renewsOn, dashboardUrl }: Props) {
  return (
    <EmailLayout preview="Your Kestrel support retainer is active.">
      <Text style={eyebrow}>Retainer active</Text>
      <Text style={heading}>Continuous evals and on-call support are live.</Text>
      <Text style={text}>
        Your retainer covers eval-suite maintenance, model and prompt upgrades, and priority engineering support for systems we
        ship together.
      </Text>
      {renewsOn && <DetailRow label="Renews on" value={renewsOn} />}
      <Text style={{ ...text, marginTop: "24px" }}>
        Manage invoices, payment methods or cancellation any time from the client portal.
      </Text>
      <Button href={dashboardUrl} style={button}>
        Manage billing
      </Button>
    </EmailLayout>
  );
}

RetainerActiveEmail.PreviewProps = { renewsOn: "January 14, 2027", dashboardUrl: "http://localhost:3000/dashboard" } satisfies Props;
