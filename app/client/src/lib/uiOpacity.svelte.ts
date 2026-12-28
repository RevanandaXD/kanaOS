import { browser } from '$app/env';

const DROPDOWN_OPACITY_KEY = 'kanaos-dropdown-opacity';
const DEFAULT_DROPDOWN_OPACITY = 90;

function applyDropdownOpacity(value: number) {
	if (!browser) return;
	const clamped = Math.max(20, Math.min(100, Math.round(value)));
	document.documentElement.style.setProperty('--dropdown-opacity', String(clamped / 100));
}

function loadDropdownOpacity(): number {
	if (!browser) return DEFAULT_DROPDOWN_OPACITY;
	const raw = localStorage.getItem(DROPDOWN_OPACITY_KEY);
	if (raw === null) return DEFAULT_DROPDOWN_OPACITY;
	const parsed = Number(raw);
	if (Number.isNaN(parsed)) return DEFAULT_DROPDOWN_OPACITY;
	return Math.max(20, Math.min(100, Math.round(parsed)));
}

class UiOpacityStore {
	dropdown = $state(DEFAULT_DROPDOWN_OPACITY);

	constructor() {
		if (browser) {
			this.dropdown = loadDropdownOpacity();
			applyDropdownOpacity(this.dropdown);
		}
	}

	setDropdownOpacity(value: number) {
		const clamped = Math.max(20, Math.min(100, Math.round(value)));
		this.dropdown = clamped;
		if (browser) {
			localStorage.setItem(DROPDOWN_OPACITY_KEY, String(clamped));
			applyDropdownOpacity(clamped);
		}
	}
}

export const uiOpacityStore = new UiOpacityStore();
