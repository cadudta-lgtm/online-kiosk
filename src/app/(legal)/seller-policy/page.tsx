import type { Metadata } from "next";
import Link from "next/link";
import { L, LegalHeader, Related } from "@/components/Legal";

export const metadata: Metadata = { title: "Seller verification policy – Kiosk" };

export default function SellerPolicyPage() {
  return (
    <>
      <LegalHeader
        title="Seller verification policy"
        intro={<>Every seller on Kiosk goes through an identity check before they can list. This page explains what we check, why, how we protect your documents, and what the &ldquo;Verified seller&rdquo; badge means.</>}
      />

      <h2>Who must be verified</h2>
      <p>Anyone who wants to publish listings or open a store. Buyers do not need to be verified.</p>

      <h2>Requirements</h2>
      <ul>
        <li>You are <strong>18 or older</strong>.</li>
        <li>You live in New Zealand or are legally allowed to sell here, and you have a New Zealand mobile number.</li>
        <li>A valid <strong>NZ driver licence or passport</strong>, a clear photo of its front and back, and a selfie holding it.</li>
        <li>Your full legal name, date of birth and address.</li>
        <li>If you sell as a business: your <strong>NZBN</strong> (New Zealand Business Number). Businesses are shown as traders so buyers know their Consumer Guarantees Act rights.</li>
      </ul>

      <h2>How the check works</h2>
      <ol>
        <li>You send your details from <Link href="/seller/verify">Get verified</Link>.</li>
        <li>A member of the Kiosk team compares the photo ID, the selfie and the details. Where available we may check an NZBN against the public NZBN register. We aim to review within 1 business day.</li>
        <li>You are approved, or we tell you why we could not approve you and how to fix it.</li>
      </ol>
      <p>We may ask for more information, or re-check a seller later, for example after a fraud report or if details change.</p>

      <h2>What the badge means (and does not mean)</h2>
      <p className="legal-note">&ldquo;Verified seller&rdquo; means that, when we checked, the seller provided an identity document that matched their selfie and details. <strong>It is not a guarantee</strong> of the seller&rsquo;s items, services, honesty or future behaviour, and it does not mean Kiosk endorses them. Always follow our <Link href="/safety">Safety tips</Link>.</p>

      <h2>Your documents and privacy</h2>
      <ul>
        <li>Your documents, date of birth, address and phone number are <strong>never shown</strong> on Kiosk and are seen only by authorised Kiosk staff.</li>
        <li>We use them only to verify you, prevent fraud and meet legal obligations. Shared with the Police or other authorities only when the law requires or allows it.</li>
        <li>We keep them while you are a seller and for up to 12 months after your account closes or your application is rejected, then delete them. Details are in the <Link href="/privacy">Privacy policy</Link>.</li>
        <li>You can ask for a copy, correction or deletion by emailing <L k="email" />.</li>
      </ul>

      <h2>Your promises as a seller</h2>
      <ul>
        <li>All the information you give is true and the documents are yours. Using someone else&rsquo;s identity is a crime and will be reported to the Police.</li>
        <li>You will keep your details up to date.</li>
        <li>You will follow the <Link href="/terms">Terms of use</Link>, the <Link href="/guidelines">Community guidelines</Link>, the <Link href="/prohibited-items">Prohibited items</Link> list and New Zealand consumer law.</li>
      </ul>

      <h2>Losing verification</h2>
      <p>We may remove the badge or suspend selling if information turns out to be false, documents expire, we receive credible fraud reports, or the rules are broken. You can ask us to review that decision through <Link href="/contact">Contact &amp; disputes</Link>.</p>

      <Related links={[{ href: "/privacy", label: "Privacy policy" }, { href: "/safety", label: "Safety tips" }, { href: "/terms", label: "Terms of use" }]} />
    </>
  );
}
