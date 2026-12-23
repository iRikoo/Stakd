<script lang="ts" module>
	// The line icons used in more than one place, on a 24px grid.
	const icons = {
		back: ['m15 6-6 6 6 6'],
		bell: [
			'M6 9a6 6 0 0 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 15 6 9z',
			'M10 20a2.200 2.200 0 0 0 4 0'
		],
		board: [
			'M4.5 4h2A1.5 1.5 0 0 1 8 5.5v13A1.5 1.5 0 0 1 6.5 20h-2A1.5 1.5 0 0 1 3 18.5v-13A1.5 1.5 0 0 1 4.5 4z',
			'M11.5 4h2A1.5 1.5 0 0 1 15 5.5v7a1.5 1.5 0 0 1-1.5 1.5h-2a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 11.5 4z',
			'M18.5 4h1A1.5 1.5 0 0 1 21 5.5v10a1.5 1.5 0 0 1-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 18.5 4z'
		],
		check: ['m5 12.5 4.5 4.5L19 7.5'],
		close: ['M6 6l12 12M18 6 6 18'],
		external: ['M7 17 17 7', 'M9 7h8v8'],
		folder: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
		inbox: [
			'M22 12h-6l-2 3h-4l-2-3H2',
			'M5.5 5.5 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.5A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.5z'
		],
		list: ['M9 6h11M9 12h11M9 18h11', 'M4 6h.01M4 12h.01M4 18h.01'],
		more: ['M5 12h.01M12 12h.01M19 12h.01'],
		plus: ['M12 5v14M5 12h14'],
		rocket: [
			'M12 15l-3-3c1-4.5 4-8.5 11-9-.5 7-4.500 10-9 11z',
			'M9 12H5l2.500-4H11M12 15v4l4-2.500V13M5 16c-1.500 1-2 4-2 5 1 0 4-.5 5-2'
		],
		search: ['M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z', 'm20 20-3.5-3.5'],
		shuffle: ['M16 4h4v4M4 20 20 4M20 16v4h-4M14.500 14.500 20 20M4 4l5.500 5.500']
	};

	export type IconName = keyof typeof icons;
</script>

<script lang="ts">
	let {
		name,
		class: className = 'size-4',
		stroke = 2
	}: { name: IconName; class?: string; stroke?: number } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	class={className}
	fill="none"
	stroke="currentColor"
	stroke-width={stroke}
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	{#each icons[name] as d (d)}
		<path {d} />
	{/each}
</svg>
