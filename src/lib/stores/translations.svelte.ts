import type { Language, Namespace, TranslationStats, ViewMode } from '$lib/types';
import type { ChangeEntry } from '$lib/types';
import { buildNamespaces, computeStats, flattenJson, unflattenJson } from '$lib/utils';

const LANGUAGES: Language[] = ['id', 'en'];

const SAMPLE_DATA = {
	id: {
		common: {
			button: { save: 'Simpan', cancel: 'Batal', delete: 'Hapus', edit: 'Ubah', add: 'Tambah' },
			label: { name: 'Nama', date: 'Tanggal', status: 'Status', action: 'Aksi' },
			status: { active: 'Aktif', inactive: 'Tidak Aktif', pending: 'Menunggu' },
			error: { required: 'Wajib diisi', notFound: 'Data tidak ditemukan' }
		},
		payroll: {
			slip: { title: 'Slip Gaji', period: 'Periode', net: 'Gaji Bersih' },
			thr: { title: 'THR', amount: 'Jumlah THR' },
			deduction: { bpjs: 'Potongan BPJS', tax: 'Potongan Pajak' }
		},
		people: {
			employee: { title: 'Karyawan', add: 'Tambah Karyawan', detail: 'Detail Karyawan' },
			department: { title: 'Departemen' },
			attendance: { title: 'Absensi', checkin: 'Check In', checkout: 'Check Out' }
		},
		material: {
			inventory: { title: 'Inventori', stock: 'Stok', unit: 'Satuan' },
			purchase: { title: 'Purchase Order', po: 'PO Number' }
		},
		clinic: {
			patient: { title: 'Pasien', record: 'Rekam Medis' },
			medicine: { title: 'Obat', stock: 'Stok Obat' }
		},
		administration: {
			audit: { title: 'Audit Trail', log: 'Log Sistem' },
			settings: { title: 'Pengaturan Sistem' }
		}
	},
	en: {
		common: {
			button: { save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', add: 'Add' },
			label: { name: 'Name', date: 'Date', status: 'Status', action: 'Action' },
			status: { active: 'Active', inactive: 'Inactive' },
			error: { required: 'Required' }
		},
		payroll: {
			slip: { title: 'Payroll Slip', period: 'Period' },
			thr: { title: 'THR' },
			deduction: { bpjs: 'BPJS Deduction' }
		},
		people: {
			employee: { title: 'Employee', add: 'Add Employee' },
			department: {},
			attendance: { title: 'Attendance', checkin: 'Check In' }
		},
		material: {
			inventory: { title: 'Inventory', stock: 'Stock' },
			purchase: { title: 'Purchase Order' }
		},
		clinic: {
			patient: { title: 'Patient' },
			medicine: {}
		},
		administration: {
			audit: { title: 'Audit Trail' },
			settings: {}
		}
	}
};

function createTranslationsStore() {
	let namespaces = $state<Namespace[]>([]);
	let stats = $state<TranslationStats>({
		totalKeys: 0,
		missingKeys: 0,
		completeKeys: 0,
		coverage: { id: 0, en: 0 }
	});
	let selectedView = $state<ViewMode>('dashboard');
	let selectedNamespace = $state<string | null>(null);
	let expandedKey = $state<string | null>(null);
	let searchQuery = $state('');
	let filterStatus = $state<'all' | 'missing' | 'complete'>('all');
	let isLoaded = $state(false);
	let projectName = $state<string | null>(null);
	let projectPath = $state<string | null>(null);
	// snapshot of values at last load/save — used to compute diff
	let originalFlat = $state<Record<string, Record<Language, string>>>({});

	function load(idJson: Record<string, unknown>, enJson: Record<string, unknown>) {
		const idFlat = flattenJson(idJson);
		const enFlat = flattenJson(enJson);
		namespaces = buildNamespaces(idFlat, enFlat);
		stats = computeStats(namespaces, LANGUAGES);
		isLoaded = true;
		if (namespaces.length > 0) selectedNamespace = namespaces[0].id;
		// snapshot original state
		const allKeys = new Set([...Object.keys(idFlat), ...Object.keys(enFlat)]);
		originalFlat = Object.fromEntries(
			[...allKeys].map((k) => [k, { id: idFlat[k] ?? '', en: enFlat[k] ?? '' }])
		);
	}

	function loadSample() {
		load(SAMPLE_DATA.id as Record<string, unknown>, SAMPLE_DATA.en as Record<string, unknown>);
	}

	function updateValue(key: string, lang: Language, value: string) {
		for (const ns of namespaces) {
			const entry = ns.keys.find((k) => k.key === key);
			if (entry) {
				entry.values[lang] = value;
				const idVal = entry.values.id;
				const enVal = entry.values.en;
				entry.status = idVal && enVal ? 'complete' : !idVal && !enVal ? 'missing' : 'partial';
				break;
			}
		}
		stats = computeStats(namespaces, LANGUAGES);
	}

	function deleteKey(key: string) {
		for (const ns of namespaces) {
			const idx = ns.keys.findIndex((k) => k.key === key);
			if (idx !== -1) {
				ns.keys.splice(idx, 1);
				break;
			}
		}
		stats = computeStats(namespaces, LANGUAGES);
	}

	function addKey(namespace: string, key: string) {
		const ns = namespaces.find((n) => n.id === namespace);
		if (!ns) return;
		const fullKey = `${namespace}.${key}`;
		if (ns.keys.find((k) => k.key === fullKey)) return;
		ns.keys.push({
			key: fullKey,
			namespace,
			values: { id: '', en: '' },
			status: 'missing'
		});
		stats = computeStats(namespaces, LANGUAGES);
	}

	function exportJson(lang: Language): string {
		const flat: Record<string, string> = {};
		for (const ns of namespaces) {
			for (const entry of ns.keys) {
				if (entry.values[lang]) flat[entry.key] = entry.values[lang];
			}
		}
		return JSON.stringify(flat, null, 2);
	}

	async function loadFromServer(): Promise<{ ok: boolean; error?: string }> {
		try {
			const res = await fetch('/api/files');
			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				return { ok: false, error: body.message ?? `HTTP ${res.status}` };
			}
			const data = await res.json();
			load(data.id, data.en);
			projectName = data.projectName ?? null;
			projectPath = data.projectPath ?? null;
			// persist to localStorage so refresh doesn't lose data
			try {
				localStorage.setItem('i18n_data', JSON.stringify({ id: data.id, en: data.en, projectName: data.projectName, projectPath: data.projectPath }));
			} catch { /* quota exceeded — ignore */ }
			return { ok: true };
		} catch (e) {
			return { ok: false, error: String(e) };
		}
	}

	function loadFromLocalStorage(): boolean {
		try {
			const raw = localStorage.getItem('i18n_data');
			if (!raw) return false;
			const { id, en, projectName: pn, projectPath: pp } = JSON.parse(raw);
			load(id, en);
			projectName = pn ?? null;
			projectPath = pp ?? null;
			return true;
		} catch {
			return false;
		}
	}

	async function saveToServer(): Promise<{ ok: boolean; error?: string }> {
		const buildNested = (lang: Language) => {
			const flat: Record<string, string> = {};
			for (const ns of namespaces) {
				for (const entry of ns.keys) {
					if (entry.values[lang]) flat[entry.key] = entry.values[lang];
				}
			}
			return unflattenJson(flat);
		};

		try {
			const res = await fetch('/api/files', {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id: buildNested('id'), en: buildNested('en') })
			});
			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				return { ok: false, error: body.message ?? `HTTP ${res.status}` };
			}
			// reset snapshot so changes list clears
			const newFlat: Record<string, Record<Language, string>> = {};
			for (const ns of namespaces) {
				for (const entry of ns.keys) {
					newFlat[entry.key] = { id: entry.values.id, en: entry.values.en };
				}
			}
			originalFlat = newFlat;
			// update localStorage cache
			try {
				const idNested = buildNested('id');
				const enNested = buildNested('en');
				localStorage.setItem('i18n_data', JSON.stringify({ id: idNested, en: enNested, projectName, projectPath }));
			} catch { /* ignore */ }
			return { ok: true };
		} catch (e) {
			return { ok: false, error: String(e) };
		}
	}

	const changes = $derived.by((): import('$lib/types').ChangeEntry[] => {
		const result: import('$lib/types').ChangeEntry[] = [];
		const currentFlat: Record<string, Record<Language, string>> = {};

		for (const ns of namespaces) {
			for (const entry of ns.keys) {
				currentFlat[entry.key] = { id: entry.values.id, en: entry.values.en };
			}
		}

		// modified or added
		for (const [key, current] of Object.entries(currentFlat)) {
			const orig = originalFlat[key];
			if (!orig) {
				result.push({ key, type: 'added', before: { id: '', en: '' }, after: current });
			} else if (orig.id !== current.id || orig.en !== current.en) {
				result.push({ key, type: 'modified', before: orig, after: current });
			}
		}

		// deleted
		for (const key of Object.keys(originalFlat)) {
			if (!currentFlat[key]) {
				result.push({ key, type: 'deleted', before: originalFlat[key], after: { id: '', en: '' } });
			}
		}

		return result.sort((a, b) => a.key.localeCompare(b.key));
	});

	const filteredKeys = $derived.by(() => {
		const ns = namespaces.find((n) => n.id === selectedNamespace);
		if (!ns) return [];
		return ns.keys.filter((k) => {
			const matchesSearch =
				!searchQuery ||
				k.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
				Object.values(k.values).some((v) => v.toLowerCase().includes(searchQuery.toLowerCase()));
			const matchesFilter =
				filterStatus === 'all' ||
				(filterStatus === 'missing' && k.status !== 'complete') ||
				(filterStatus === 'complete' && k.status === 'complete');
			return matchesSearch && matchesFilter;
		});
	});

	const missingKeys = $derived(
		namespaces.flatMap((ns) => ns.keys.filter((k) => k.status !== 'complete'))
	);

	return {
		get namespaces() { return namespaces; },
		get stats() { return stats; },
		get selectedView() { return selectedView; },
		set selectedView(v) { selectedView = v; },
		get selectedNamespace() { return selectedNamespace; },
		set selectedNamespace(v) { selectedNamespace = v; },
		get expandedKey() { return expandedKey; },
		set expandedKey(v) { expandedKey = v; },
		get searchQuery() { return searchQuery; },
		set searchQuery(v) { searchQuery = v; },
		get filterStatus() { return filterStatus; },
		set filterStatus(v) { filterStatus = v; },
		get isLoaded() { return isLoaded; },
		get filteredKeys() { return filteredKeys; },
		get missingKeys() { return missingKeys; },
		get changes() { return changes; },
		get projectName() { return projectName; },
		get projectPath() { return projectPath; },
		load,
		loadSample,
		updateValue,
		deleteKey,
		addKey,
		exportJson,
		loadFromServer,
		loadFromLocalStorage,
		saveToServer
	};
}

export const translations = createTranslationsStore();
