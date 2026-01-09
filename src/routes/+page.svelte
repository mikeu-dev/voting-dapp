<script lang="ts">
	import WalletConnect from '$lib/components/WalletConnect.svelte';
	import ProposalList from '$lib/components/ProposalList.svelte';
	import CreateProposal from '$lib/components/CreateProposal.svelte';
	import { checkConnection } from '$lib/stores/wallet.svelte';
	import { onMount } from 'svelte';

	let showCreateModal = $state(false);

	onMount(() => {
		checkConnection();
	});
</script>

<svelte:head>
	<title>Voting dApp - Decentralized Voting Platform</title>
	<meta name="description" content="Platform voting terdesentralisasi menggunakan blockchain" />
</svelte:head>

<div class="container">
	<header class="header">
		<div class="header-content">
			<div class="logo">
				<svg class="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
					<path
						d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"
					></path>
					<polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
					<line x1="12" y1="22.08" x2="12" y2="12"></line>
				</svg>
				<h1>Voting dApp</h1>
			</div>
			<WalletConnect />
		</div>
	</header>

	<main class="main">
		<section class="hero">
			<h2 class="hero-title">Platform Voting Terdesentralisasi</h2>
			<p class="hero-description">
				Buat dan vote pada proposal secara transparan dan aman menggunakan teknologi blockchain
			</p>
			<button onclick={() => (showCreateModal = true)} class="btn-create">
				<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
					<line x1="12" y1="5" x2="12" y2="19"></line>
					<line x1="5" y1="12" x2="19" y2="12"></line>
				</svg>
				Buat Proposal Baru
			</button>
		</section>

		<section class="proposals-section">
			<ProposalList />
		</section>
	</main>

	<footer class="footer">
		<p>Built with ❤️ using SvelteKit & Ethereum</p>
		<div class="footer-links">
			<a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
			<span>•</span>
			<a href="https://docs.soliditylang.org" target="_blank" rel="noopener noreferrer"
				>Solidity Docs</a
			>
			<span>•</span>
			<a href="https://svelte.dev" target="_blank" rel="noopener noreferrer">SvelteKit</a>
		</div>
	</footer>
</div>

{#if showCreateModal}
	<CreateProposal onClose={() => (showCreateModal = false)} />
{/if}

<style>
	.container {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.header {
		padding: 1.5rem 2rem;
		background: rgba(255, 255, 255, 0.02);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
		position: sticky;
		top: 0;
		z-index: 10;
	}

	.header-content {
		max-width: 1400px;
		margin: 0 auto;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 2rem;
	}

	.logo {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.logo-icon {
		width: 2rem;
		height: 2rem;
		stroke: #667eea;
		stroke-width: 2;
	}

	.logo h1 {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
		background: linear-gradient(135deg, #667eea, #764ba2);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.main {
		flex: 1;
		max-width: 1400px;
		width: 100%;
		margin: 0 auto;
		padding: 3rem 2rem;
	}

	.hero {
		text-align: center;
		margin-bottom: 4rem;
	}

	.hero-title {
		font-size: 3rem;
		font-weight: 800;
		margin: 0 0 1rem 0;
		background: linear-gradient(135deg, #667eea, #764ba2, #f093fb);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
		line-height: 1.2;
	}

	.hero-description {
		font-size: 1.25rem;
		color: rgba(255, 255, 255, 0.7);
		margin: 0 0 2rem 0;
		max-width: 600px;
		margin-left: auto;
		margin-right: auto;
	}

	.btn-create {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 1rem 2rem;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		border: none;
		border-radius: 0.75rem;
		font-weight: 700;
		font-size: 1.125rem;
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
	}

	.btn-create:hover {
		transform: translateY(-4px);
		box-shadow: 0 8px 30px rgba(102, 126, 234, 0.6);
	}

	.icon {
		width: 1.5rem;
		height: 1.5rem;
		stroke-width: 2;
	}

	.proposals-section {
		margin-top: 3rem;
	}

	.footer {
		padding: 2rem;
		background: rgba(255, 255, 255, 0.02);
		border-top: 1px solid rgba(255, 255, 255, 0.1);
		text-align: center;
		color: rgba(255, 255, 255, 0.5);
	}

	.footer p {
		margin: 0 0 0.5rem 0;
	}

	.footer-links {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.875rem;
	}

	.footer-links a {
		color: rgba(255, 255, 255, 0.6);
		text-decoration: none;
		transition: color 0.2s ease;
	}

	.footer-links a:hover {
		color: #667eea;
	}

	@media (max-width: 768px) {
		.header {
			padding: 1rem;
		}

		.header-content {
			flex-direction: column;
			gap: 1rem;
		}

		.main {
			padding: 2rem 1rem;
		}

		.hero-title {
			font-size: 2rem;
		}

		.hero-description {
			font-size: 1rem;
		}

		.footer-links {
			flex-wrap: wrap;
		}
	}
</style>
