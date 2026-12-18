import { describe, expect, it } from 'vitest';
import { roleFor } from './roles.ts';

const env = { ADMIN_EMAILS: 'kari@gmail.com, Ola@Example.no', APPROVER_EMAILS: 'td@stovnerfrisbee.no' };

describe('roleFor', () => {
	it('godkjennere og redaktører', () => {
		expect(roleFor('TD@stovnerfrisbee.no', env)).toBe('approver');
		expect(roleFor('ola@example.no', env)).toBe('editor');
	});
	it('andre slipper ikke inn', () => {
		expect(roleFor('fremmed@gmail.com', env)).toBeNull();
		expect(roleFor(undefined, env)).toBeNull();
		expect(roleFor('a@b.no', {})).toBeNull();
	});
});
