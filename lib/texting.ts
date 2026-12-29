/*
 * The words about text messages: the box on the request forms (components/forms/LeadForm.tsx), the privacy policy and
 * the terms (lib/data/legal.ts). Carriers read all three before they let the business send texts, and compare them, so
 * they are kept together here and are not editable in Sanity.
 *
 * One box covers replies and updates only. Offers by text would need a second box of their own.
 */

/** The name on the texts. Written out here, not read from Site settings, so it always matches the registration. */
export const TEXTING_NAME = "Water Damage Pro";

/**
 * What the visitor agrees to by ticking the box. A lead that says yes carries these exact words to TTR OS.
 * Kept as short as carriers allow: people fill this form on a phone, with water on the floor. That numbers are never
 * shared is said in the privacy policy, one tap away.
 */
export const TEXTING_CONSENT =
  `By checking this box, I agree to receive text messages about my request, visits and estimates from ${TEXTING_NAME}. ` +
  "Consent is not a condition of any purchase. Message frequency varies. Message and data rates may apply. Reply STOP to cancel or HELP for help.";

export const TEXTING_PRIVACY =
  `If you give us your mobile number and agree to receive texts, ${TEXTING_NAME} will only text you the messages you agreed to, such as replies to your request, visit times and estimates. ` +
  "Message frequency varies. Message and data rates may apply. Reply STOP at any time to stop texts, or HELP for help. " +
  "We never sell or share your mobile number or your text message consent with third parties or affiliates for marketing or promotional purposes.";

export const textingTerms = (phone: string) =>
  `When you opt in, ${TEXTING_NAME} may text you about your request, visits and estimates. ` +
  "Message frequency varies. Message and data rates may apply. Reply STOP to cancel at any time; you will get one text confirming it. " +
  `Reply HELP for help, or call ${phone}. ` +
  "Consent to texts is not a condition of any purchase. Carriers are not liable for delayed or undelivered messages. See our [Privacy Policy](/privacy/).";
