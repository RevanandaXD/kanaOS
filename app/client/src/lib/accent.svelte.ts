import { browser } from '$app/env';

export type AccentColor = 'cyan' | 'lavender' | 'emerald' | 'amber' | 'rose' | 'blue';

export type AccentOption = {
	id: AccentColor;
	label: string;
	swatch: string;
};

export const accentOptions: AccentOption[] = [
	{ id: 'cyan', label: 'Cyan', swatch: '#38bdf8' },
	{ id: 'lavender', label: 'Lavender', swatch: '#c4b5fd' },
	{ id: 'emerald', label: 'Emerald', swatch: '#34d399' },
	{ id: 'amber', label: 'Amber', swatch: '#fbbf24' },
	{ id: 'rose', label: 'Rose', swatch: '#fb7185' },
	{ id: 'blue', label: 'Blue', swatch: '#60a5fa' }
];

const STORAGE_KEY = 'kanaos-accent';
const DEFAULT_ACCENT: AccentColor = 'cyan';

function isAccent(value: string | null): value is AccentColor {
	return accentOptions.some((option) => option.id === value);
}

function applyAccent(accent: AccentColor) {
	if (!browser) return;
	document.documentElement.dataset.accent = accent;
}

function loadAccent(): AccentColor {
	if (!browser) return DEFAULT_ACCENT;
	const saved = localStorage.getItem(STORAGE_KEY);
	return isAccent(saved) ? saved : DEFAULT_ACCENT;
}

class AccentStore {
	current = $state<AccentColor>(DEFAULT_ACCENT);

	constructor() {
		if (browser) {
			this.current = loadAccent();
			applyAccent(this.current);
		}
	}

	setAccent(accent: AccentColor) {
		this.current = accent;
		if (browser) {
			localStorage.setItem(STORAGE_KEY, accent);
			applyAccent(accent);
		}
	}
}

export const accentStore = new AccentStore();
