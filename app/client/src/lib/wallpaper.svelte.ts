import { browser } from '$app/env';

export type WallpaperTransition = 'fade' | 'tiles' | 'wave';

export type WallpaperOption = {
	id: string;
	name: string;
	src: string;
	custom?: boolean;
};

export const wallpapers: WallpaperOption[] = [
	{ id: 'default1', name: 'Default 1', src: '/wallpaper-default1.jpg' },
	{ id: 'default2', name: 'Default 2', src: '/wallpaper-default2.jpg' },
	{ id: 'default3', name: 'Default 3', src: '/wallpaper-default3.jpg' },
	{ id: 'default4', name: 'Default 4', src: '/wallpaper-default4.jpg' },
	{ id: 'default5', name: 'Default 5', src: '/wallpaper-default5.jpg' },
	{ id: 'default6', name: 'Default 6', src: '/wallpaper-default6.jpg' },
	{ id: 'default7', name: 'Default 7', src: '/wallpaper-default7.jpg' },
	{ id: 'default8', name: 'Default 8', src: '/wallpaper-default8.jpg' },
	{ id: 'default9', name: 'Default 9', src: '/wallpaper-default9.jpg' },
	{ id: 'default10', name: 'Default 10', src: '/wallpaper-default10.jpg' },
	{ id: 'default11', name: 'Default 11', src: '/wallpaper-default11.jpg' },
	{ id: 'default12', name: 'Default 12', src: '/wallpaper-default12.jpg' },
	{ id: 'default13', name: 'Default 13', src: '/wallpaper-default13.jpg' },
	{ id: 'default14', name: 'Default 14', src: '/wallpaper-default14.jpg' },
	{ id: 'default15', name: 'Default 15', src: '/wallpaper-default15.jpg' },
	{ id: 'default16', name: 'Default 16', src: '/wallpaper-default16.jpg' },
	{ id: 'default17', name: 'Default 17', src: '/wallpaper-default17.jpg' },
	{ id: 'default18', name: 'Default 18', src: '/wallpaper-default18.jpg' }
];

const TRANSITIONS: WallpaperTransition[] = ['fade', 'tiles', 'wave'];
const STORAGE_KEY = 'kanaos-wallpaper';
const CUSTOM_STORAGE_KEY = 'kanaos-custom-wallpapers';
const OPACITY_STORAGE_KEY = 'kanaos-wallpaper-opacity';
const DEFAULT_WALLPAPER = wallpapers[0].src;
const DEFAULT_OPACITY = 100;

function applyWallpaper(src: string) {
	if (!browser) return;
	document.documentElement.style.setProperty('--kanaos-wallpaper', `url('${src}')`);
}

function applyOpacity(value: number) {
	if (!browser) return;
	const clamped = Math.max(0, Math.min(100, Math.round(value)));
	document.documentElement.style.setProperty('--wallpaper-opacity', String(clamped / 100));
}

function loadCustomWallpapers(): WallpaperOption[] {
	if (!browser) return [];
	try {
		const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed
			.filter(
				(item): item is WallpaperOption =>
					Boolean(item) && typeof item.id === 'string' && typeof item.src === 'string'
			)
			.map((item) => ({ ...item, custom: true }));
	} catch {
		return [];
	}
}

function loadWallpaper(customList: WallpaperOption[]): string {
	if (!browser) return DEFAULT_WALLPAPER;
	const saved = localStorage.getItem(STORAGE_KEY);
	if (!saved) return DEFAULT_WALLPAPER;
	const isDefault = wallpapers.some((w) => w.src === saved);
	const isCustom = customList.some((w) => w.src === saved);
	return isDefault || isCustom ? saved : DEFAULT_WALLPAPER;
}

function loadOpacity(): number {
	if (!browser) return DEFAULT_OPACITY;
	const saved = Number(localStorage.getItem(OPACITY_STORAGE_KEY));
	if (Number.isNaN(saved) || localStorage.getItem(OPACITY_STORAGE_KEY) === null) {
		return DEFAULT_OPACITY;
	}
	return Math.max(0, Math.min(100, Math.round(saved)));
}

function randomTransition(): WallpaperTransition {
	return TRANSITIONS[Math.floor(Math.random() * TRANSITIONS.length)];
}

async function compressImageToDataUrl(file: File): Promise<string> {
	const rawDataUrl = await new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(new Error('Failed to read image file'));
		reader.readAsDataURL(file);
	});

	const img = await new Promise<HTMLImageElement>((resolve, reject) => {
		const el = new Image();
		el.onload = () => resolve(el);
		el.onerror = () => reject(new Error('Invalid image file'));
		el.src = rawDataUrl;
	});

	const maxWidth = 1920;
	const maxHeight = 1080;
	let { width, height } = img;
	const scale = Math.min(1, maxWidth / width, maxHeight / height);
	width = Math.round(width * scale);
	height = Math.round(height * scale);

	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d');
	if (!ctx) return rawDataUrl;

	ctx.drawImage(img, 0, 0, width, height);
	return canvas.toDataURL('image/jpeg', 0.8);
}

class WallpaperStore {
	current = $state(DEFAULT_WALLPAPER);
	customWallpapers = $state<WallpaperOption[]>([]);
	opacity = $state(DEFAULT_OPACITY);
	previous = $state<string | null>(null);
	transition = $state<WallpaperTransition>('fade');
	changing = $state(false);
	#timer: ReturnType<typeof setTimeout> | null = null;

	constructor() {
		if (browser) {
			this.customWallpapers = loadCustomWallpapers();
			this.current = loadWallpaper(this.customWallpapers);
			this.opacity = loadOpacity();
			applyWallpaper(this.current);
			applyOpacity(this.opacity);
		}
	}

	setWallpaper(src: string) {
		if (!browser) return;
		if (src === this.current) return;
		if (this.#timer) clearTimeout(this.#timer);
		this.transition = randomTransition();
		this.previous = this.current;
		this.current = src;
		this.changing = true;
		try {
			localStorage.setItem(STORAGE_KEY, src);
		} catch {
			// Ignore quota errors
		}
		applyWallpaper(src);
		const duration = this.transition === 'tiles' ? 900 : 700;
		this.#timer = setTimeout(() => {
			this.previous = null;
			this.changing = false;
			this.#timer = null;
		}, duration);
	}

	setOpacity(value: number) {
		const clamped = Math.max(0, Math.min(100, Math.round(value)));
		this.opacity = clamped;
		if (browser) {
			localStorage.setItem(OPACITY_STORAGE_KEY, String(clamped));
			applyOpacity(clamped);
		}
	}

	async addCustomWallpaper(file: File): Promise<string | null> {
		if (!browser) return 'Not available';
		if (!file.type.startsWith('image/')) return 'File must be an image';

		try {
			const dataUrl = await compressImageToDataUrl(file);
			const option: WallpaperOption = {
				id: `custom-${Date.now()}`,
				name: file.name.replace(/\.[^.]+$/, '') || 'Custom Wallpaper',
				src: dataUrl,
				custom: true
			};

			const next = [option, ...this.customWallpapers];
			localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(next));
			this.customWallpapers = next;
			this.setWallpaper(option.src);
			return null;
		} catch {
			return 'Storage full or image too large. Try deleting an old custom wallpaper.';
		}
	}

	removeCustomWallpaper(id: string) {
		if (!browser) return;
		const target = this.customWallpapers.find((w) => w.id === id);
		if (!target) return;

		const next = this.customWallpapers.filter((w) => w.id !== id);
		this.customWallpapers = next;
		try {
			localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(next));
		} catch {
			// Ignore
		}

		if (this.current === target.src) {
			this.setWallpaper(DEFAULT_WALLPAPER);
		}
	}
}

export const wallpaperStore = new WallpaperStore();
