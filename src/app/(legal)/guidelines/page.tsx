import type { Metadata } from "next";
import Link from "next/link";
import { LegalHeader, Related } from "@/components/Legal";

export const metadata: Metadata = { title: "Community guidelines & posting rules – Kiosk" };

export default function GuidelinesPage() {
  return (
    <>
      <LegalHeader
        title="Community guidelines & posting rules"
        intro={<>Kiosk works because people are honest and kind to each other. These rules apply to listings, store pages, logos, coupons, chat messages and reviews.</>}
      />

      <h2>Be honest</h2>
      <ul>
        <li>Use your own real photos of the actual item. Stock photos are only allowed for new, sealed items, alongside at least one real photo.</li>
        <li>Describe the condition truthfully and mention any faults, damage, missing parts or repairs.</li>
        <li>Show the full price in NZ dollars, including GST if you are GST-registered. Say clearly if delivery, call-out or other fees are extra. Do not advertise a price you will not honour.</li>
        <li>If you sell as a business or regularly resell, say so (&ldquo;in trade&rdquo;). Consumer law requires it.</li>
        <li>Discounts and flash deals must be real: the &ldquo;was&rdquo; price must be a price you genuinely charged. Fake discounts break the Fair Trading Act.</li>
        <li>Do not make claims you cannot back up (for example &ldquo;genuine&rdquo;, &ldquo;as new&rdquo;, &ldquo;cures&rdquo;, &ldquo;eco-friendly&rdquo;).</li>
      </ul>

      <h2>Post in the right place</h2>
      <ul>
        <li>One listing per item or service. Do not post the same thing many times or in the wrong category to get more views.</li>
        <li>Use a clear, accurate title. No keyword stuffing, all-caps or misleading brand names.</li>
        <li>Remove or mark your listing as sold once it is gone.</li>
        <li>Your location must be where the item actually is.</li>
      </ul>

      <h2>Keep it on Kiosk</h2>
      <ul>
        <li>Use the Kiosk chat to agree the deal. It protects you: it lets you create a receipt with an anti-fraud code, and lets us help if something goes wrong.</li>
        <li>Do not put phone numbers, emails or links in listing photos or titles to move people off Kiosk. You can share contact details in the chat once you are comfortable.</li>
        <li>Do not use the chat to send advertising or offers that the other person did not ask for.</li>
      </ul>

      <h2>Respect people</h2>
      <ul>
        <li>No harassment, threats, bullying, hate speech, or discrimination based on race, gender, religion, disability, sexual orientation, age or any other ground protected by the Human Rights Act 1993.</li>
        <li>No sexual, violent or graphic content.</li>
        <li>Do not post anyone else&rsquo;s personal information or photos of people without their consent.</li>
        <li>Communicating in a way that causes serious emotional distress may be an offence under the Harmful Digital Communications Act 2015.</li>
      </ul>

      <h2>Respect other people&rsquo;s brands and work</h2>
      <ul>
        <li>Your store name, logo and business card must be your own. Do not copy another business&rsquo;s name, logo, trade mark or design, and do not suggest you are linked to a brand when you are not.</li>
        <li>Only use photos and text you took, wrote or have permission to use.</li>
        <li>You may say a genuine product is made by a brand (for example &ldquo;Nike shoes&rdquo;), but you cannot sell copies.</li>
      </ul>

      <h2>Reviews</h2>
      <ul>
        <li>Review only real deals, and describe your own experience.</li>
        <li>No fake reviews, review swaps, paid reviews, or threats to leave a bad review to get something.</li>
        <li>Sellers can reply to reviews politely. Do not post personal information in reviews.</li>
      </ul>

      <h2>What happens if the rules are broken</h2>
      <p>Depending on how serious it is, we may: edit or hide content, remove a listing, logo or review, give a warning, limit features such as boosts, suspend the account, or close it permanently. Fraud, threats and illegal items may be reported to the Police. You can ask us to review a decision through <Link href="/contact">Contact &amp; disputes</Link>.</p>
      <p>See something that breaks these rules? <Link href="/report">Report it</Link>.</p>

      <Related links={[{ href: "/prohibited-items", label: "Prohibited items" }, { href: "/safety", label: "Safety tips" }, { href: "/report", label: "Report" }]} />
    </>
  );
}
