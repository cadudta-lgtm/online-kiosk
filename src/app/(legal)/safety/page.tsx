import type { Metadata } from "next";
import Link from "next/link";
import { LegalHeader, Related } from "@/components/Legal";

export const metadata: Metadata = { title: "Safety tips – Kiosk" };

export default function SafetyPage() {
  return (
    <>
      <LegalHeader
        title="Safety tips"
        intro={<>Most people on Kiosk are genuine. These simple habits help you avoid the few who are not. Remember: Kiosk does not handle payments, so <strong>Kiosk will never ask you to pay us for an item, and never sends payment links or &ldquo;release your funds&rdquo; emails.</strong></>}
      />

      <p className="legal-note"><strong>Kiosk only connects buyers and sellers.</strong> Kiosk is not part of the deal and is not responsible for the item, the payment or the delivery. Before you close a deal, both sides should follow the checklist below.</p>

      <h2>Before you close the deal: checklist for both sides</h2>
      <table>
        <thead><tr><th>Buyer</th><th>Seller</th></tr></thead>
        <tbody>
          <tr><td><strong>Never deposit or transfer money</strong> until you have seen the item, checked it and are sure the deal is safe.</td><td>Hand over the item <strong>only when the money is actually in your bank account</strong>. Screenshots are not payment.</td></tr>
          <tr><td>Check the seller: Verified badge, reviews from confirmed deals, and that the bank account name matches.</td><td>Check the buyer&rsquo;s profile and keep the whole conversation in the Kiosk chat.</td></tr>
          <tr><td>For vehicles: free vehicle check, PPSR search (money owing) and a test drive.</td><td>Describe faults honestly and give the buyer time to inspect.</td></tr>
          <tr><td>Agree the price and handover in the chat and create a Kiosk receipt.</td><td>Confirm the receipt only for the deal you actually agreed.</td></tr>
        </tbody>
      </table>
      <p>If anything feels wrong, stop. It is always fine to walk away from a deal.</p>

      <h2>Common scams to watch for</h2>
      <ul>
        <li><strong>Fake payment confirmations:</strong> screenshots or emails saying money was sent &ldquo;pending&rdquo; or &ldquo;held by Kiosk&rdquo;. Kiosk never holds money. Only hand over an item once the money is actually in your bank account.</li>
        <li><strong>Overpayment:</strong> a buyer &ldquo;accidentally&rdquo; pays too much and asks for a refund of the difference. The original payment is fake or will be reversed.</li>
        <li><strong>Codes and links:</strong> never share a code sent to your phone or email, and do not click links to &ldquo;verify&rdquo; or &ldquo;receive payment&rdquo;.</li>
        <li><strong>Deposits for items you have not seen:</strong> especially rentals, pets, cars and concert tickets. Do not pay a deposit to hold something you cannot view.</li>
        <li><strong>Too good to be true:</strong> very low prices, sellers &ldquo;overseas&rdquo; or &ldquo;in the army&rdquo;, pressure to decide fast.</li>
        <li><strong>Moving off Kiosk:</strong> people who immediately ask to chat on WhatsApp or email. Keep the conversation on Kiosk until you are sure.</li>
        <li><strong>Gift cards, crypto or money transfer services</strong> as payment: these are almost impossible to recover.</li>
      </ul>

      <h2>Paying and getting paid</h2>
      <ul>
        <li>Paying cash on pick-up, after you have seen the item, is the safest option.</li>
        <li>For bank transfers, check the account name matches the seller&rsquo;s verified name on Kiosk. Use the banks&rsquo; Confirmation of Payee check where available.</li>
        <li>Sellers: wait until a bank transfer has actually cleared before releasing the item.</li>
        <li>Create a Kiosk <strong>receipt</strong> from the chat once you agree the deal. It records the deal with an anti-fraud code that anyone can check at <Link href="/verify">Check a receipt</Link>.</li>
      </ul>

      <h2>Meeting in person</h2>
      <ul>
        <li>Meet in a busy public place in daylight: a supermarket car park, a café, or outside a Police station. Many stations are happy to be a safe exchange spot.</li>
        <li>Tell a friend or family member where you are going and who you are meeting. Bring someone with you if you can.</li>
        <li>If someone is coming to your home, have someone else there and keep valuables out of sight.</li>
        <li>Check the item works before paying: turn on electronics, check serial numbers, test-drive cars with your own licence.</li>
        <li>For vehicles, run a PPSR check for money owing and compare the VIN with the registration.</li>
        <li>Trust your instincts. If something feels wrong, leave.</li>
        <li>For age-restricted items, check the buyer&rsquo;s photo ID at handover.</li>
      </ul>

      <h2>Services</h2>
      <ul>
        <li>Check that tradespeople hold the licence their work requires (for example on the Electrical Workers Registration Board or Plumbers, Gasfitters and Drainlayers Board registers, or the Licensed Building Practitioners register).</li>
        <li>Get a written quote in the chat before work starts, and do not pay large amounts up front.</li>
      </ul>

      <h2>If something goes wrong</h2>
      <ul>
        <li><strong>In danger? Call 111.</strong></li>
        <li>Report the listing or user to us through the <Link href="/report">report page</Link>, and keep the chat (do not delete it).</li>
        <li>Contact your bank immediately if you paid a scammer. They may be able to stop or recover the payment.</li>
        <li>Report scams and fraud to the Police at <a href="https://www.police.govt.nz" target="_blank" rel="noopener noreferrer">105</a> and to <a href="https://www.ncsc.govt.nz" target="_blank" rel="noopener noreferrer">the National Cyber Security Centre (NCSC)</a>.</li>
        <li>Forward scam texts to 7726 (free) and get help with online harm from <a href="https://netsafe.org.nz" target="_blank" rel="noopener noreferrer">Netsafe</a> (0508 638 723).</li>
        <li>If your identity documents may have been stolen, contact <a href="https://www.idcare.org" target="_blank" rel="noopener noreferrer">IDCARE</a>.</li>
      </ul>

      <Related links={[{ href: "/report", label: "Report a listing" }, { href: "/seller-policy", label: "Seller verification" }, { href: "/contact", label: "Contact & disputes" }]} />
    </>
  );
}
