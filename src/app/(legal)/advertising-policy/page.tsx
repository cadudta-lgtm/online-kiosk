import type { Metadata } from "next";
import Link from "next/link";
import { LegalHeader, Related } from "@/components/Legal";
import { AMBASSADOR_INVITES, BOOST_DAYS, DEAL_HOURS, MAX_ACTIVE_BOOSTS } from "@/lib/promo";

export const metadata: Metadata = { title: "Advertising, boosts & deals policy – Kiosk" };

export default function AdvertisingPolicyPage() {
  return (
    <>
      <LegalHeader
        title="Advertising, boosts & deals policy"
        intro={<>How sponsored banners, boosted listings, flash deals, store coupons, rankings and invitation rewards work on Kiosk, so that buyers can always tell what is promoted and why.</>}
      />

      <h2>1. Sponsored banners</h2>
      <ul>
        <li>Banners from businesses that pay (or are given space) to appear on Kiosk are always labelled <strong>&ldquo;Sponsored&rdquo;</strong> or &ldquo;Ad&rdquo; and name the advertiser.</li>
        <li>Ads must follow the Advertising Standards Authority codes (including the Advertising Standards Code, and the Children and Young People&rsquo;s Advertising Code), the Fair Trading Act 1986 and all other NZ laws. They must be truthful, not misleading and socially responsible.</li>
        <li>We do not accept ads for anything on the <Link href="/prohibited-items">Prohibited items</Link> list, or for gambling, alcohol, vaping, weight-loss treatments, financial schemes, political or issue advertising.</li>
        <li>Banners are not targeted using your personal information.</li>
        <li>Kiosk may refuse or remove any ad. Interested in advertising? See <Link href="/advertise">Advertise on Kiosk</Link>.</li>
      </ul>

      <h2>2. Boosted listings (&ldquo;Featured&rdquo;)</h2>
      <ul>
        <li>Verified sellers can boost a listing for {BOOST_DAYS} days, with up to {MAX_ACTIVE_BOOSTS} boosted listings at a time. Boosting is <strong>free while Kiosk launches</strong>.</li>
        <li>Boosted listings appear first in search and in Featured picks and show a <strong>&ldquo;Featured&rdquo;</strong> badge, so buyers know they are promoted.</li>
        <li>A boost changes position only. It does not mean Kiosk has checked or recommends the item.</li>
      </ul>

      <h2>3. Flash deals</h2>
      <ul>
        <li>Sellers can run a flash deal for {DEAL_HOURS.join(", ")} hours, showing a discounted price and a countdown.</li>
        <li>The original price must be a genuine price the seller recently charged for that item. A fake &ldquo;was&rdquo; price or a countdown that keeps restarting is misleading under the Fair Trading Act 1986 and is not allowed.</li>
        <li>The seller must honour the deal price for anyone who agrees to buy in the chat before the countdown ends, while stock lasts.</li>
      </ul>

      <h2>4. Store coupons</h2>
      <ul>
        <li>Coupons are created and honoured by the seller, not by Kiosk. The seller must state clearly what the coupon gives, any minimum spend and when it ends.</li>
        <li>Buyers mention the code in the chat. If a seller will not honour a published coupon, please <Link href="/report">report it</Link>.</li>
      </ul>

      <h2>5. Rankings, &ldquo;Top sellers&rdquo; and badges</h2>
      <ul>
        <li>Seller rankings and the Top sellers podium are calculated automatically from confirmed receipts and genuine reviews. Nobody can pay to appear there.</li>
        <li>Search results show boosted listings first, then the newest listings that match your search and filters.</li>
        <li>&ldquo;Verified&rdquo;, &ldquo;New&rdquo;, &ldquo;Featured&rdquo; and &ldquo;Kiosk Ambassador&rdquo; badges each have the meaning described on this page and in the <Link href="/seller-policy">Seller verification policy</Link>.</li>
      </ul>

      <h2>6. Invitations</h2>
      <ul>
        <li>Members who invite {AMBASSADOR_INVITES} friends who join Kiosk receive the &ldquo;Kiosk Ambassador&rdquo; badge. The badge has no money value and does not mean Kiosk has checked the member.</li>
        <li>Only invite people you know and who would want the invitation. Do not spam invite links by email, text or social media: commercial electronic messages need the recipient&rsquo;s consent under the Unsolicited Electronic Messages Act 2007.</li>
        <li>Fake accounts created to earn a badge will be removed.</li>
      </ul>

      <h2>7. Influencers and paid promotion by sellers</h2>
      <p>If a seller pays or gives free products to someone to promote their listing, store or brand (on Kiosk or elsewhere), that promotion must be clearly identified as an ad, as required by the Advertising Standards Code.</p>

      <h2>8. Changes and pricing</h2>
      <p>These tools are free today. If we start charging for any of them, we will show the full price, including GST, before you choose to use it. We will never charge you automatically without your agreement.</p>

      <Related links={[{ href: "/advertise", label: "Advertise on Kiosk" }, { href: "/guidelines", label: "Community guidelines" }, { href: "/terms", label: "Terms of use" }]} />
    </>
  );
}
