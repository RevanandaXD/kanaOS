<script lang="ts">
	import { onMount } from 'svelte';
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeft';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRight';
	// theme handled via CSS variables
	import { getContainers } from '../api/containers';
	import type { Container } from '../api/containers';
	import ContainerStatus from '../components/Container.svelte';
	import Clock from '../components/Clock.svelte';
	import Weather from '../components/Weather.svelte';
	import Calendar from '../components/Calendar.svelte';

	let containers = $state<Container[]>([]);
	let loading = $state(true);
	let error = $state('');

	const ORDER_STORAGE_KEY = 'kanaos-container-order';
	let containerOrder = $state<string[]>([]);
	let draggedKey = $state<string | null>(null);
	let dragOverKey = $state<string | null>(null);

	let pageSize = $state(9);
	let currentPage = $state(1);

	function orderKey(c: Container): string {
		return c.name || c.id;
	}

	function saveOrder(order: string[]) {
		containerOrder = order;
		try {
			localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
		} catch {
			// Ignore storage quota/access errors
		}
	}

	const orderedContainers = $derived.by(() => {
		if (containerOrder.length === 0) return containers;
		const indexMap = new Map(containerOrder.map((key, idx) => [key, idx]));
		return [...containers].sort((a, b) => {
			const idxA = indexMap.get(orderKey(a));
			const idxB = indexMap.get(orderKey(b));
			if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
			if (idxA !== undefined) return -1;
			if (idxB !== undefined) return 1;
			return 0;
		});
	});

	const totalPages = $derived(Math.max(1, Math.ceil(orderedContainers.length / pageSize)));
	const paginatedContainers = $derived(
		orderedContainers.slice((currentPage - 1) * pageSize, currentPage * pageSize)
	);
	const pageNumbers = $derived(Array.from({ length: totalPages }, (_, i) => i + 1));

	$effect(() => {
		if (currentPage > totalPages) {
			currentPage = totalPages;
		} else if (currentPage < 1) {
			currentPage = 1;
		}
	});

	function goToPage(page: number) {
		currentPage = Math.max(1, Math.min(totalPages, page));
	}

	function handleDragStart(e: DragEvent, key: string) {
		draggedKey = key;
		if (e.dataTransfer) {
			e.dataTransfer.effectAllowed = 'move';
			e.dataTransfer.setData('text/plain', key);
		}
	}

	function handleDragOver(e: DragEvent, key: string) {
		e.preventDefault();
		if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
		if (draggedKey && draggedKey !== key) {
			dragOverKey = key;
		}
	}

	function handleDragLeave(key: string) {
		if (dragOverKey === key) {
			dragOverKey = null;
		}
	}

	function handleDrop(e: DragEvent, targetKey: string) {
		e.preventDefault();
		const sourceKey = draggedKey ?? e.dataTransfer?.getData('text/plain') ?? null;
		draggedKey = null;
		dragOverKey = null;

		if (!sourceKey || sourceKey === targetKey) return;

		const currentKeys = orderedContainers.map(orderKey);
		const fromIndex = currentKeys.indexOf(sourceKey);
		const toIndex = currentKeys.indexOf(targetKey);
		if (fromIndex === -1 || toIndex === -1) return;

		const nextKeys = [...currentKeys];
		const [moved] = nextKeys.splice(fromIndex, 1);
		nextKeys.splice(toIndex, 0, moved);
		saveOrder(nextKeys);
	}

	function handleDragEnd() {
		draggedKey = null;
		dragOverKey = null;
	}

	const running = $derived(containers.filter((c) => c.state === 'running').length);
	const stopped = $derived(
		containers.filter((c) => c.state === 'exited' || c.state === 'dead').length
	);
	const otherState = $derived(
		containers.filter((c) => !['running', 'exited', 'dead'].includes(c.state)).length
	);
	const issues = $derived(
		containers.filter((c) => c.state !== 'running' || c.health === 'unhealthy')
	);

	onMount(() => {
		try {
			const saved = localStorage.getItem(ORDER_STORAGE_KEY);
			if (saved) {
				const parsed = JSON.parse(saved);
				if (Array.isArray(parsed)) {
					containerOrder = parsed.filter((item): item is string => typeof item === 'string');
				}
			}
		} catch {
			// Ignore malformed storage data
		}

		const updatePageSize = () => {
			if (window.innerWidth < 640) {
				pageSize = 4;
			} else if (window.innerWidth < 1280) {
				pageSize = 6;
			} else {
				pageSize = 9;
			}
		};
		updatePageSize();
		window.addEventListener('resize', updatePageSize);

		let active = true;

		const load = async () => {
			try {
				const data = await getContainers();
				if (!active) return;

				containers = data.containers ?? [];
				error = '';
			} catch (err) {
				if (!active) return;

				// Keep previously loaded data visible; only update the error state.
				error = err instanceof Error ? err.message : 'Unable to read Docker';
			} finally {
				if (active) loading = false;
			}
		};

		load();
		const interval = setInterval(load, 5000);

		return () => {
			active = false;
			clearInterval(interval);
			window.removeEventListener('resize', updatePageSize);
		};
	});
</script>

<div
	class="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[240px_minmax(0,1fr)_240px] xl:grid-cols-[260px_minmax(0,1fr)_260px]"
>
	<!-- Left -->
	<aside class="space-y-3 sm:space-y-4 lg:sticky lg:top-6 lg:self-start">
		<Clock />
		<Calendar />
		<Weather />
	</aside>

	<!-- Center -->
	<main>
		<section>
			<div
				class="mb-3 flex items-center justify-between rounded-full border border-(--border-subtle) bg-(--surface-card) px-4 py-2 shadow-sm backdrop-blur-xl transition-colors sm:mb-4 sm:px-5"
			>
				<h2 class="text-md font-semibold tracking-wide text-(--text-primary) sm:text-md">
					Containers
				</h2>
				<span class="text-xs text-(--text-secondary) tabular-nums">
					{running}/{containers.length} running
				</span>
			</div>

			{#if loading}
				<p class="text-sm text-(--text-muted)">Reading Docker…</p>
			{:else if error && containers.length === 0}
				<div
					class="rounded-xl border border-(--border-subtle) bg-(--surface-card) p-4 text-sm shadow-sm backdrop-blur-xl"
				>
					<p class="font-medium text-(--text-primary)">Docker unavailable</p>
					<p class="mt-1 text-(--text-secondary)">{error}</p>
				</div>
			{:else if containers.length === 0}
				<p class="text-sm text-(--text-muted)">No containers found.</p>
			{:else}
				{#if error}
					<p class="mb-3 text-xs text-amber-400/80">
						Last refresh failed ({error}). Showing the last known state.
					</p>
				{/if}

				<div role="list" class="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-2.5 xl:grid-cols-3">
					{#each paginatedContainers as container (container.id)}
						{@const key = orderKey(container)}
						<div
							role="listitem"
							draggable="true"
							ondragstart={(e) => handleDragStart(e, key)}
							ondragover={(e) => handleDragOver(e, key)}
							ondragleave={() => handleDragLeave(key)}
							ondrop={(e) => handleDrop(e, key)}
							ondragend={handleDragEnd}
							class="cursor-grab rounded-xl transition duration-150 active:cursor-grabbing {draggedKey ===
							key
								? 'scale-95 opacity-40'
								: dragOverKey === key
									? 'scale-[1.02] ring-2 ring-(--accent)'
									: ''}"
						>
							<ContainerStatus {container} />
						</div>
					{/each}
				</div>

				{#if totalPages > 1}
					<nav
						aria-label="Container pages"
						class="mt-3 flex items-center justify-center gap-1.5 sm:mt-4"
					>
						<div
							class="inline-flex items-center gap-1 rounded-full border border-(--border-subtle) bg-(--surface-card) p-1 shadow-sm backdrop-blur-xl"
						>
							<button
								type="button"
								disabled={currentPage === 1}
								onclick={() => goToPage(currentPage - 1)}
								aria-label="Previous page"
								class="flex h-7 w-7 items-center justify-center rounded-full text-(--text-secondary) transition-colors hover:bg-(--surface-hover) hover:text-(--text-primary) disabled:opacity-35 disabled:hover:bg-transparent"
							>
								<CaretLeftIcon size={14} weight="bold" />
							</button>

							{#each pageNumbers as page (page)}
								<button
									type="button"
									onclick={() => goToPage(page)}
									aria-current={currentPage === page ? 'page' : undefined}
									class="h-7 min-w-7 rounded-full px-2 text-xs font-medium tabular-nums transition-colors {currentPage ===
									page
										? 'bg-(--accent) text-slate-950'
										: 'text-(--text-secondary) hover:bg-(--surface-hover) hover:text-(--text-primary)'}"
								>
									{page}
								</button>
							{/each}

							<button
								type="button"
								disabled={currentPage === totalPages}
								onclick={() => goToPage(currentPage + 1)}
								aria-label="Next page"
								class="flex h-7 w-7 items-center justify-center rounded-full text-(--text-secondary) transition-colors hover:bg-(--surface-hover) hover:text-(--text-primary) disabled:opacity-35 disabled:hover:bg-transparent"
							>
								<CaretRightIcon size={14} weight="bold" />
							</button>
						</div>
					</nav>
				{/if}
			{/if}
		</section>
	</main>

	<!-- Right -->
	<aside class="space-y-3 sm:space-y-4 lg:sticky lg:top-6 lg:self-start">
		<div
			class="rounded-xl border border-(--border-subtle) bg-(--surface-card) p-4 shadow-sm backdrop-blur-xl sm:p-5"
		>
			<p class="text-xs font-medium tracking-wide text-(--text-muted) uppercase">Summary</p>
			<div class="mt-3 grid grid-cols-2 gap-2">
				<div class="rounded-md bg-(--surface-inset) px-3 py-2">
					<span class="block text-2xl font-light text-(--text-primary)">{running}</span>
					<span class="text-xs text-(--text-secondary)">Running</span>
				</div>
				<div class="rounded-md bg-(--surface-inset) px-3 py-2">
					<span class="block text-2xl font-light text-(--text-primary)">{containers.length}</span>
					<span class="text-xs text-(--text-secondary)">Total</span>
				</div>
			</div>
		</div>

		<div
			class="rounded-xl border border-(--border-subtle) bg-(--surface-card) p-4 shadow-sm backdrop-blur-xl sm:p-5"
		>
			<p class="text-xs font-medium tracking-wide text-(--text-muted) uppercase">
				Container status
			</p>

			<div class="mt-3 grid grid-cols-3 gap-2 text-center">
				<div class="rounded-md bg-(--surface-inset) px-2 py-2">
					<span class="block text-lg font-light text-emerald-400 tabular-nums">{running}</span>
					<span class="text-[11px] text-(--text-secondary)">Running</span>
				</div>
				<div class="rounded-md bg-(--surface-inset) px-2 py-2">
					<span class="block text-lg font-light text-(--text-primary) tabular-nums">{stopped}</span>
					<span class="text-[11px] text-(--text-secondary)">Stopped</span>
				</div>
				<div class="rounded-md bg-(--surface-inset) px-2 py-2">
					<span class="block text-lg font-light text-amber-400 tabular-nums">{otherState}</span>
					<span class="text-[11px] text-(--text-secondary)">Other</span>
				</div>
			</div>

			{#if loading}
				<p class="mt-4 text-xs text-(--text-muted)">Checking status…</p>
			{:else if issues.length === 0}
				<p class="mt-4 text-xs text-emerald-400/90">All containers are running normally.</p>
			{:else}
				<div class="mt-4 border-t border-(--border-subtle) pt-3">
					<p class="mb-2 text-[11px] font-medium tracking-wide text-amber-400 uppercase">
						Needs attention ({issues.length})
					</p>
					<ul class="max-h-52 space-y-2 overflow-y-auto pr-1">
						{#each issues as item (item.id)}
							<li class="min-w-0">
								<div class="flex items-center gap-2">
									<span
										class="h-1.5 w-1.5 shrink-0 rounded-full {item.health === 'unhealthy'
											? 'bg-rose-400'
											: item.state === 'running'
												? 'bg-amber-400'
												: 'bg-(--text-muted)'}"
										aria-hidden="true"
									></span>
									<span class="truncate text-sm text-(--text-primary)">
										{item.name || item.id.slice(0, 12)}
									</span>
								</div>
								<p
									class="mt-0.5 truncate pl-3.5 text-xs text-(--text-secondary)"
									title={item.status}
								>
									{item.health === 'unhealthy' ? 'Unhealthy · ' : ''}{item.status}
								</p>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
	</aside>
</div>
