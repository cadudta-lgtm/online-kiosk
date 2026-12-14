import type { Metadata } from "next";
import Link from "next/link";
import { LegalHeader, Related } from "@/components/Legal";

export const metadata: Metadata = { title: "Prohibited & restricted items – Kiosk" };

export default function ProhibitedPage() {
  return (
    <>
      <LegalHeader
        title="Prohibited & restricted items"
        intro={<>Some things cannot be listed on Kiosk at all, and some can only be listed by people who hold the right licence. This list is based on New Zealand law and on keeping the community safe. If you are not sure, don&rsquo;t list it, or ask us first.</>}
      />
      <p className="legal-warn">Listing a prohibited item can lead to the listing being removed, your account being suspended or closed, and, where there may be a crime, a report to the Police or another authority.</p>

      <h2>Prohibited: never allowed</h2>
      <ul>
        <li><strong>Stolen goods</strong>, or anything you do not have the right to sell.</li>
        <li><strong>Firearms, parts, magazines and ammunition</strong> (Arms Act 1983 and Arms (Prohibited Firearms, Magazines, and Parts) Amendment Act 2019), including airsoft and imitation firearms that could be mistaken for real ones. Also explosives and pyrotechnics, and <strong>fireworks</strong> (Hazardous Substances and New Organisms Act 1996).</li>
        <li><strong>Prohibited weapons</strong>: knuckle-dusters, flick/butterfly knives, swordsticks, stun guns, pepper spray, tasers and similar (Summary Offences Act 1981, Customs Import Prohibition orders).</li>
        <li><strong>Illegal drugs</strong> and drug-use utensils, psychoactive substances (Misuse of Drugs Act 1975, Psychoactive Substances Act 2013), and items promoting their use.</li>
        <li><strong>Prescription medicines, restricted or pharmacy-only medicines</strong>, and unapproved therapeutic products or anything making health claims that are not lawful (Medicines Act 1981).</li>
        <li><strong>Tobacco, vapes, e-liquids, heated tobacco and other notifiable products</strong> (Smokefree Environments and Regulated Products Act 1990). Online display and advertising of these products is not permitted.</li>
        <li><strong>Alcohol</strong>, including homebrew, unless sold by a licensee with an off-licence that allows remote sales (Sale and Supply of Alcohol Act 2012). Private sales are not allowed.</li>
        <li><strong>Counterfeit, replica or &ldquo;inspired&rdquo; branded goods</strong>, pirated or copied software, films, music, games, keys or accounts (Trade Marks Act 2002, Copyright Act 1994).</li>
        <li><strong>Objectionable material</strong> or anything sexual involving minors, and adult/sexual content or services of any kind (Films, Videos, and Publications Classification Act 1993, Prostitution Reform Act 2003).</li>
        <li><strong>People, body parts, bodily fluids and organs</strong>.</li>
        <li><strong>Personal information</strong>: databases, contact lists, login details, identity documents and anything that helps identity theft.</li>
        <li><strong>Official documents and uniforms</strong>: passports, driver licences, number plates not attached to a vehicle, Police or emergency service uniforms and badges, fake documents and certificates.</li>
        <li><strong>Recalled or banned products</strong>: anything under a product recall (check <a href="https://www.productsafety.govt.nz/recalls" target="_blank" rel="noopener noreferrer">productsafety.govt.nz/recalls</a>) or that breaches a product safety standard or unsafe goods notice (Fair Trading Act 1986), for example banned small high-powered magnets, non-compliant cots, baby walkers or children&rsquo;s nightwear.</li>
        <li><strong>Endangered species and protected wildlife</strong>, including ivory, rhino horn, turtle shell and products from CITES-listed species (Trade in Endangered Species Act 1989, Wildlife Act 1953), and protected native birds, feathers and eggs.</li>
        <li><strong>Pest plants and animals</strong> and unwanted organisms (Biosecurity Act 1993, National Pest Plant Accord).</li>
        <li><strong>Financial products and schemes</strong>: shares, crypto investments, loans, pyramid or multi-level schemes, gambling and lotteries, and &ldquo;get rich quick&rdquo; offers.</li>
        <li><strong>Hate and violent extremist material</strong>, including items glorifying terrorism or promoting hatred.</li>
        <li><strong>Hacking and surveillance tools</strong> designed for unlawful access, signal jammers and devices that break radio rules (Radiocommunications Act 1989).</li>
        <li><strong>Services that are illegal</strong> or that need a licence the seller does not hold.</li>
        <li>Listings that are not a real item or service, such as adverts for other websites, chain letters, &ldquo;wanted to buy&rdquo; scams, or links asking people to pay off Kiosk before chatting.</li>
      </ul>

      <h2>Restricted: allowed only with conditions</h2>
      <table>
        <thead><tr><th>Item</th><th>Conditions</th></tr></thead>
        <tbody>
          <tr><td>Knives, bows, crossbows, slingshots, air guns that do not need a firearms licence</td><td>Sell only to people 18+. Arrange in-person handover and check the buyer&rsquo;s photo ID. Must be lawful to own.</td></tr>
          <tr><td>Motor vehicles</td><td>Must be legally yours (no money owing: check a PPSR search), with true odometer reading. Plate number required. Motor vehicle traders must be registered (Motor Vehicle Sales Act 2003), show their registration number and display a Consumer Information Notice (Consumer Information Standards (Used Motor Vehicles) Regulations 2008). Private sellers: no more than 6 vehicles in 12 months.</td></tr>
          <tr><td>Animals and pets</td><td>Must meet the Animal Welfare Act 1999 and codes of welfare. No pest species, no animals under minimum weaning age, puppies and kittens must be at least 8 weeks. Dogs must be microchipped and registered as required by law.</td></tr>
          <tr><td>Plants, seeds and bulbs</td><td>No pest plants. Must meet Biosecurity Act rules.</td></tr>
          <tr><td>Food and homemade food</td><td>Must follow the Food Act 2014 (registration where required), be correctly labelled, and be safe. No raw milk unless by a registered supplier selling directly to consumers.</td></tr>
          <tr><td>Cosmetics and supplements</td><td>Unopened, in date, with no therapeutic claims. Supplements must follow the Dietary Supplements Regulations 1985.</td></tr>
          <tr><td>Hazardous substances (gas bottles, chemicals, batteries, fuel)</td><td>Must be in original, labelled containers, legally stored and transported. No shipping of dangerous goods by post.</td></tr>
          <tr><td>Tickets to events</td><td>Seller must actually hold the ticket and follow the event&rsquo;s resale conditions. Tickets to declared major events cannot be resold above the original price (Major Events Management Act 2007).</td></tr>
          <tr><td>Children&rsquo;s products (cots, car seats, toys)</td><td>Must meet the mandatory safety standards. Car seats must meet an approved standard and have no crash history.</td></tr>
          <tr><td>Second-hand electrical goods</td><td>Must be electrically safe (Electricity (Safety) Regulations 2010).</td></tr>
          <tr><td>Professional and trade services (electrical, plumbing, gas, building, legal, health, immigration advice, real estate)</td><td>Only by people holding the licence or registration required by law. State your licence number in the listing.</td></tr>
          <tr><td>Rentals and flatmates</td><td>Must follow the Residential Tenancies Act 1986 and Human Rights Act 1993 (no discrimination). The listing must state the rent, and you must not invite offers above it (rental bidding). No letting fees.</td></tr>
          <tr><td>Jobs</td><td>Must be lawful, pay at least the minimum wage and follow employment and Human Rights Act rules. No fees to apply.</td></tr>
        </tbody>
      </table>

      <h2>Before you list: quick checklist</h2>
      <ul>
        <li>Is it mine, and legal to sell in New Zealand?</li>
        <li>Has it been recalled? Check <a href="https://www.productsafety.govt.nz/recalls" target="_blank" rel="noopener noreferrer">productsafety.govt.nz/recalls</a>.</li>
        <li>Is it age-restricted? Then I will check ID at handover.</li>
        <li>Is it a branded item? I can show it is genuine.</li>
      </ul>
      <p>This list is not complete. Kiosk may remove any listing that we reasonably believe is unsafe, illegal or harmful. To report a listing, use the <Link href="/report">report page</Link>.</p>

      <Related links={[{ href: "/guidelines", label: "Community guidelines" }, { href: "/report", label: "Report a listing" }, { href: "/terms", label: "Terms of use" }]} />
    </>
  );
}
