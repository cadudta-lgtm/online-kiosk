import type { Metadata } from "next";
import Link from "next/link";
import { L, LegalHeader, Operator, Related } from "@/components/Legal";

export const metadata: Metadata = { title: "Terms of use – Kiosk" };

export default function TermsPage() {
  return (
    <>
      <LegalHeader
        title="Terms of use"
        intro={<>These terms are the agreement between you and Kiosk when you use Kiosk (the website and any app). Please read them. By creating an account or using Kiosk you agree to them. If you do not agree, please do not use Kiosk.</>}
      />
      <p className="legal-note"><Operator />. In these terms, &ldquo;Kiosk&rdquo;, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean that operator. &ldquo;You&rdquo; means the person using Kiosk.</p>

      <h2>1. What Kiosk is (and is not)</h2>
      <ul>
        <li>Kiosk is an online classifieds platform for New Zealand. It lets people publish listings for items and services, and lets buyers and sellers talk to each other in Kiosk&rsquo;s built-in chat.</li>
        <li><strong>Kiosk only acts as an intermediary and is not a party to any deal.</strong> The contract for a sale or service is made directly between the buyer and the seller, and they are responsible for it. We are not the seller, an agent, an auctioneer or a broker, and we are not responsible for any transaction between users.</li>
        <li><strong>Kiosk does not process payments, hold money, ship items or provide escrow.</strong> Buyers and sellers agree price, payment, pick-up or delivery between themselves.</li>
        <li>We do not inspect, own or guarantee the items, services, listings, stores or users on Kiosk. Seller verification checks identity only; it is not an endorsement or a guarantee of quality (see the <Link href="/seller-policy">Seller verification policy</Link>).</li>
      </ul>

      <h2>2. Who can use Kiosk</h2>
      <ul>
        <li>You must be at least 16 years old to create an account, and at least 18 to sell, to open a store, or to buy or sell any age-restricted item or service.</li>
        <li>You log in with your own Google account. One person, one account, unless we agree otherwise. Do not share or sell your account.</li>
        <li>You are responsible for everything done through your account. Keep your Google account secure and tell us straight away if you think it has been misused.</li>
        <li>You must give us true and up-to-date information, including during seller verification.</li>
      </ul>

      <h2>3. Listings, stores and content you post</h2>
      <ul>
        <li>You may only list items you own or have the right to sell, and services you are able and allowed to provide.</li>
        <li>Listings must be honest and accurate: real photos of the actual item, the true condition, any known faults, and the full price. Follow our <Link href="/guidelines">Community guidelines</Link> and the <Link href="/prohibited-items">Prohibited &amp; restricted items</Link> list.</li>
        <li>Store pages, logos, business cards, coupons, flash deals and reviews are published by users <strong>without prior approval</strong> by Kiosk. You are responsible for them, and they must not copy another person&rsquo;s brand, logo, photos or text (see the <Link href="/report">takedown process</Link>).</li>
        <li><strong>Stores prepared by Kiosk:</strong> if the Kiosk team set up your store with your agreement, you become responsible for it when you press &ldquo;Accept and publish&rdquo;, just as if you had created it. Check it carefully first: by accepting, you confirm you own or are authorised to represent the business and that the content can be published. Kiosk never publishes a prepared store without the owner&rsquo;s acceptance (see section 4B of the <Link href="/privacy#business-stores">Privacy policy</Link>).</li>
        <li>You keep ownership of what you post. You give Kiosk a non-exclusive, worldwide, royalty-free licence to host, copy, display, resize and promote that content on Kiosk and in Kiosk&rsquo;s own marketing of the listing, for as long as it is on Kiosk and for a reasonable time afterwards (for example in backups).</li>
      </ul>

      <h2>4. Selling in trade: your obligations under consumer law</h2>
      <p>
        If you sell as a business or regularly buy goods to resell (being &ldquo;in trade&rdquo;), you must clearly say so in your listings and store, as required by the Fair Trading Act 1986 and the Consumer Information Standards (Disclosure of Traders&rsquo; Status) Regulations 2013. Adding your NZBN during seller verification and selling through a store helps show this. Traders must comply with the Fair Trading Act 1986 and the Consumer Guarantees Act 1993 (goods must be of acceptable quality, fit for purpose and as described), and must not include unfair terms in their own conditions of sale.
      </p>
      <p>
        Private sellers (people selling their own things, not in trade) are not covered by the Consumer Guarantees Act, but must still describe items honestly. The law on misrepresentation and the Contract and Commercial Law Act 2017 apply to every sale.
      </p>
      <p>Motor vehicle traders must be registered under the Motor Vehicle Sales Act 2003, show their registration number, and display a Consumer Information Notice for each used vehicle, as required by the Consumer Information Standards (Used Motor Vehicles) Regulations 2008. Under that Act, a person who sells more than 6 vehicles in 12 months is presumed to be a motor vehicle trader, so Kiosk limits private sellers to 6 vehicle listings in any 12 months.</p>

      <h3>Good practice before closing a deal (buyers and sellers)</h3>
      <ul>
        <li><strong>Buyers:</strong> never pay, transfer or deposit money until you have seen the item (or confirmed the service), checked that everything is right and are confident the deal is safe. Check the seller&rsquo;s verification badge and reviews, and that the bank account name matches the seller.</li>
        <li><strong>Sellers:</strong> describe the item honestly, and hand it over only when the payment has actually cleared into your bank account.</li>
        <li><strong>Both:</strong> agree price, payment and handover in the Kiosk chat, create a Kiosk receipt, meet in a safe public place, and stop and <Link href="/report">report</Link> anything suspicious. See the <Link href="/safety">Safety tips</Link>.</li>
      </ul>

      <h2>5. Chat and messages</h2>
      <ul>
        <li>Use the chat to arrange your deal. Do not send spam, unsolicited commercial messages, threats, harassment or anything that breaks the Harmful Digital Communications Act 2015 or the Unsolicited Electronic Messages Act 2007.</li>
        <li>Do not use contact details you learn on Kiosk to send marketing to people who have not agreed to it.</li>
        <li>Messages are checked automatically for common scam signs, and our safety staff may read a conversation when it is reported or flagged by that check. Only authorised Kiosk staff can do this, and only for those purposes. We may suspend accounts that scam, harass or break these terms. See <Link href="/privacy#chat-safety">Chat safety in the Privacy policy</Link>.</li>
      </ul>

      <h2>6. Receipts, reviews and ratings</h2>
      <ul>
        <li>A Kiosk receipt and its anti-fraud code record that both people confirmed a deal in the chat, and a fingerprint (hash) of the conversation at that moment. A receipt is a record, not a guarantee that payment was made or that the item was delivered.</li>
        <li>Reviews must be honest and about a real, confirmed deal. Do not offer or accept rewards for reviews, review yourself, or pressure someone to change a review. Fake reviews can be misleading conduct under the Fair Trading Act.</li>
      </ul>

      <h2>7. Free tools, boosts, flash deals, coupons and invitations</h2>
      <p>Free promotional tools are described in the <Link href="/advertising-policy">Advertising, boosts &amp; deals policy</Link>. We may change, limit or stop them at any time. If we start charging for any feature we will tell you the price clearly before you use it, and you will never be charged without agreeing first.</p>

      <h2>8. Things you must not do</h2>
      <ul>
        <li>Break any New Zealand law, or help someone else do so.</li>
        <li>Scam, mislead or defraud anyone, or ask for payment by methods meant to avoid detection.</li>
        <li>Post content that is illegal, objectionable, hateful, discriminatory, sexual, violent or that infringes someone&rsquo;s copyright, trade mark or privacy.</li>
        <li>Scrape, copy or harvest data from Kiosk, use bots, interfere with the site&rsquo;s security, or try to get around a suspension or our limits.</li>
        <li>Create fake accounts, fake listings, fake receipts or fake reviews.</li>
      </ul>

      <h2>9. What we can do</h2>
      <p>To keep Kiosk safe and lawful we may, acting reasonably: remove or hide listings, store content, logos, reviews or messages; limit features; ask for more information; suspend or close accounts; and share information with the Police or other authorities where the law allows or requires. Where practical we will tell you why and give you a chance to respond. You can ask us to review a decision (see <Link href="/contact">Contact &amp; disputes</Link>).</p>

      <h2>10. Problems with a deal</h2>
      <p>Because Kiosk is not part of the deal, disputes about an item, a service or a payment are between the buyer and the seller. We encourage you to try to sort it out in the chat first. Our <Link href="/contact">Contact &amp; disputes</Link> page lists free options, such as the Disputes Tribunal, Consumer Protection and the Police for fraud. We will cooperate with lawful requests for information.</p>

      <h2>11. Liability</h2>
      <ul>
        <li>Kiosk is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. We do our best to keep it running and safe but we do not promise it will always be available or error-free.</li>
        <li>To the extent the law allows, we are not liable for: the items, services, listings or conduct of users; any payment, delivery or meeting between users; or any indirect or consequential loss, or loss of profit, data or opportunity.</li>
        <li>These limits do not apply to loss caused by our own fraud, wilful misconduct or a breach of the Privacy Act 2020.</li>
        <li>To the extent the law allows, our total liability to you for any claim about Kiosk is limited to NZ$100 or the total amount you have paid us in the 12 months before the claim, whichever is greater.</li>
        <li><strong>Nothing in these terms limits any right you have under New Zealand law that cannot be excluded</strong>, including under the Consumer Guarantees Act 1993 and the Fair Trading Act 1986 where they apply to services we provide to you as a consumer.</li>
        <li>If you use Kiosk for business purposes, you agree that the Consumer Guarantees Act 1993 does not apply to our services to you, and that it is fair and reasonable to contract out of sections 9, 12A, 13 and 14(1) of the Fair Trading Act 1986, as allowed by section 5D of that Act.</li>
      </ul>

      <h2>12. Indemnity</h2>
      <p>If you break these terms or the law, and that causes a claim against Kiosk by someone else, you agree to cover Kiosk&rsquo;s reasonable costs and losses from that claim, except to the extent Kiosk caused them.</p>

      <h2>13. Closing your account</h2>
      <p>You can stop using Kiosk at any time and ask us to close your account by contacting <L k="email" />. Some information may be kept after closure, as explained in the <Link href="/privacy">Privacy policy</Link>.</p>

      <h2>14. Changes to these terms</h2>
      <p>We may update these terms, for example when we add features or the law changes. We will change the date at the top, and for important changes we will give at least 14 days&rsquo; notice on the site or by email before they take effect. If you do not agree with a change, you can close your account before it takes effect. If you keep using Kiosk after a change takes effect, the new terms apply.</p>

      <h2>15. General</h2>
      <ul>
        <li>These terms are governed by the laws of New Zealand, and the courts and tribunals of New Zealand have jurisdiction.</li>
        <li>If part of these terms cannot be enforced, the rest still applies.</li>
        <li>These terms, together with the policies linked from them, are the whole agreement between you and us about Kiosk.</li>
        <li>If these terms are shown in another language, the English version applies.</li>
      </ul>

      <Related links={[{ href: "/privacy", label: "Privacy policy" }, { href: "/guidelines", label: "Community guidelines" }, { href: "/prohibited-items", label: "Prohibited items" }, { href: "/contact", label: "Contact & disputes" }]} />
    </>
  );
}
