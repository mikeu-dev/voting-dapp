<script lang="ts">
	import { createProposal } from '$lib/stores/proposals.svelte';
	import { wallet } from '$lib/stores/wallet.svelte';

	interface Props {
		onClose: () => void;
	}

	let { onClose }: Props = $props();

	let title = $state('');
	let description = $state('');
	let duration = $state(24);
	let isSubmitting = $state(false);
	let error = $state<string | null>(null);

	async function handleSubmit(e: Event) {
		e.preventDefault();

		if (!wallet.isConnected) {
			error = 'Silakan hubungkan wallet terlebih dahulu';
			return;
		}

		if (!title.trim() || !description.trim()) {
			error = 'Judul dan deskripsi harus diisi';
			return;
		}

		if (duration <= 0 || duration > 720) {
			error = 'Durasi harus antara 1 jam dan 30 hari';
			return;
		}

		isSubmitting = true;
		error = null;

		try {
			await createProposal(title.trim(), description.trim(), duration);
			onClose();
		} catch (err: any) {
			error = err.message || 'Gagal membuat proposal';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<div class="modal-backdrop" onclick={onClose}>
	<div class="modal" onclick={(e) => e.stopPropagation()}>
		<div class="modal-header">
			<h2>Buat Proposal Baru</h2>
			<button onclick={onClose} class="btn-close">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
					<line x1="18" y1="6" x2="6" y2="18"></line>
					<line x1="6" y1="6" x2="18" y2="18"></line>
				</svg>
			</button>
		</div>

		<form onsubmit={handleSubmit}>
			<div class="form-group">
				<label for="title">Judul Proposal</label>
				<input
					id="title"
					type="text"
					bind:value={title}
					placeholder="Masukkan judul proposal"
					maxlength="200"
					required
				/>
			</div>

			<div class="form-group">
				<label for="description">Deskripsi</label>
				<textarea
					id="description"
					bind:value={description}
					placeholder="Jelaskan detail proposal Anda"
					rows="5"
					maxlength="1000"
					required
				></textarea>
			</div>

			<div class="form-group">
				<label for="duration">Durasi Voting (jam)</label>
				<input id="duration" type="number" bind:value={duration} min="1" max="720" required />
				<span class="hint">Maksimal 30 hari (720 jam)</span>
			</div>

			{#if error}
				<div class="error">{error}</div>
			{/if}

			<div class="form-actions">
				<button type="button" onclick={onClose} class="btn btn-cancel"> Batal </button>
				<button type="submit" disabled={isSubmitting} class="btn btn-submit">
					{isSubmitting ? 'Membuat...' : 'Buat Proposal'}
				</button>
			</div>
		</form>
	</div>
</div>

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.7);
		backdrop-filter: blur(4px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1rem;
		z-index: 50;
		animation: fadeIn 0.2s ease;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	.modal {
		background: linear-gradient(135deg, rgba(30, 30, 50, 0.95), rgba(20, 20, 40, 0.95));
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 1rem;
		max-width: 600px;
		width: 100%;
		max-height: 90vh;
		overflow-y: auto;
		animation: slideUp 0.3s ease;
	}

	@keyframes slideUp {
		from {
			transform: translateY(20px);
			opacity: 0;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.5rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
	}

	.modal-header h2 {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
		color: white;
	}

	.btn-close {
		width: 2rem;
		height: 2rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.1);
		border: none;
		border-radius: 0.5rem;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.btn-close svg {
		width: 1.25rem;
		height: 1.25rem;
		stroke: white;
		stroke-width: 2;
	}

	.btn-close:hover {
		background: rgba(255, 255, 255, 0.2);
	}

	form {
		padding: 1.5rem;
	}

	.form-group {
		margin-bottom: 1.5rem;
	}

	label {
		display: block;
		margin-bottom: 0.5rem;
		font-weight: 600;
		color: white;
		font-size: 0.875rem;
	}

	input,
	textarea {
		width: 100%;
		padding: 0.75rem 1rem;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 0.5rem;
		color: white;
		font-size: 1rem;
		font-family: inherit;
		transition: all 0.2s ease;
	}

	input:focus,
	textarea:focus {
		outline: none;
		border-color: rgba(102, 126, 234, 0.5);
		background: rgba(255, 255, 255, 0.08);
	}

	textarea {
		resize: vertical;
		min-height: 120px;
	}

	.hint {
		display: block;
		margin-top: 0.5rem;
		font-size: 0.75rem;
		color: rgba(255, 255, 255, 0.5);
	}

	.error {
		padding: 0.75rem;
		background: rgba(239, 68, 68, 0.1);
		border: 1px solid rgba(239, 68, 68, 0.3);
		border-radius: 0.5rem;
		color: #fca5a5;
		font-size: 0.875rem;
		margin-bottom: 1rem;
	}

	.form-actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		margin-top: 2rem;
	}

	.btn {
		padding: 0.75rem 1.5rem;
		border: none;
		border-radius: 0.5rem;
		font-weight: 600;
		font-size: 1rem;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.btn-cancel {
		background: rgba(255, 255, 255, 0.1);
		color: white;
		border: 1px solid rgba(255, 255, 255, 0.2);
	}

	.btn-cancel:hover {
		background: rgba(255, 255, 255, 0.15);
	}

	.btn-submit {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.btn-submit:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
	}

	.btn-submit:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
</style>
