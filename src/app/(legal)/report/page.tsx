import type { Metadata } from "next";
import Link from "next/link";
import { L, LegalHeader, MailLink, Related } from "@/components/Legal";

export const metadata: Metadata = { title: "Report a listing or content – Kiosk" };

type Search = Promise<{ listing?: string; store?: string; user?: string }>;

export default async function ReportPage({ searchParams }: { searchParams: Search }) {
  const { listing, store, user } = await searchParams;
  const base = process.env.NEXT_PUBLIC_SITE_URL || process.env.AUTH_URL || "";
  const target = listing ? `${base}/listing/${listing}` : store ? `${base}/store/${store}` : user ? `${base}/seller/${user}` : "";
  const what = target ? `Link to the content: ${target}\n` : "Link to the content (listing, store, review or chat):\n";

  const general = `${what}What is wrong (scam, prohibited item, misleading, abusive, other):\n\nDetails:\n\nYour name:\nYour email/phone:`;
  const copyright = `${what}Copyright notice\n\nThe work being infringed (describe it or link to the original):\n\nI am the copyright owner / authorised to act for the owner: yes\n\nMy full name:\nPostal address:\nPhone:\nEmail:\n\nI believe in good faith that this use is not authorised by the owner or the law, and the information in this notice is accurate.\n\nSignature (type your full name):\nDate:`;
  const trademark = `${what}Trade mark / counterfeit notice\n\nTrade mark (word or logo) and NZ registration number if registered:\n\nWhy this listing, store name or logo infringes it (for example counterfeit item, copied logo, suggests a false connection):\n\nI am the owner of the trade mark / authorised to act for the owner: yes\n\nFull name and organisation:\nPostal address:\nPhone:\nEmail:\n\nThe information in this notice is accurate.\nSignature (type your full name):\nDate:`;
  const harmful = `Complaint under the Harmful Digital Communications Act 2015\n\n${what}Copy or describe the specific content:\n\nWhy it is unlawful or breaches one or more communication principles, and how it harms you:\n\nAre you happy for us to share your name and contact details with the author? (yes/no):\n\nFull name:\nAddress:\nPhone:\nEmail:\nDate:`;

  return (
    <>
      <LegalHeader
        title="Report a listing or content"
        intro={<>Help keep Kiosk safe. Tell us about scams, prohibited items, misleading listings, abusive messages or reviews, and content that copies your work or brand. Reports are confidential: we do not tell the other person who reported them, unless you agree or the law requires it.</>}
      />
      <p className="legal-warn"><strong>If someone is in danger, call 111.</strong> If you have been scammed, also contact your bank straight away and report it to the Police on 105.</p>

      <h2>1. Report a scam, prohibited item or rule break</h2>
      <p>
        <MailLink subject={`Report: ${listing ? `listing ${listing}` : "Kiosk content"}`} body={general}>Email a report</MailLink> to <L k="email" /> with a link to the listing, store, review or chat and a short explanation. Screenshots help. We review reports as quickly as possible and usually within 1 business day.
      </p>
      <p>What happens next: we may hide the content while we look into it, ask the seller or user for information, remove the content, and warn, suspend or close the account. We will let you know when we have dealt with your report.</p>

      <h2>2. Copyright: someone used my photos, text or other work</h2>
      <p>If a listing, store page, logo or business card uses your copyright work without permission, send us a notice with the details below. On receiving a valid notice we will remove or disable access to the material as soon as possible, as required for online hosts by section 92C of the Copyright Act 1994, and tell the person who posted it.</p>
      <ul>
        <li>Your full name and contact details (postal address, phone, email).</li>
        <li>The work you own and where the original is.</li>
        <li>The link to each item on Kiosk that infringes it.</li>
        <li>A statement that you own the copyright or are authorised to act for the owner, and that you believe in good faith the use is not authorised.</li>
      </ul>
      <p><MailLink subject="Copyright notice" body={copyright}>Send a copyright notice</MailLink>.</p>

      <h2>3. Trade marks, logos and counterfeits</h2>
      <p>Sellers publish their own store names, logos and business cards without prior review. If one copies your trade mark or logo, suggests a false connection with your business, or a listing sells counterfeit goods, tell us. We will review the notice, remove infringing content and may suspend repeat infringers. Include your trade mark details (and NZ registration number if registered under the Trade Marks Act 2002) and why the content infringes it.</p>
      <p><MailLink subject="Trade mark / counterfeit notice" body={trademark}>Send a trade mark notice</MailLink>.</p>

      <h2>4. Harmful digital communications</h2>
      <p>If a message, review or other content on Kiosk harms you (for example it is threatening, harassing, intimidating, discloses sensitive personal facts or is grossly offensive), you can complain to us under the Harmful Digital Communications Act 2015. We will follow the process in sections 23 to 25 of that Act:</p>
      <ol>
        <li>Within 48 hours of receiving your complaint, we send a copy to the author (without your name or contact details unless you agree) and tell them they can reply with a counter-notice within 48 hours.</li>
        <li>If the author agrees, or does not reply within 48 hours, we remove the content. If we cannot reach the author, we remove it within 48 hours of your complaint.</li>
        <li>If the author sends a counter-notice refusing removal, we tell you, and the content may stay up unless it breaks our rules. You can then contact <a href="https://netsafe.org.nz" target="_blank" rel="noopener noreferrer">Netsafe</a> (0508 638 723) or apply to the District Court.</li>
      </ol>
      <p><MailLink subject="Harmful Digital Communications Act complaint" body={harmful}>Send a harmful content complaint</MailLink>. Please include: your name and contact details, the specific content, why it is unlawful or breaches a communication principle, and whether we can share your details with the author.</p>

      <h2>5. Privacy complaints</h2>
      <p>If content on Kiosk shows your personal information or photos without consent, report it as above or contact our Privacy Officer (<L k="privacyOfficer" />) at <L k="email" />.</p>

      <h2>6. If your content was removed</h2>
      <p>You will be told why. If you think we made a mistake, reply to our email or use <Link href="/contact">Contact &amp; disputes</Link>. For copyright notices you can send a counter-notice explaining why you have the right to use the work.</p>

      <h2>7. Product recalls and unsafe goods</h2>
      <p>If you see a listing for a recalled or unsafe product, report it. You can also tell <a href="https://www.productsafety.govt.nz" target="_blank" rel="noopener noreferrer">Product Safety (MBIE)</a> or the <a href="https://comcom.govt.nz" target="_blank" rel="noopener noreferrer">Commerce Commission</a>.</p>

      <p className="muted">Please only send genuine reports. Knowingly false reports or notices are a breach of our terms and may be unlawful.</p>

      <Related links={[{ href: "/guidelines", label: "Community guidelines" }, { href: "/prohibited-items", label: "Prohibited items" }, { href: "/safety", label: "Safety tips" }]} />
    </>
  );
}
