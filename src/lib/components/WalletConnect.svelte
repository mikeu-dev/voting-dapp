<script lang="ts">
	import { wallet, connect, disconnect } from '$lib/stores/wallet.svelte';

	let isConnecting = $derived(wallet.isConnecting);
	let isConnected = $derived(wallet.isConnected);
	let formattedAddress = $derived(wallet.formattedAddress);
	let formattedBalance = $derived(wallet.formattedBalance);
	let error = $derived(wallet.error);

	async function handleConnect() {
		try {
			await connect();
		} catch (err) {
			console.error('Connection error:', err);
		}
	}

	function handleDisconnect() {
		disconnect();
	}
</script>

{#if !isConnected}
	<button
		onclick={handleConnect}
		disabled={isConnecting}
		class="btn-connect"
	>
		{#if isConnecting}
			<span class="spinner"></span>
			Menghubungkan...
		{:else}
			<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
				<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
				<polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
				<line x1="12" y1="22.08" x2="12" y2="12"></line>
			</svg>
			Connect Wallet
		{/if}
	</button>
{:else}
	<div class="wallet-info">
		<div class="wallet-details">
			<div class="address">{formattedAddress}</div>
			<div class="balance">{formattedBalance} ETH</div>
		</div>
		<button onclick={handleDisconnect} class="btn-disconnect">
			Disconnect
		</button>
	</div>
{/if}

{#if error}
	<div class="error">{error}</div>
{/if}

<style>
	.btn-connect {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 1.5rem;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		border: none;
		border-radius: 0.75rem;
		font-weight: 600;
		font-size: 1rem;
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
	}

	.btn-connect:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
	}

	.btn-connect:disabled {
		opacity: 0.7;
		cursor: not-allowed;
	}

	.icon {
		width: 1.25rem;
		height: 1.25rem;
		stroke-width: 2;
	}

	.spinner {
		width: 1rem;
		height: 1rem;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-top-color: white;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.wallet-info {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.5rem 1rem;
		background: rgba(255, 255, 255, 0.1);
		backdrop-filter: blur(10px);
		border: 1px solid rgba(255, 255, 255, 0.2);
		border-radius: 0.75rem;
	}

	.wallet-details {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.address {
		font-weight: 600;
		font-size: 0.875rem;
		color: white;
	}

	.balance {
		font-size: 0.75rem;
		color: rgba(255, 255, 255, 0.7);
	}

	.btn-disconnect {
		padding: 0.5rem 1rem;
		background: rgba(255, 255, 255, 0.1);
		color: white;
		border: 1px solid rgba(255, 255, 255, 0.2);
		border-radius: 0.5rem;
		font-size: 0.875rem;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.btn-disconnect:hover {
		background: rgba(255, 255, 255, 0.2);
	}

	.error {
		margin-top: 0.5rem;
		padding: 0.75rem;
		background: rgba(239, 68, 68, 0.1);
		border: 1px solid rgba(239, 68, 68, 0.3);
		border-radius: 0.5rem;
		color: #fca5a5;
		font-size: 0.875rem;
	}
</style>
