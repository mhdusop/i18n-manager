import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Language, Namespace, TranslationEntry, TranslationStats } from '$lib/types';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function flattenJson(
	obj: Record<string, unknown>,
	prefix = ''
): Record<string, string> {
	return Object.entries(obj).reduce(
		(acc, [key, value]) => {
			const fullKey = prefix ? `${prefix}.${key}` : key;
			if (typeof value === 'object' && value !== null) {
				Object.assign(acc, flattenJson(value as Record<string, unknown>, fullKey));
			} else {
				acc[fullKey] = String(value);
			}
			return acc;
		},
		{} as Record<string, string>
	);
}

export function unflattenJson(flat: Record<string, string>): Record<string, unknown> {
	const result: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(flat)) {
		const parts = key.split('.');
		let current = result;
		for (let i = 0; i < parts.length - 1; i++) {
			if (!current[parts[i]] || typeof current[parts[i]] !== 'object') {
				current[parts[i]] = {};
			}
			current = current[parts[i]] as Record<string, unknown>;
		}
		current[parts[parts.length - 1]] = value;
	}
	return result;
}

export function buildNamespaces(
	idFlat: Record<string, string>,
	enFlat: Record<string, string>
): Namespace[] {
	const allKeys = new Set([...Object.keys(idFlat), ...Object.keys(enFlat)]);
	const namespaceMap = new Map<string, TranslationEntry[]>();

	for (const key of allKeys) {
		const parts = key.split('.');
		const ns = parts[0];
		const idVal = idFlat[key] ?? '';
		const enVal = enFlat[key] ?? '';

		const status: TranslationEntry['status'] =
			idVal && enVal ? 'complete' : !idVal && !enVal ? 'missing' : 'partial';

		if (!namespaceMap.has(ns)) namespaceMap.set(ns, []);
		namespaceMap.get(ns)!.push({
			key,
			namespace: ns,
			values: { id: idVal, en: enVal },
			status
		});
	}

	return Array.from(namespaceMap.entries()).map(([id, keys]) => ({
		id,
		label: id.charAt(0).toUpperCase() + id.slice(1),
		keys: keys.sort((a, b) => a.key.localeCompare(b.key))
	}));
}

export function computeStats(
	namespaces: Namespace[],
	languages: Language[]
): TranslationStats {
	const allKeys = namespaces.flatMap((ns) => ns.keys);
	const totalKeys = allKeys.length;
	const completeKeys = allKeys.filter((k) => k.status === 'complete').length;
	const missingKeys = allKeys.filter((k) =>
		languages.some((lang) => !k.values[lang])
	).length;

	const coverage = Object.fromEntries(
		languages.map((lang) => {
			const filled = allKeys.filter((k) => k.values[lang]).length;
			return [lang, totalKeys > 0 ? Math.round((filled / totalKeys) * 100) : 0];
		})
	) as Record<Language, number>;

	return { totalKeys, missingKeys, completeKeys, coverage };
}
