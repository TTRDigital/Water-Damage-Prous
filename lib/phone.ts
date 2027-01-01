/**
 * Phone numbers as people type, paste or autofill them. Ten digits are enough: an extension, a slash or a word such as
 * "cell" must not turn someone away.
 */

/** Takes out what copying from an address book adds and nobody can see, and makes special spaces and dashes plain ones. */
export const cleanPhone = (v: string) =>
  v.replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "").replace(/[\u00a0\u2000-\u200a\u202f]/g, " ").replace(/[\u2010-\u2015\u2212]/g, "-").trim();

/** "571-555-0123 ext. 12" without its end, so that the extension's digits don't count as part of the number. */
const withoutExtension = (v: string) => v.replace(/[\s,;(]*(?:extension|ext|x|#)[\s.:#]*\d{1,6}\D*$/i, "");

export const hasAreaCode = (v: string) => withoutExtension(v).replace(/\D/g, "").length >= 10;
