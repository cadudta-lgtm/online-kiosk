import type { Metadata } from "next";
import Link from "next/link";
import { L, LegalHeader, Operator, Related } from "@/components/Legal";

export const metadata: Metadata = { title: "Privacy policy – Kiosk" };

export default function PrivacyPage() {
  return (
    <>
      <LegalHeader
        title="Privacy policy"
        intro={<>This policy explains what personal information Kiosk collects, why, who we share it with, and the rights you have. We follow the New Zealand Privacy Act 2020 and its Information Privacy Principles.</>}
      />
      <p className="legal-note"><Operator />. We are the agency responsible for your personal information. Our Privacy Officer is <L k="privacyOfficer" />, and you can reach them at <L k="email" />.</p>

      <h2>1. What we collect</h2>
      <table>
        <thead><tr><th>Information</th><th>Where it comes from</th><th>Why we need it</th></tr></thead>
        <tbody>
          <tr><td>Name, email address and profile picture</td><td>Google, when you choose &ldquo;Continue with Google&rdquo;. We never receive your Google password.</td><td>To create your account and log you in.</td></tr>
          <tr><td>Listings, photos, prices, store page, logo, business card, coupons and flash deals</td><td>You</td><td>To publish them on Kiosk.</td></tr>
          <tr><td>Chat messages</td><td>You and the people you chat with</td><td>To deliver your messages, create receipts, check for scams automatically, and investigate reports (see section 4A).</td></tr>
          <tr><td>Seller verification: full legal name, date of birth, address, NZ mobile number, photo ID type and number, photos of your ID and a selfie, optional NZBN</td><td>You, when you apply to sell</td><td>To confirm sellers are real adults, reduce scams and identify traders. Required by our <Link href="/seller-policy">Seller verification policy</Link>.</td></tr>
          <tr><td>Receipts, anti-fraud codes, reviews (including review photos, the town or city shown with a review, and seller replies), ratings and &ldquo;Helpful&rdquo; votes</td><td>You and the other person in the deal</td><td>To record deals, let anyone check a receipt and show seller ratings.</td></tr>
          <tr><td>Vehicle listings: number plate, VIN, odometer and, for traders, the MVTR number and Consumer Information Notice</td><td>You, when you list a vehicle</td><td>So buyers can check the vehicle on official registers, and to meet vehicle sales law. The plate and VIN are shown only to logged-in users.</td></tr>
          <tr><td>Saved listings, invitation code used, boosts and deals you run</td><td>Your use of Kiosk</td><td>To provide those features and invitation rewards.</td></tr>
          <tr><td>Business stores prepared by Kiosk: business name, contact name, owner&rsquo;s email, logo, photos, description, links and services, plus a record of when and how the business agreed</td><td>The business itself, after it agreed to have a store prepared (see section 4B)</td><td>To set up the store and send the owner a private invitation to review it.</td></tr>
          <tr><td>Reports and complaints</td><td>The person reporting</td><td>To handle the report and keep Kiosk safe.</td></tr>
          <tr><td>Technical data: IP address, browser, device, pages requested, error logs, cookies, your language choice</td><td>Your browser, automatically</td><td>To run, secure and fix the site. See the <Link href="/cookies">Cookie policy</Link>.</td></tr>
          <tr><td>Anonymous site statistics: pages viewed, searches, shares and whether you are on a phone or computer</td><td>Your browser, automatically</td><td>To see how Kiosk is used. We do not store your IP address, name or account with these statistics; visits are counted with a code that changes every day and cannot be traced back to you. If your browser sends &ldquo;Do Not Track&rdquo; or &ldquo;Global Privacy Control&rdquo;, we do not count you.</td></tr>
        </tbody>
      </table>
      <p>You do not have to give us information, but if you do not, we may not be able to provide some features (for example, you cannot sell without verification).</p>

      <h2>2. Information we get about you from other people</h2>
      <p>Sometimes other users give us information about you, for example in a chat, a review, a receipt or a report. Where the Privacy Act requires it (Information Privacy Principle 3A), we will take reasonable steps to let you know we have collected it, why, and who will see it, unless an exception applies (for example, where telling you would prejudice an investigation into a scam or the information is already public on Kiosk).</p>

      <h2>3. How we use it</h2>
      <ul>
        <li>To provide Kiosk: accounts, listings, stores, chat, receipts, reviews, rankings and free tools.</li>
        <li>To verify sellers, prevent and investigate fraud, scams, spam and other misuse, and enforce our <Link href="/terms">Terms of use</Link>.</li>
        <li>To send you service messages (for example about your account, verification or a report). We will only send you marketing emails if you have agreed, and every marketing email will have an unsubscribe link, as required by the Unsolicited Electronic Messages Act 2007.</li>
        <li>To improve Kiosk using aggregated information that does not identify you.</li>
        <li>To comply with the law and respond to lawful requests from authorities.</li>
      </ul>
      <p><strong>We do not sell your personal information</strong>, and we do not share it with advertisers. Sponsored banners on Kiosk are not targeted using your personal information.</p>

      <h2>4. Who can see it</h2>
      <ul>
        <li><strong>Everyone:</strong> your public name and picture, listings, store page, logo, business card, ratings and reviews (with any photos and the town or city shown with them), and whether you are a verified seller.</li>
        <li><strong>Logged-in users:</strong> the number plate and VIN of vehicles you list.</li>
        <li><strong>The people in a chat:</strong> your messages. Kiosk&rsquo;s safety staff can also read a conversation, but only when it has been reported, flagged by our automatic scam check, or the two sides disagree about whether a deal happened (see section 4A). Receipts show the item, the date, the names of both people and the anti-fraud code; anyone with the code can check that a receipt is genuine.</li>
        <li><strong>Kiosk staff only:</strong> verification documents, your date of birth, address and phone number. These are never shown on the site.</li>
        <li><strong>Service providers</strong> who help us run Kiosk and process data only on our behalf: Vercel Inc. (website hosting, servers in Australia and a global network; and private file storage for listing photos, review photos and verification documents, which may be in the United States), Supabase Inc. (database, servers in Australia), and Google LLC (login).</li>
        <li><strong>Authorities:</strong> the Police, courts, the Commerce Commission, Netsafe or other agencies, where the law requires or allows it, for example to prevent or investigate a crime or a serious threat to someone&rsquo;s safety.</li>
        <li><strong>A buyer of our business</strong>, if Kiosk is sold or restructured, under the same protections.</li>
      </ul>

      <h2 id="chat-safety">4A. Chat safety: automatic checks and reported conversations</h2>
      <p>Scams in online classifieds often start in the chat. To protect buyers and sellers:</p>
      <ul>
        <li><strong>Automatic check:</strong> every message is checked by software (not a person) for common scam signs, such as asking to pay outside Kiosk or in advance, links to other websites, or asking to move to WhatsApp, phone or email. If a message has one of these signs, the person who receives it sees a safety warning, and the message is marked for our safety staff.</li>
        <li><strong>When staff read a conversation:</strong> only when someone in the conversation reports it, when a message was marked by the automatic check, or when the buyer and seller give different answers to the Kiosk Assistant about whether a deal happened (one says yes, the other says no). Staff do not browse other conversations.</li>
        <li><strong>Kiosk Assistant:</strong> after an offer is accepted, an automatic, rule-based assistant (not a person and not AI) asks the buyer and the seller separately whether the deal happened. Each answer is posted in the chat, so the other person always sees it. A confirmation from only one side never counts towards rankings.</li>
        <li><strong>What we may do:</strong> close the report, warn a user, remove content, or suspend (block) an account under our <Link href="/terms">Terms of use</Link>. A suspended account cannot log in or send messages, and its listings are paused. If your account is suspended you can ask us to review the decision.</li>
        <li><strong>Who knows about a report:</strong> we do not tell the other person who made a report, unless the law requires it (for example, a request from the Police).</li>
        <li>Reports, alerts and the related messages are kept as described in section 7 under &ldquo;Reports and fraud records&rdquo;.</li>
      </ul>
      <p>We do this to prevent fraud and keep Kiosk safe (Information Privacy Principles 1, 3 and 10 of the Privacy Act 2020). You are told about it here and in the chat itself.</p>

      <h2 id="business-stores">4B. Stores we prepare for businesses</h2>
      <p>Sometimes the Kiosk team offers to set up a store page for a local business. We only do this after the business says yes in writing.</p>
      <ul>
        <li><strong>What we use:</strong> only the name, logo, photos, text, links and services the business gave us or agreed to, and the owner&rsquo;s email address.</li>
        <li><strong>Hidden until accepted:</strong> a prepared store is a private draft. Nobody can see it on Kiosk until the owner signs in, reviews it and presses &ldquo;Accept and publish&rdquo;.</li>
        <li><strong>Only the owner can accept:</strong> the private invitation link works only for someone who signs in with Google using the email the store was prepared for, and only after Google has confirmed that email. The link expires after 14 days and we can cancel it at any time. We store only a scrambled (hashed) copy of the link.</li>
        <li><strong>Saying no:</strong> the owner can press &ldquo;No thanks, delete it&rdquo; on the invitation page, or reply &ldquo;STOP&rdquo; to the email. We then delete the prepared content and do not contact them about it again. The invitation email always says who sent it and how to say no, as the Unsolicited Electronic Messages Act 2007 requires.</li>
        <li><strong>Record we keep:</strong> who prepared the store, when the business agreed and how, and when the owner accepted or declined. This helps us show that nothing was published without consent.</li>
        <li><strong>After acceptance:</strong> the store belongs to the owner&rsquo;s account and is treated like any other store under this policy. Their services appear only after they pass seller verification.</li>
      </ul>

      <h2>5. Sending information overseas</h2>
      <p>Some of our service providers store or process information outside New Zealand (mainly Australia and the United States). Under Information Privacy Principle 12 we only do this where the provider is subject to privacy laws or contractual safeguards that give comparable protection to the Privacy Act 2020.</p>

      <h2>6. How we protect it</h2>
      <p>We use encrypted connections (HTTPS), private file storage and access controls so only authorised staff can see verification documents, and reputable hosting providers. No system is perfectly secure, so please also protect your Google account. If a privacy breach is likely to cause serious harm, we will notify you and the Office of the Privacy Commissioner as soon as practicable, as the Privacy Act requires.</p>

      <h2>7. How long we keep it</h2>
      <ul>
        <li>Account, listings and store: while your account is open.</li>
        <li>Seller verification documents: while you are a seller, and up to 12 months after your account closes or your application is rejected, to prevent repeat fraud. Then deleted.</li>
        <li>Messages, receipts and reviews: while the account is open, and receipts for up to 7 years so their codes can still be checked.</li>
        <li>Reports and fraud records: as long as reasonably needed for safety and legal reasons.</li>
        <li>Stores prepared for businesses that were never accepted: the content is deleted when the owner declines or we delete the draft, and unaccepted drafts are deleted within 90 days of the last invitation. We keep the consent record (business name, email, dates) for up to 2 years to show the invitation was lawful.</li>
      </ul>
      <p>When you close your account, we delete or anonymise your personal information except what we need to keep for these reasons or by law.</p>

      <h2>8. Your rights</h2>
      <ul>
        <li>You can ask for a copy of the personal information we hold about you, and ask us to correct it (Information Privacy Principles 6 and 7). We will respond within 20 working days. If we do not agree to correct it, you can ask us to attach your statement of the correction you wanted.</li>
        <li>You can ask us to delete your account and information.</li>
        <li>Email our Privacy Officer at <L k="email" />. We may need to confirm your identity first.</li>
        <li>If you are not satisfied with our response, you can complain to the Office of the Privacy Commissioner at <a href="https://www.privacy.org.nz" target="_blank" rel="noopener noreferrer">privacy.org.nz</a> or 0800 803 909.</li>
      </ul>

      <h2>9. Children</h2>
      <p>Kiosk is not for children under 16. Sellers must be 18 or older. If you think a child has given us personal information, contact us and we will delete it.</p>

      <h2>10. Changes</h2>
      <p>We will update the date at the top when we change this policy, and tell you about important changes on the site or by email.</p>

      <Related links={[{ href: "/cookies", label: "Cookie policy" }, { href: "/seller-policy", label: "Seller verification policy" }, { href: "/terms", label: "Terms of use" }]} />
    </>
  );
}
