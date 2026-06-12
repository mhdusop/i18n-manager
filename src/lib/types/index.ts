export type Language = 'id' | 'en';

export type TranslationValue = string;

export interface TranslationEntry {
	key: string;
	namespace: string;
	values: Record<Language, TranslationValue>;
	status: 'complete' | 'missing' | 'partial';
}

export interface Namespace {
	id: string;
	label: string;
	keys: TranslationEntry[];
}

export interface TranslationStore {
	namespaces: Namespace[];
	languages: Language[];
	stats: TranslationStats;
}

export interface TranslationStats {
	totalKeys: number;
	missingKeys: number;
	completeKeys: number;
	coverage: Record<Language, number>;
}

export type ViewMode = 'dashboard' | 'editor' | 'missing';

export type ChangeType = 'added' | 'modified' | 'deleted';

export interface ChangeEntry {
	key: string;
	type: ChangeType;
	before: Record<Language, string>;
	after: Record<Language, string>;
}

export interface ImportedData {
	id: Record<string, unknown>;
	en: Record<string, unknown>;
}
