/**
 * Insurance wording: the earlier words → the ones shown in their place (lib/claim-words.ts puts them in as Sanity's
 * text is read).
 *
 * The words say what we do for a customer's insurance claim: document the damage, write the estimate, answer the
 * insurer's questions about that estimate and bill the insurer. Filing the claim is the customer's part. Handling or
 * negotiating a claim for somebody, and advice on what a policy covers, belong to the insurer, the agent or a licensed
 * public adjuster, so the site doesn't offer them.
 *
 * Sanity still holds the earlier words and wins over lib/data, so they are matched exactly and swapped. An editor's new
 * wording is left alone, which also means that an earlier line shows again if somebody changes another word in it. So
 * correct the line in /cms too. Once it is corrected there, its entry here can go.
 *
 * Where the line runs, read December 27, 2026:
 * - Virginia: https://law.lis.virginia.gov/vacode/title38.2/chapter18/section38.2-1845.12/ (subsection B)
 *   https://law.lis.virginia.gov/vacode/title38.2/chapter18/section38.2-1845.1/
 *   https://law.lis.virginia.gov/vacode/title38.2/chapter21/section38.2-2131/ (the owner may have the insurer pay a contractor)
 * - Maryland: https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=gin&section=10-401&enactments=false (and 10-403)
 *   https://insurance.maryland.gov/Producer/pages/insurance-advisory-for-home-improvement-contractors-and-salesmen.aspx
 * - DC: https://code.dccouncil.gov/us/dc/council/code/sections/31-1631.02 (and 31-1631.03)
 */
type Words = readonly (readonly [old: string, now: string])[];

/** Headings, buttons and other short texts: swapped only where they are the whole text. */
export const CLAIM_LABELS: Words = [
  // Job cards, the insurance band and About
  ["✓ Insurance handled", "✓ Insurance billed"],
  ["We coordinate your insurance claim", "We bill your insurance directly"],
  ["We work directly with your insurance company.", "We bill your insurance company directly."],
  ["We file & bill", "You file, we bill"],
  ["We coordinate directly with your adjuster.", "We answer your adjuster’s questions about our estimate."],
  ["We coordinate directly with your adjuster & property manager.", "We answer your adjuster’s questions about our estimate, and keep your property manager posted."],
  ["Pay your deductible — we handle the rest.", "Pay your deductible — we do the work and bill the rest."],
  ["We handle the claim so you only pay your deductible.", "In most covered claims, you pay only your deductible."],
  ["We Handle Insurance", "We Bill Insurance"],

  ["Will you coordinate with our property manager and insurance?", "Will you coordinate with our property manager and bill our insurance?"],

  // Insurance claims page: its name (also in the menu), headings, cards and buttons
  ["Insurance Claims Assistance", "Insurance Billing & Records"],
  ["Claims Help Near You", "Insurance Billing Near You"],
  ...["Arlington", "Alexandria", "McLean", "Fairfax", "Vienna", "Tysons", "Reston", "Washington DC", "Bethesda"].map((town) => [`Insurance Claims Help in ${town}`, `Direct Insurance Billing in ${town}`] as const),
  ["Insurance Claims, *Handled For You*", "Insurance Claims, *Billed Directly*"],
  ["Start My Claim", "Get Help Now"],
  ["Adjuster Coordination", "We Meet Your Adjuster"],
  ["The Paperwork Is On Us", "Clear Records For Your Claim"],
  ["We handle the claim, so you don’t have to.", "You file. We document the damage and bill your insurer."],
  ["Everything your claim needs, done right.", "The records your claim needs, done right."],
  ["Claim Advocacy", "Full Scope, In Writing"],
  ["File the Claim", "You File the Claim"],
  ["Start Your Claim", "Get Started"],
  ["Let’s get your claim started.", "Let’s get your repair started."],
  ["Get Claim Help Now", "Get Help Now"],
  ["Get Claim Help →", "Get Help Now →"],
];

/** Sentences and parts of them: swapped wherever they stand in a text. No new words hold earlier ones. */
export const CLAIM_SENTENCES: Words = [
  // The insurance band, on nearly every page. Everything after the second dash stays ("so most homeowners…", "so most Vienna homeowners…").
  ["handle the entire claim for you — from documentation to the final invoice", "document everything for your claim — from the first photo to the final invoice"],
  ["handle the entire claim — documentation, adjuster coordination, and final invoice", "document the whole loss — photos, moisture records, and final invoice"],

  // Home, About, Commercial
  ["Not sure? Call us — we’ll help you find out fast.", "Not sure? Your insurer or agent can tell you, and our photos and moisture readings show them the damage."],
  ["We document everything, coordinate with your adjuster, and bill your insurance directly", "We document everything, answer your adjuster’s questions about our estimate, and bill your insurance directly"],
  [
    "coordinate with your property manager, tenants, and adjuster, and bill your commercial insurance directly — so you’re not stuck managing the claim.",
    "coordinate with your property manager and tenants, answer your adjuster’s questions about our estimate, and bill your commercial insurance directly.",
  ],

  // Restoration, extraction, fire, sewage
  ["we document everything for your insurance and manage the claim for you — so you can focus on your family, not the paperwork.", "we document everything for your insurance and bill it directly — so you can focus on your family, not the invoices."],
  ["and we handle your insurance claim.", "and we bill your insurance directly."],
  ["and we can work with your adjuster from day one.", "and we can answer your adjuster’s questions about our estimate from day one."],
  ["We document everything and bill your insurance directly, and can help you understand your coverage.", "We document everything and bill your insurance directly. Your insurer or agent can tell you what your policy covers."],

  // Insurance claims page
  [
    "We document the damage, file the claim, coordinate with your adjuster, and bill your insurance directly — so you deal with the water, not the paperwork.",
    "We document the damage, answer your adjuster’s questions about our estimate, and bill your insurance directly. You file the claim, backed by our records.",
  ],
  [
    "A water loss is stressful enough without fighting with your insurance company. From the first visit, we photograph and measure everything, build a detailed scope your adjuster will accept, and file it all for your claim — then we bill your carrier directly.",
    "A water loss is stressful enough without having to prove it. From the first visit, we photograph and measure everything, write a detailed scope and estimate, and give you copies to send with your claim — then we bill your carrier directly.",
  ],
  ["We speak the insurance company’s language so your claim is accurate, complete, and paid.", "We write it up the way insurers expect, so your claim has clear proof behind it."],
  ["We meet and work with your adjuster on-site so nothing gets missed.", "We meet your adjuster on-site and answer questions about our estimate."],
  ["We manage the whole claim so you’re not chasing anyone.", "One team runs the whole job, so you’re not chasing contractors."],
  ["We help you open the claim and submit the documentation.", "You open the claim with your insurer. We give you the photos, readings and estimate to send."],
  ["We meet your adjuster on-site and align on the full scope.", "We meet your adjuster on-site and answer questions about our estimate."],
  ["call us and we’ll help you find out for sure.", "your insurer or agent can tell you for sure."],
  [
    "Don’t guess — call us and we’ll review your situation and help you understand your coverage before you file.",
    "Don’t guess — ask your insurer or agent what yours covers. We’ll give you photos and moisture readings to show them.",
  ],
  [
    "We provide detailed photo, moisture, and scope documentation to justify the correct scope of work, and we can work with your adjuster or request a re-inspection to help get the claim paid correctly.",
    "You can ask your insurer to take another look. We’ll give you our photos, moisture readings and scope of work, and answer your insurer’s questions about our estimate. For help negotiating, talk to a licensed public adjuster or an attorney.",
  ],
  [
    "the stronger your claim — and we’ll walk you through filing with your insurer so nothing is missed.",
    "the stronger your claim. Then report it to your insurer right away. We’ll give you the photos, readings and estimate to send.",
  ],
  ["We’ll document the damage and walk you through your insurance claim.", "We’ll document the damage and give you the photos, readings and estimate for your claim."],

  // The insurance article, and the Alexandria page
  ["we’ll walk you through both the cleanup and the claim.", "we’ll walk you through the cleanup and the records we give you for your claim. Your insurer or agent can tell you what’s covered."],
  ["works with insurance adjusters every day across the DMV.", "answers insurance adjusters’ questions about its estimates."],
  ["Insurance coordination.", "Insurance records and billing."],
  [
    "We document the damage thoroughly and work directly with your insurance company to help your claim move forward.",
    "We document the damage thoroughly, answer your insurance company’s questions about our estimate, and bill them directly.",
  ],
];
