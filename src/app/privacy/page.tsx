import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy – Kiosk" };

const contact = process.env.CONTACT_EMAIL;

export default function PrivacyPage() {
  return (
    <div className="narrow box">
      <h1>Privacy policy</h1>
      <p className="muted">Last updated: 14 December 2026</p>
      <p>
        Kiosk is an online marketplace for New Zealand that connects buyers and sellers. This policy explains what
        personal information we collect, why, and the choices you have. We handle personal information in line with the
        New Zealand Privacy Act 2020.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Account details from Google:</strong> when you log in with Google we receive your name, email address and profile picture. We do not receive your Google password.</li>
        <li><strong>Listings and store pages:</strong> the text, photos, prices, logos and links you publish.</li>
        <li><strong>Messages:</strong> the chat messages you send to other users on Kiosk.</li>
        <li><strong>Seller verification:</strong> if you apply to sell, the identity details and documents you provide (for example a NZ driver licence or passport, a mobile number and an optional NZBN).</li>
        <li><strong>Receipts and reviews:</strong> deal confirmations, receipt codes and the reviews you leave or receive.</li>
        <li><strong>Technical data:</strong> basic logs (such as IP address and browser type) kept by our hosting provider to run and protect the site.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To create and run your account and let you log in.</li>
        <li>To show your listings and store page, and to deliver messages between buyers and sellers.</li>
        <li>To check that sellers are who they say they are, and to prevent fraud and misuse.</li>
        <li>To issue and verify receipts and to calculate seller ratings.</li>
      </ul>
      <p>We do not sell your personal information, and we do not use it for third-party advertising.</p>

      <h2>Who can see it</h2>
      <ul>
        <li>Your public name, listings, store page and reviews are visible to everyone.</li>
        <li>Your messages are visible only to you and the person you are chatting with. Kiosk staff may review them to investigate a report of fraud or abuse.</li>
        <li>Verification documents are seen only by Kiosk staff who approve sellers.</li>
        <li>We use service providers to run the site (Vercel for hosting and Supabase for the database, located in Australia). They process data only on our behalf.</li>
      </ul>

      <h2>Payments</h2>
      <p>Kiosk does not process payments. Buyers and sellers agree price, payment and delivery between themselves, so we do not hold card or bank details.</p>

      <h2>How long we keep it</h2>
      <p>We keep your information while your account is open. If you ask us to close your account we delete or anonymise your personal information, except where we need to keep it for legal reasons or to deal with an open fraud report.</p>

      <h2>Your rights</h2>
      <p>You can ask to see the personal information we hold about you and ask us to correct or delete it. If you are not happy with how we handle a request you can complain to the Office of the Privacy Commissioner (privacy.org.nz).</p>

      <h2>Contact</h2>
      <p>
        {contact ? (
          <>For privacy questions or requests, email <a href={`mailto:${contact}`}>{contact}</a>.</>
        ) : (
          <>A contact email for privacy questions will be published here shortly.</>
        )}
      </p>
    </div>
  );
}
