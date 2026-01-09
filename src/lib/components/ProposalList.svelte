<script lang="ts">
	import ProposalCard from './ProposalCard.svelte';
	import { proposals, setFilter, loadProposals } from '$lib/stores/proposals.svelte';
	import { onMount } from 'svelte';

	let filteredProposals = $derived(proposals.filtered);
	let isLoading = $derived(proposals.isLoading);
	let error = $derived(proposals.error);
	let currentFilter = $derived(proposals.filter);
	let stats = $derived(proposals.stats);

	onMount(() => {
		loadProposals();
	});

	function handleFilterChange(filter: 'all' | 'active' | 'ended') {
		setFilter(filter);
	}
</script>

<div class="proposal-list">
	<div class="list-header">
		<div class="stats">
			<div class="stat-item">
				<span class="stat-value">{stats.total}</span>
				<span class="stat-label">Total Proposals</span>
			</div>
			<div class="stat-item">
				<span class="stat-value">{stats.active}</span>
				<span class="stat-label">Aktif</span>
			</div>
			<div class="stat-item">
				<span class="stat-value">{stats.ended}</span>
				<span class="stat-label">Berakhir</span>
			</div>
			<div class="stat-item">
				<span class="stat-value">{stats.totalVotes}</span>
				<span class="stat-label">Total Votes</span>
			</div>
		</div>

		<div class="filters">
			<button
				onclick={() => handleFilterChange('all')}
				class="filter-btn"
				class:active={currentFilter === 'all'}
			>
				Semua
			</button>
			<button
				onclick={() => handleFilterChange('active')}
				class="filter-btn"
				class:active={currentFilter === 'active'}
			>
				Aktif
			</button>
			<button
				onclick={() => handleFilterChange('ended')}
				class="filter-btn"
				class:active={currentFilter === 'ended'}
			>
				Berakhir
			</button>
		</div>
	</div>

	{#if isLoading}
		<div class="loading">
			<div class="spinner"></div>
			<p>Memuat proposals...</p>
		</div>
	{:else if error}
		<div class="error-state">
			<svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
				<circle cx="12" cy="12" r="10"></circle>
				<line x1="12" y1="8" x2="12" y2="12"></line>
				<line x1="12" y1="16" x2="12.01" y2="16"></line>
			</svg>
			<p>{error}</p>
			<button onclick={() => loadProposals()} class="retry-btn"> Coba Lagi </button>
		</div>
	{:else if filteredProposals.length === 0}
		<div class="empty-state">
			<svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
				<path d="M9 11l3 3L22 4"></path>
				<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
			</svg>
			<h3>Belum ada proposal</h3>
			<p>Jadilah yang pertama membuat proposal!</p>
		</div>
	{:else}
		<div class="proposals-grid">
			{#each filteredProposals as proposal (proposal.id)}
				<ProposalCard {proposal} />
			{/each}
		</div>
	{/if}
</div>

<style>
	.proposal-list {
		width: 100%;
	}

	.list-header {
		margin-bottom: 2rem;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 1rem;
		margin-bottom: 1.5rem;
	}

	.stat-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 1rem;
		background: rgba(255, 255, 255, 0.05);
		backdrop-filter: blur(10px);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 0.75rem;
	}

	.stat-value {
		font-size: 2rem;
		font-weight: 700;
		color: white;
		background: linear-gradient(135deg, #667eea, #764ba2);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.stat-label {
		font-size: 0.875rem;
		color: rgba(255, 255, 255, 0.6);
		margin-top: 0.25rem;
	}

	.filters {
		display: flex;
		gap: 0.5rem;
		justify-content: center;
	}

	.filter-btn {
		padding: 0.5rem 1.5rem;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 0.5rem;
		color: rgba(255, 255, 255, 0.7);
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.filter-btn:hover {
		background: rgba(255, 255, 255, 0.1);
		color: white;
	}

	.filter-btn.active {
		background: linear-gradient(135deg, #667eea, #764ba2);
		color: white;
		border-color: transparent;
	}

	.proposals-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
		gap: 1.5rem;
	}

	.loading,
	.error-state,
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 4rem 2rem;
		text-align: center;
	}

	.spinner {
		width: 3rem;
		height: 3rem;
		border: 3px solid rgba(255, 255, 255, 0.1);
		border-top-color: #667eea;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
		margin-bottom: 1rem;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.loading p {
		color: rgba(255, 255, 255, 0.7);
		font-size: 1.125rem;
	}

	.error-icon,
	.empty-icon {
		width: 4rem;
		height: 4rem;
		stroke-width: 2;
		margin-bottom: 1rem;
	}

	.error-icon {
		stroke: #fca5a5;
	}

	.empty-icon {
		stroke: rgba(255, 255, 255, 0.3);
	}

	.error-state p,
	.empty-state p {
		color: rgba(255, 255, 255, 0.7);
		margin-bottom: 1rem;
	}

	.empty-state h3 {
		color: white;
		font-size: 1.5rem;
		margin: 0 0 0.5rem 0;
	}

	.retry-btn {
		padding: 0.75rem 1.5rem;
		background: linear-gradient(135deg, #667eea, #764ba2);
		color: white;
		border: none;
		border-radius: 0.5rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.retry-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
	}

	@media (max-width: 768px) {
		.proposals-grid {
			grid-template-columns: 1fr;
		}

		.stats {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
