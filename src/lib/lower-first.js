/* Puts a label into the middle of a sentence: “Eye sharp” becomes “eye sharp”. Names keep their capital letter: ISO 400, AF-C, f/2, Kana. */

const NAMES = /^(Ella|Kana|Tibu)\b/;
export const lowerFirst = t => (/^[A-Z][a-z]/.test(t) && !NAMES.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
