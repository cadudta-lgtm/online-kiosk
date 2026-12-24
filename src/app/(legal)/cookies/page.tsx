import type { Metadata } from "next";
import Link from "next/link";
import { LegalHeader, Related } from "@/components/Legal";

export const metadata: Metadata = { title: "Cookie policy – Kiosk" };

export default function CookiesPage() {
  return (
    <>
      <LegalHeader
        title="Cookie policy"
        intro={<>Cookies are small files a website saves in your browser. Kiosk uses only a few cookies that the site needs to work. We do <strong>not</strong> use advertising, tracking or social-media cookies.</>}
      />

      <h2>Cookies we use</h2>
      <table>
        <thead><tr><th>Cookie</th><th>What it does</th><th>How long</th></tr></thead>
        <tbody>
          <tr><td><code>authjs.session-token</code> (or <code>__Secure-authjs.session-token</code>)</td><td>Keeps you logged in.</td><td>Up to 30 days, or until you log out</td></tr>
          <tr><td><code>authjs.csrf-token</code></td><td>Protects login and forms against cross-site attacks.</td><td>Until you close the browser</td></tr>
          <tr><td><code>authjs.callback-url</code></td><td>Remembers which page to return you to after login.</td><td>Until you close the browser</td></tr>
          <tr><td><code>kiosk_lang</code></td><td>Remembers the language you chose for the site.</td><td>1 year</td></tr>
          <tr><td><code>kiosk_ref</code></td><td>Remembers the invitation link you followed, so the person who invited you gets credit when you join.</td><td>30 days</td></tr>
        </tbody>
      </table>
      <p>All of these are &ldquo;strictly necessary&rdquo; or first-party functional cookies. They are not shared with advertisers.</p>

      <h2>Other technical data</h2>
      <p>We count page views, searches and shares to see how Kiosk is used. This does not use cookies and is not linked to your account; see the <Link href="/privacy">Privacy policy</Link>. Our hosting provider (Vercel) keeps standard server logs, such as IP address, browser type and pages requested, to run and protect the site. Logging in uses Google, which may set its own cookies on Google&rsquo;s pages under <a href="https://policies.google.com/technologies/cookies" target="_blank" rel="noopener noreferrer">Google&rsquo;s cookie policy</a>.</p>

      <h2>Your choices</h2>
      <p>You can block or delete cookies in your browser settings. If you block the cookies above, you will not be able to log in, chat or sell on Kiosk, but you can still browse listings.</p>

      <h2>Changes</h2>
      <p>If we ever add analytics or advertising cookies, we will update this page first and, where required, ask for your consent.</p>
      <p>New Zealand does not have a separate cookie law; cookies that identify you are covered by the Privacy Act 2020 and our <Link href="/privacy">Privacy policy</Link>.</p>

      <Related links={[{ href: "/privacy", label: "Privacy policy" }, { href: "/terms", label: "Terms of use" }]} />
    </>
  );
}
