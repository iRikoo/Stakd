import { redirect } from '@sveltejs/kit';
import { describe, expect, it } from 'vitest';
import { ValidationError } from '#lib/server/data/index.ts';
import {
	actionError,
	isEnhanced,
	scopedError,
	optionalProjectId,
	requireUserId,
	stageFrom,
	str
} from './forms.ts';

function form(entries: Record<string, string>) {
	const f = new FormData();
	for (const [k, v] of Object.entries(entries)) f.set(k, v);
	return f;
}

describe('str', () => {
	it('returns the string or empty', () => {
		expect(str(form({ a: 'x' }), 'a')).toBe('x');
		expect(str(form({}), 'a')).toBe('');
	});
	it('ignores files', () => {
		const f = new FormData();
		f.set('a', new File(['x'], 'x.txt'));
		expect(str(f, 'a')).toBe('');
	});
});

describe('optionalProjectId', () => {
	it('maps empty, inbox and missing to null', () => {
		expect(optionalProjectId(form({ projectId: '' }))).toBeNull();
		expect(optionalProjectId(form({ projectId: 'inbox' }))).toBeNull();
		expect(optionalProjectId(form({}))).toBeNull();
	});
	it('passes ids through and honours the name', () => {
		expect(optionalProjectId(form({ projectId: 'abc' }))).toBe('abc');
		expect(optionalProjectId(form({ p: 'z' }), 'p')).toBe('z');
	});
});

describe('stageFrom', () => {
	it('accepts a stage', () => {
		expect(stageFrom(form({ stage: 'building' }))).toBe('building');
	});
	it('throws ValidationError on stage for a bad or missing value', () => {
		for (const f of [form({ stage: 'nope' }), form({})]) {
			try {
				stageFrom(f);
				expect.unreachable();
			} catch (e) {
				expect(e).toBeInstanceOf(ValidationError);
				expect((e as ValidationError).field).toBe('stage');
			}
		}
	});
});

describe('actionError', () => {
	it('turns a ValidationError into a 400 failure', () => {
		const r = actionError(new ValidationError('title', 'Title is required.'));
		expect(r.status).toBe(400);
		expect(r.data).toEqual({ field: 'title', message: 'Title is required.' });
	});
	it('rethrows anything else', () => {
		const boom = new Error('boom');
		expect(() => actionError(boom)).toThrow(boom);
	});
	it('rethrows a redirect', () => {
		let r: unknown;
		try {
			redirect(303, '/');
		} catch (e) {
			r = e;
		}
		expect(() => actionError(r)).toThrow();
	});
});

describe('requireUserId', () => {
	it('returns the id', () => {
		expect(requireUserId({ user: { id: 'u1' } } as App.Locals)).toBe('u1');
	});
	it('throws 401 without a user', () => {
		try {
			requireUserId({} as App.Locals);
			expect.unreachable();
		} catch (e) {
			expect((e as { status: number }).status).toBe(401);
		}
	});
});

describe('isEnhanced', () => {
	it('detects the enhance header', () => {
		const h = { 'x-sveltekit-action': 'true' };
		expect(isEnhanced(new Request('http://x.test', { method: 'POST', headers: h }))).toBe(true);
		expect(isEnhanced(new Request('http://x.test', { method: 'POST' }))).toBe(false);
	});
});

describe('scopedError', () => {
	it('adds the action name', () => {
		const r = scopedError(new ValidationError('title', 'No.'), 'create');
		expect(r.status).toBe(400);
		expect(r.data).toEqual({ action: 'create', field: 'title', message: 'No.' });
	});
});
