import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of use – Kiosk" };

const contact = process.env.CONTACT_EMAIL;

export default function TermsPage() {
  return (
    <div className="narrow box">
      <h1>Terms of use</h1>
      <p className="muted">Last updated: 14 December 2026</p>
      <p>By using Kiosk you agree to these terms. If you do not agree, please do not use the site.</p>

      <h2>What Kiosk is</h2>
      <p>
        Kiosk is a platform that connects buyers and sellers in New Zealand. Kiosk is not a party to any deal. We do not
        own, inspect or deliver the items or services listed, and we do not process payments. Buyers and sellers agree
        price, payment and delivery directly with each other in the chat.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>You must be at least 18 years old to sell, and you log in with your own Google account.</li>
        <li>You are responsible for what happens under your account. Keep your Google account secure.</li>
        <li>Sellers must complete identity verification and give accurate details.</li>
      </ul>

      <h2>Listings and conduct</h2>
      <ul>
        <li>Only list items and services you have the right to sell, described honestly, with real photos.</li>
        <li>Do not list anything illegal in New Zealand, stolen, counterfeit, dangerous or restricted.</li>
        <li>Do not harass, scam or mislead other users, and do not post spam.</li>
        <li>Consumer law, including the Fair Trading Act 1986 and, for businesses, the Consumer Guarantees Act 1993, still applies to your deals.</li>
      </ul>

      <h2>Receipts and reviews</h2>
      <p>Receipts and their anti-fraud codes record that both people confirmed a deal in the chat. Reviews must be honest and based on a real, confirmed deal.</p>

      <h2>Our rights</h2>
      <p>We may remove listings, store content or reviews, and suspend or close accounts, that break these terms or put other users at risk.</p>

      <h2>Liability</h2>
      <p>
        Kiosk is provided as is. To the extent the law allows, we are not responsible for the items, services, payments
        or conduct of users, or for any loss arising from a deal between users. Nothing in these terms limits rights you
        have under New Zealand law that cannot be excluded.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms. We will change the date above when we do, and continued use means you accept the new terms.</p>

      <h2>Law</h2>
      <p>These terms are governed by the laws of New Zealand.</p>

      {contact ? <p>Questions? Email <a href={`mailto:${contact}`}>{contact}</a>.</p> : null}
    </div>
  );
}
