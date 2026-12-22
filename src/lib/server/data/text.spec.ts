import { expect, it } from 'vitest';
import { compareText, fold } from './text.ts';

it('ignores case and accents when comparing', () => {
	expect(fold('CAFÉ')).toBe(fold('cafe'));
	expect(fold('Idea')).not.toBe(fold('Ideas'));
});

it('sorts A to Z whatever the case', () => {
	expect(['banana', 'Cherry', 'Élan', 'apple', 'fig'].sort(compareText)).toEqual([
		'apple',
		'banana',
		'Cherry',
		'Élan',
		'fig'
	]);
});

it('keeps words apart when only their vowel signs differ', () => {
	expect(fold('की')).not.toBe(fold('का'));
	expect(fold('กิน')).not.toBe(fold('กัน'));
});

it('matches letters that are usually typed without their stroke or ligature', () => {
	expect(fold('Smørrebrød Łódź Đà Straße Æon Œuvre')).toBe(
		'smorrebrod lodz da strasse aeon oeuvre'
	);
});
