import { browser } from '$app/env';

const DROPDOWN_OPACITY_KEY = 'kanaos-dropdown-opacity';
const CARD_OPACITY_KEY = 'kanaos-card-opacity';
const DEFAULT_DROPDOWN_OPACITY = 90;
const DEFAULT_CARD_OPACITY = 88;

function clampOpacity(value: number, min = 20, max = 100): number {
	return Math.max(min, Math.min(max, Math.round(value)));
}

function applyVar(name: string, value: number) {
	if (!browser) return;
	document.documentElement.style.setProperty(name, String(clampOpacity(value) / 100));
}

function loadOpacity(key: string, fallback: number): number {
	if (!browser) return fallback;
	const raw = localStorage.getItem(key);
	if (raw === null) return fallback;
	const parsed = Number(raw);
	if (Number.isNaN(parsed)) return fallback;
	return clampOpacity(parsed);
}

class UiOpacityStore {
	dropdown = $state(DEFAULT_DROPDOWN_OPACITY);
	card = $state(DEFAULT_CARD_OPACITY);

	constructor() {
		if (browser) {
			this.dropdown = loadOpacity(DROPDOWN_OPACITY_KEY, DEFAULT_DROPDOWN_OPACITY);
			this.card = loadOpacity(CARD_OPACITY_KEY, DEFAULT_CARD_OPACITY);
			applyVar('--dropdown-opacity', this.dropdown);
			applyVar('--card-opacity', this.card);
		}
	}

	setDropdownOpacity(value: number) {
		const clamped = clampOpacity(value);
		this.dropdown = clamped;
		if (browser) {
			localStorage.setItem(DROPDOWN_OPACITY_KEY, String(clamped));
			applyVar('--dropdown-opacity', clamped);
		}
	}

	setCardOpacity(value: number) {
		const clamped = clampOpacity(value);
		this.card = clamped;
		if (browser) {
			localStorage.setItem(CARD_OPACITY_KEY, String(clamped));
			applyVar('--card-opacity', clamped);
		}
	}
}

export const uiOpacityStore = new UiOpacityStore();
