import React from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { CONTACT_EMAIL, CONTACT_PHONES } from "@/lib/site";
import { PCB_WORKSHOP } from "@/lib/pcb-workshop";
import type { TemplateEntry } from "./registry";

interface PcbWorkshopConfirmationProps {
  fullName?: string;
  paymentId?: string;
}

const PcbWorkshopConfirmation = ({ fullName, paymentId }: PcbWorkshopConfirmationProps) => (
  <Html lang="en" dir="ltr">
    <Head>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </Head>
    <Preview>Your Embeddly PCB Workshop registration is confirmed. Join the WhatsApp community for updates.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>Embeddly</Text>
        <Heading style={heading}>Congratulations — your workshop registration is confirmed!</Heading>
        <Text style={paragraph}>Hi {fullName || "there"},</Text>
        <Text style={paragraph}>
          Thank you for registering for the {PCB_WORKSHOP.name}. Your payment is confirmed, and we look forward to welcoming you to the online session.
        </Text>

        <Section style={details}>
          <Text style={sectionTitle}>Workshop and billing details</Text>
          <Text style={detailLine}><strong>Date:</strong> {PCB_WORKSHOP.date}</Text>
          <Text style={detailLine}><strong>Time:</strong> {PCB_WORKSHOP.time} ({PCB_WORKSHOP.duration})</Text>
          <Text style={detailLine}><strong>Mode:</strong> {PCB_WORKSHOP.mode}</Text>
          <Text style={detailLine}><strong>Amount paid:</strong> ₹{PCB_WORKSHOP.feeInr}</Text>
          <Text style={detailLine}><strong>Payment status:</strong> Paid</Text>
          {paymentId ? <Text style={detailLine}><strong>Payment reference:</strong> {paymentId}</Text> : null}
        </Section>

        <Heading as="h2" style={communityHeading}>Get further workshop updates</Heading>
        <Text style={paragraph}>
          Join the Embeddly WhatsApp community for further updates about the workshop and other learning opportunities.
        </Text>
        <Button style={button} href={PCB_WORKSHOP.communityUrl}>Join the WhatsApp Community</Button>

        <Hr style={rule} />
        <Text style={footer}><strong>Need help?</strong></Text>
        <Text style={footer}>Akshay V: <Link style={link} href="tel:+918248074812">{CONTACT_PHONES[0]}</Link></Text>
        <Text style={footer}>Navaharish: <Link style={link} href="tel:+919150255738">{CONTACT_PHONES[1]}</Link></Text>
        <Text style={footer}>Email: <Link style={link} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</Link></Text>
        <Text style={signoff}>Embeddly Team · Squaroots Technology LLP</Text>
      </Container>
    </Body>
  </Html>
);

export const template = {
  component: PcbWorkshopConfirmation,
  subject: "Registration confirmed — Embeddly PCB Workshop",
  displayName: "PCB workshop confirmation",
  previewData: {
    fullName: "Aarav",
    paymentId: "pay_pcb_workshop_example",
  },
} satisfies TemplateEntry;

const main = {
  backgroundColor: "#ffffff",
  fontFamily: "Exo, Arial, sans-serif",
};

const container = {
  boxSizing: "border-box" as const,
  margin: "0 auto",
  maxWidth: "600px",
  padding: "32px 24px",
  width: "100%",
};

const brand = {
  color: "#30175b",
  fontSize: "24px",
  fontWeight: "600",
  margin: "0 0 28px",
};

const heading = {
  color: "#30175b",
  fontSize: "28px",
  lineHeight: "1.25",
  margin: "0 0 20px",
};

const paragraph = {
  color: "#332f38",
  fontSize: "16px",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

const details = {
  backgroundColor: "#f6f4f8",
  border: "1px solid #e3dfe8",
  borderRadius: "8px",
  padding: "8px 20px",
  margin: "24px 0",
};

const sectionTitle = {
  color: "#30175b",
  fontSize: "17px",
  fontWeight: "600",
  margin: "12px 0",
};

const detailLine = {
  color: "#332f38",
  fontSize: "15px",
  lineHeight: "1.5",
  margin: "12px 0",
};

const communityHeading = {
  color: "#30175b",
  fontSize: "20px",
  lineHeight: "1.4",
  margin: "28px 0 12px",
};

const button = {
  backgroundColor: "#30175b",
  borderRadius: "6px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "16px",
  fontWeight: "600",
  margin: "4px 0 8px",
  padding: "12px 20px",
  textDecoration: "none",
};

const rule = {
  borderColor: "#e3dfe8",
  margin: "28px 0 20px",
};

const footer = {
  color: "#625c69",
  fontSize: "14px",
  lineHeight: "1.6",
  margin: "0",
};

const signoff = {
  color: "#625c69",
  fontSize: "13px",
  lineHeight: "1.6",
  margin: "16px 0 0",
};

const link = {
  color: "#30175b",
};
