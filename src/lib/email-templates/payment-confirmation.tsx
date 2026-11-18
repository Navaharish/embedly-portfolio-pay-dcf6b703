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
import type { TemplateEntry } from "./registry";

interface PaymentConfirmationProps {
  fullName?: string;
  plan?: string;
  location?: string;
  withKit?: boolean;
  amountInr?: number;
  paymentId?: string;
}

const PaymentConfirmation = ({
  fullName,
  plan,
  location,
  withKit,
  amountInr,
  paymentId,
}: PaymentConfirmationProps) => {
  const amount = typeof amountInr === "number" ? `₹${amountInr.toLocaleString("en-IN")}` : "Confirmed";

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Your Embeddly hardware internship payment is confirmed.</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>Embeddly</Text>
          <Heading style={heading}>Payment confirmed</Heading>
          <Text style={paragraph}>Hi {fullName || "there"},</Text>
          <Text style={paragraph}>
            We’ve confirmed your payment for the Embeddly Hardware Internship Training Program. Your registration is now marked as paid.
          </Text>

          <Section style={details}>
            <Text style={detailLine}><strong>Plan:</strong> {plan || "Hardware Internship"}</Text>
            <Text style={detailLine}><strong>Training location:</strong> {location || "Confirmed separately"}</Text>
            <Text style={detailLine}><strong>Personal kit:</strong> {withKit ? "Included" : "Not included"}</Text>
            <Text style={detailLine}><strong>Amount paid:</strong> {amount}</Text>
            {paymentId ? <Text style={detailLine}><strong>Payment reference:</strong> {paymentId}</Text> : null}
          </Section>

          <Text style={paragraph}>Training starts from 7 December 2026. Keep this email for your records.</Text>
          <Button style={button} href="https://embeddly.in/payment-complete">Back to Embeddly</Button>
          <Hr style={rule} />
          <Text style={footer}>
            Questions? Email <Link style={link} href="mailto:admin@squaroots.com">admin@squaroots.com</Link> or call +91 82480 74812 / +91 91502 55738.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export const template = {
  component: PaymentConfirmation,
  subject: "Your Embeddly payment is confirmed",
  displayName: "Payment confirmation",
  previewData: {
    fullName: "Aarav",
    plan: "Classic Plan",
    location: "Salem",
    withKit: true,
    amountInr: 8500,
    paymentId: "pay_example123",
  },
} satisfies TemplateEntry;

const main = {
  backgroundColor: "#ffffff",
  fontFamily: "Exo, Arial, sans-serif",
};

const container = {
  margin: "0 auto",
  maxWidth: "600px",
  padding: "32px 24px",
};

const brand = {
  color: "#30175b",
  fontSize: "24px",
  fontWeight: "600",
  margin: "0 0 28px",
};

const heading = {
  color: "#30175b",
  fontSize: "30px",
  lineHeight: "1.2",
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

const detailLine = {
  color: "#332f38",
  fontSize: "15px",
  lineHeight: "1.5",
  margin: "12px 0",
};

const button = {
  backgroundColor: "#30175b",
  borderRadius: "6px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "16px",
  fontWeight: "600",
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

const link = {
  color: "#30175b",
};
