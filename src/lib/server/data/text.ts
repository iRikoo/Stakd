// Letters that don't split into a base letter and an accent.
const PLAIN: Record<string, string> = {
	ß: 'ss',
	æ: 'ae',
	œ: 'oe',
	ø: 'o',
	đ: 'd',
	ł: 'l',
	ς: 'σ'
};

/**
 * The text without case or accents, so "Café" and "cafe" compare as equal. Only drops
 * accents, not every combining mark: in scripts like Hindi and Thai those are vowels.
 */
export function fold(text: string): string {
	return text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.normalize('NFC')
		.toLowerCase()
		.replace(/[ßæœøđłς]/g, (letter) => PLAIN[letter]);
}

/** Sorts A to Z, ignoring case and accents. */
export const compareText = new Intl.Collator('en', { sensitivity: 'base' }).compare;
