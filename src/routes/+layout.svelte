<script lang="ts">
	import '@fontsource/bebas-neue/latin-400.css';
	import '@fontsource-variable/ibm-plex-sans';
	import '../app.css';
	import { onMount } from 'svelte';

	onMount(() => document.documentElement.classList.add('js'));
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
</svelte:head>

<slot />
