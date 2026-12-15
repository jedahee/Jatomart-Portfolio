<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmDialog from './ConfirmDialog.svelte';

	let {
		action,
		fieldName = 'id',
		fieldValue,
		title,
		message,
		label = 'Delete',
		ariaLabel,
		className = '',
		buttonClass = 'row-action row-action--danger',
		onerror
	}: {
		action: string;
		fieldName?: string;
		fieldValue: string;
		title: string;
		message: string;
		label?: string;
		ariaLabel?: string;
		className?: string;
		buttonClass?: string;
		onerror?: (message: string) => void;
	} = $props();

	let form: HTMLFormElement | undefined = $state();
	let open = $state(false);
	let busy = $state(false);
	let confirmed = false;

	function confirmDelete() {
		confirmed = true;
		form?.requestSubmit();
		confirmed = false;
	}
</script>

<form
	bind:this={form}
	class={className}
	method="POST"
	{action}
	use:enhance={({ cancel }) => {
		if (!confirmed) {
			cancel();
			open = true;
			return;
		}
		busy = true;
		return async ({ result, update }) => {
			busy = false;
			open = false;
			if (result.type === 'failure') {
				onerror?.(String(result.data?.error ?? 'Could not delete.'));
				return;
			}
			onerror?.('');
			await update();
		};
	}}
>
	<input type="hidden" name={fieldName} value={fieldValue} />
	<button type="button" class={buttonClass} aria-label={ariaLabel} onclick={() => (open = true)}>{label}</button>
	<ConfirmDialog bind:open {title} {message} confirmLabel={label} {busy} onconfirm={confirmDelete} />
</form>
