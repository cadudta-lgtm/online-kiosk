import type { Metadata } from "next";
import Link from "next/link";
import { L, LegalHeader, Operator, Related } from "@/components/Legal";

export const metadata: Metadata = { title: "Contact & disputes – Kiosk" };

export default function ContactPage() {
  return (
    <>
      <LegalHeader title="Contact & disputes" intro={<>How to reach Kiosk, and what to do if a deal goes wrong.</>} />

      <h2>Contact Kiosk</h2>
      <ul>
        <li><strong>Email:</strong> <L k="email" /> (support, reports, privacy and legal notices). We aim to reply within 2 business days.</li>
        <li><strong>Postal address for legal notices:</strong> <L k="address" /></li>
        <li><strong>Operator:</strong> <Operator />.</li>
        <li><strong>Privacy Officer:</strong> <L k="privacyOfficer" /></li>
      </ul>
      <p>To report a listing, scam or copyright/trade mark issue, please use the <Link href="/report">report page</Link>, which tells you what to include.</p>

      <h2>A problem with a deal</h2>
      <p>Kiosk is a platform that connects people. We are not part of the deal and do not hold payments, so we cannot refund you or force a seller to act. But there are good, mostly free ways to sort things out:</p>
      <ol>
        <li><strong>Talk to the other person in the Kiosk chat.</strong> Explain the problem calmly and say what would fix it (repair, replacement, refund). Keep everything in the chat as evidence.</li>
        <li><strong>Check your receipt.</strong> A Kiosk receipt with an anti-fraud code records the deal both of you confirmed. Anyone can check it at <Link href="/verify">Check a receipt</Link>.</li>
        <li><strong>Know your rights.</strong>
          <ul>
            <li>Buying from a <strong>business or trader</strong>: the Consumer Guarantees Act 1993 gives you rights to a repair, replacement or refund if goods are faulty, not fit for purpose or not as described. See <a href="https://www.consumerprotection.govt.nz" target="_blank" rel="noopener noreferrer">consumerprotection.govt.nz</a>.</li>
            <li>Buying from a <strong>private seller</strong>: the Consumer Guarantees Act does not apply, but the seller must not mislead you. If the item was misrepresented you may be able to cancel the contract or claim damages under the Contract and Commercial Law Act 2017.</li>
          </ul>
        </li>
        <li><strong>Get free advice</strong> from <a href="https://www.cab.org.nz" target="_blank" rel="noopener noreferrer">Citizens Advice Bureau</a> (0800 367 222) or <a href="https://communitylaw.org.nz" target="_blank" rel="noopener noreferrer">Community Law</a>.</li>
        <li><strong>Disputes Tribunal:</strong> for claims up to NZ$60,000, a low-cost, informal process without lawyers. See <a href="https://www.disputestribunal.govt.nz" target="_blank" rel="noopener noreferrer">disputestribunal.govt.nz</a>.</li>
        <li><strong>Misleading traders</strong> can be reported to the <a href="https://comcom.govt.nz" target="_blank" rel="noopener noreferrer">Commerce Commission</a>.</li>
        <li><strong>Fraud or theft</strong>: report to your bank and the Police (105, or 111 in an emergency).</li>
      </ol>
      <p>Tell us too, using the <Link href="/report">report page</Link>. We can act against accounts that break our rules and we will cooperate with the Police and the Disputes Tribunal when the law allows.</p>

      <h2>A problem with Kiosk</h2>
      <p>If you disagree with a decision we made (for example a removed listing, a rejected verification or a suspended account) or have a complaint about our service:</p>
      <ol>
        <li>Email <L k="email" /> with the subject &ldquo;Review request&rdquo;, your account email and why you think the decision was wrong.</li>
        <li>Someone who was not involved in the original decision will review it and reply within 10 business days.</li>
        <li>If you are still not satisfied, you may use the options above, such as the Disputes Tribunal. For privacy complaints you can go to the <a href="https://www.privacy.org.nz" target="_blank" rel="noopener noreferrer">Office of the Privacy Commissioner</a>.</li>
      </ol>

      <Related links={[{ href: "/report", label: "Report" }, { href: "/safety", label: "Safety tips" }, { href: "/terms", label: "Terms of use" }]} />
    </>
  );
}
