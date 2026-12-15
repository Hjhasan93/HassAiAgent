import { Button, Text } from "@react-email/components";
import { DetailRow, EmailLayout, button, eyebrow, heading, text } from "./components/email-layout";

type Props = { amount: string; dashboardUrl: string };

export default function PilotConfirmedEmail({ amount, dashboardUrl }: Props) {
  return (
    <EmailLayout preview="Your 4-week production pilot is reserved.">
      <Text style={eyebrow}>Pilot reserved</Text>
      <Text style={heading}>You’re on the build calendar.</Text>
      <Text style={text}>
        We’ve received your pilot deposit. Your principal engineer will send a kickoff invite within one business day, along
        with the eval benchmark and latency targets we’ll hold ourselves to.
      </Text>
      <DetailRow label="Deposit" value={amount} />
      <DetailRow label="Engagement" value="Fixed-scope 4-week production pilot" />
      <Text style={{ ...text, marginTop: "24px" }}>Your receipt and payment history are in the client portal.</Text>
      <Button href={dashboardUrl} style={button}>
        View in portal
      </Button>
    </EmailLayout>
  );
}

PilotConfirmedEmail.PreviewProps = { amount: "$12,000", dashboardUrl: "http://localhost:3000/dashboard" } satisfies Props;
