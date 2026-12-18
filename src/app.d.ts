import type { Role } from '$lib/content/workflow';

declare global {
	namespace App {
		interface Locals {
			admin: { email: string; name: string; role: Role } | null;
		}
	}
}

export {};
