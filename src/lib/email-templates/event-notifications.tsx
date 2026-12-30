import React from "react";
import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

type Props = { fullName?: string; reference?: string; kind?: string; amountInr?: number; paymentId?: string };
const main = { backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" };
const container = { padding: "32px 24px", maxWidth: "600px", margin: "0 auto", color: "#332f38" };

function PaymentAlert({ fullName, amountInr, paymentId }: Props) {
  return <Html lang="en" dir="ltr"><Head /><Preview>A student payment has been confirmed.</Preview><Body style={main}><Container style={container}>
    <Heading>Embeddly — new confirmed payment</Heading>
    <Text>Student: {fullName || "Student"}</Text>
    <Text>Amount: {typeof amountInr === "number" ? `₹${amountInr.toLocaleString("en-IN")}` : "Confirmed"}</Text>
    <Text>Payment reference: {paymentId}</Text>
    <Text>The registration is marked Paid. View the registration in Lovable Cloud.</Text>
  </Container></Body></Html>;
}

function RequestAlert({ reference, kind }: Props) {
  return <Html lang="en" dir="ltr"><Head /><Preview>A new request was saved.</Preview><Body style={main}><Container style={container}>
    <Heading>Embeddly — new {kind || "request"}</Heading><Text>Reference: {reference}</Text>
    <Text>Open Lovable Cloud to read the request and update its status. Private complaint details are not included in this alert.</Text>
  </Container></Body></Html>;
}

function RequestConfirmation({ fullName, reference, kind }: Props) {
  return <Html lang="en" dir="ltr"><Head /><Preview>Your Embeddly request has been received.</Preview><Body style={main}><Container style={container}>
    <Heading>We received your {kind || "request"}</Heading><Text>Hi {fullName || "there"},</Text>
    <Text>Your reference number is {reference}. Please keep it when contacting us.</Text>
    <Text>{kind === "complaint" ? "We acknowledge complaints within 3 working days and normally resolve them within 30 days." : "Your refund request will be reviewed. This confirmation does not mean a refund has been approved."}</Text>
    <Text>Reply to this email for help, or contact admin@squaroots.com.</Text>
    <Text>Embeddly Team · Squaroots LLP</Text>
  </Container></Body></Html>;
}

export const paymentAlert = { component: PaymentAlert, subject: "Embeddly — new confirmed student payment", displayName: "New payment alert", to: "lead@embeddly.in", previewData: { fullName: "Example Student", amountInr: 3800, paymentId: "pay_example" } } satisfies TemplateEntry;
export const requestAlert = { component: RequestAlert, subject: "Embeddly — new complaint or refund request", displayName: "Complaint or refund alert", to: "lead@embeddly.in", previewData: { kind: "complaint", reference: "CMP-EXAMPLE" } } satisfies TemplateEntry;
export const requestConfirmation = { component: RequestConfirmation, subject: "Embeddly — your request reference", displayName: "Complaint or refund confirmation", previewData: { fullName: "Example Student", kind: "refund request", reference: "REF-EXAMPLE" } } satisfies TemplateEntry;