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
import { START_DATE, WORKSHOP_NAME } from "@/lib/plans";
import { KKR_START } from "@/lib/kkr";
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
  const legacyClassic = plan === "Classic Plan";

  return (
    <Html lang="en" dir="ltr">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Preview>Thank you for registering for Embeddly. Your payment is confirmed.</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>Embeddly</Text>
          <Heading style={heading}>Thank you for registering!</Heading>
          <Text style={paragraph}>Hi {fullName || "there"},</Text>
          <Text style={paragraph}>
            Thank you for registering for the {legacyClassic ? "Embeddly Hardware Internship Training Program" : `${WORKSHOP_NAME} Workshop`}. Your payment is confirmed, and your registration is now marked as paid.
          </Text>

          <Section style={details}>
            <Text style={sectionTitle}>Billing details</Text>
            <Text style={detailLine}><strong>Payment status:</strong> Paid</Text>
            <Text style={detailLine}><strong>Plan:</strong> {plan || "Hardware Internship"}</Text>
            <Text style={detailLine}><strong>Training location:</strong> {location || "Confirmed separately"}</Text>
            <Text style={detailLine}><strong>Personal kit:</strong> {withKit ? "Included" : "Not included"}</Text>
            <Text style={detailLine}><strong>Amount paid:</strong> {amount}</Text>
            {paymentId ? <Text style={detailLine}><strong>Payment reference:</strong> {paymentId}</Text> : null}
          </Section>

          <Text style={paragraph}><strong>{legacyClassic ? `Your course starts ${KKR_START.toLowerCase()}.` : `Your ${WORKSHOP_NAME} workshop is planned for the ${START_DATE.replace(" (planned)", "").replace(/^First/, "first")}. The exact start day will be confirmed.`}</strong> We look forward to building practical hardware skills with you. Keep this email as your payment receipt.</Text>
          <Button style={button} href="https://embeddly.in/payment-complete">Back to Embeddly</Button>
          <Hr style={rule} />
          <Text style={footer}><strong>Need help?</strong></Text>
          <Text style={footer}>Akshay V: <Link style={link} href="tel:+918248074812">+91 82480 74812</Link></Text>
          <Text style={footer}>Navaharish: <Link style={link} href="tel:+919150255738">+91 91502 55738</Link></Text>
          <Text style={footer}>Email: <Link style={link} href="mailto:admin@squaroots.com">admin@squaroots.com</Link></Text>
          <Text style={signoff}>Embeddly Team · Squaroots LLP</Text>
        </Container>
      </Body>
    </Html>
  );
};

export const template = {
  component: PaymentConfirmation,
  // Razorpay Test Mode receipts are labelled so they are never mistaken for real ones.
  subject: (data: Record<string, unknown>) => `${data["testMode"] === true ? "TEST — " : ""}Thank you for registering — your Embeddly payment is confirmed`,
  displayName: "Payment confirmation",
  previewData: {
    fullName: "Aarav",
    plan: "Basic Plan",
    location: "Salem",
    withKit: false,
    amountInr: 3800,
    paymentId: "pay_example123",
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

const signoff = {
  color: "#625c69",
  fontSize: "13px",
  lineHeight: "1.6",
  margin: "16px 0 0",
};

const link = {
  color: "#30175b",
};
