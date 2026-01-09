<script lang="ts">
	import type { Proposal } from '$lib/stores/proposals.svelte';
	import { vote, endProposal } from '$lib/stores/proposals.svelte';
	import { wallet } from '$lib/stores/wallet.svelte';

	interface Props {
		proposal: Proposal;
	}

	let { proposal }: Props = $props();

	let isVoting = $state(false);
	let voteError = $state<string | null>(null);

	const totalVotes = $derived(proposal.yesVotes + proposal.noVotes);
	const yesPercentage = $derived(totalVotes > 0 ? (proposal.yesVotes / totalVotes) * 100 : 0);
	const noPercentage = $derived(totalVotes > 0 ? (proposal.noVotes / totalVotes) * 100 : 0);
	const isExpired = $derived(proposal.deadline < Math.floor(Date.now() / 1000));
	const canVote = $derived(
		wallet.isConnected && proposal.active && !isExpired && !proposal.hasVoted
	);
	const isCreator = $derived(wallet.address?.toLowerCase() === proposal.creator.toLowerCase());

	async function handleVote(support: boolean) {
		isVoting = true;
		voteError = null;

		try {
			await vote(proposal.id, support);
		} catch (error: any) {
			voteError = error.message || 'Gagal memberikan vote';
		} finally {
			isVoting = false;
		}
	}

	async function handleEndProposal() {
		if (!confirm('Apakah Anda yakin ingin mengakhiri proposal ini?')) return;

		isVoting = true;
		voteError = null;

		try {
			await endProposal(proposal.id);
		} catch (error: any) {
			voteError = error.message || 'Gagal mengakhiri proposal';
		} finally {
			isVoting = false;
		}
	}
</script>

<div class="proposal-card" class:expired={isExpired}>
	<div class="card-header">
		<h3 class="title">{proposal.title}</h3>
		<div
			class="status-badge"
			class:active={proposal.active && !isExpired}
			class:ended={!proposal.active || isExpired}
		>
			{proposal.active && !isExpired ? 'Aktif' : 'Berakhir'}
		</div>
	</div>

	<p class="description">{proposal.description}</p>

	<div class="meta">
		<div class="meta-item">
			<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
				<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
				<circle cx="12" cy="7" r="4"></circle>
			</svg>
			<span>{proposal.creator.slice(0, 6)}...{proposal.creator.slice(-4)}</span>
		</div>
		<div class="meta-item">
			<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
				<circle cx="12" cy="12" r="10"></circle>
				<polyline points="12 6 12 12 16 14"></polyline>
			</svg>
			<span>{proposal.timeRemaining}</span>
		</div>
	</div>

	<div class="votes">
		<div class="vote-row">
			<div class="vote-label">
				<span class="vote-icon yes">✓</span>
				<span>Ya</span>
			</div>
			<div class="vote-bar">
				<div class="vote-fill yes" style="width: {yesPercentage}%"></div>
			</div>
			<span class="vote-count">{proposal.yesVotes}</span>
		</div>

		<div class="vote-row">
			<div class="vote-label">
				<span class="vote-icon no">✗</span>
				<span>Tidak</span>
			</div>
			<div class="vote-bar">
				<div class="vote-fill no" style="width: {noPercentage}%"></div>
			</div>
			<span class="vote-count">{proposal.noVotes}</span>
		</div>
	</div>

	{#if voteError}
		<div class="error">{voteError}</div>
	{/if}

	{#if canVote}
		<div class="actions">
			<button onclick={() => handleVote(true)} disabled={isVoting} class="btn btn-yes">
				{isVoting ? 'Memproses...' : 'Vote Ya'}
			</button>
			<button onclick={() => handleVote(false)} disabled={isVoting} class="btn btn-no">
				{isVoting ? 'Memproses...' : 'Vote Tidak'}
			</button>
		</div>
	{:else if proposal.hasVoted}
		<div class="voted-badge">✓ Anda sudah memberikan vote</div>
	{:else if !wallet.isConnected}
		<div class="info-badge">Hubungkan wallet untuk vote</div>
	{/if}

	{#if isCreator && proposal.active && !isExpired}
		<button onclick={handleEndProposal} disabled={isVoting} class="btn btn-end">
			Akhiri Proposal
		</button>
	{/if}
</div>

<style>
	.proposal-card {
		background: rgba(255, 255, 255, 0.05);
		backdrop-filter: blur(10px);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 1rem;
		padding: 1.5rem;
		transition: all 0.3s ease;
	}

	.proposal-card:hover {
		transform: translateY(-4px);
		box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
		border-color: rgba(255, 255, 255, 0.2);
	}

	.proposal-card.expired {
		opacity: 0.7;
	}

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
		margin-bottom: 1rem;
	}

	.title {
		font-size: 1.25rem;
		font-weight: 700;
		color: white;
		margin: 0;
	}

	.status-badge {
		padding: 0.25rem 0.75rem;
		border-radius: 9999px;
		font-size: 0.75rem;
		font-weight: 600;
		white-space: nowrap;
	}

	.status-badge.active {
		background: rgba(34, 197, 94, 0.2);
		color: #86efac;
		border: 1px solid rgba(34, 197, 94, 0.3);
	}

	.status-badge.ended {
		background: rgba(156, 163, 175, 0.2);
		color: #d1d5db;
		border: 1px solid rgba(156, 163, 175, 0.3);
	}

	.description {
		color: rgba(255, 255, 255, 0.8);
		line-height: 1.6;
		margin-bottom: 1rem;
	}

	.meta {
		display: flex;
		gap: 1.5rem;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
	}

	.meta-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: rgba(255, 255, 255, 0.6);
		font-size: 0.875rem;
	}

	.icon {
		width: 1rem;
		height: 1rem;
		stroke-width: 2;
	}

	.votes {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-bottom: 1.5rem;
	}

	.vote-row {
		display: grid;
		grid-template-columns: 80px 1fr 60px;
		align-items: center;
		gap: 1rem;
	}

	.vote-label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
		font-weight: 600;
		color: white;
	}

	.vote-icon {
		width: 1.5rem;
		height: 1.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 0.375rem;
		font-weight: 700;
	}

	.vote-icon.yes {
		background: rgba(34, 197, 94, 0.2);
		color: #86efac;
	}

	.vote-icon.no {
		background: rgba(239, 68, 68, 0.2);
		color: #fca5a5;
	}

	.vote-bar {
		height: 0.5rem;
		background: rgba(255, 255, 255, 0.1);
		border-radius: 9999px;
		overflow: hidden;
	}

	.vote-fill {
		height: 100%;
		transition: width 0.5s ease;
		border-radius: 9999px;
	}

	.vote-fill.yes {
		background: linear-gradient(90deg, #22c55e, #86efac);
	}

	.vote-fill.no {
		background: linear-gradient(90deg, #ef4444, #fca5a5);
	}

	.vote-count {
		text-align: right;
		font-weight: 700;
		color: white;
	}

	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	.btn {
		padding: 0.75rem 1.5rem;
		border: none;
		border-radius: 0.5rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.btn-yes {
		background: linear-gradient(135deg, #22c55e, #86efac);
		color: white;
	}

	.btn-yes:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 4px 15px rgba(34, 197, 94, 0.4);
	}

	.btn-no {
		background: linear-gradient(135deg, #ef4444, #fca5a5);
		color: white;
	}

	.btn-no:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
	}

	.btn-end {
		width: 100%;
		margin-top: 1rem;
		background: rgba(156, 163, 175, 0.2);
		color: #d1d5db;
		border: 1px solid rgba(156, 163, 175, 0.3);
	}

	.btn-end:hover:not(:disabled) {
		background: rgba(156, 163, 175, 0.3);
	}

	.voted-badge,
	.info-badge {
		padding: 0.75rem;
		border-radius: 0.5rem;
		text-align: center;
		font-size: 0.875rem;
		font-weight: 600;
	}

	.voted-badge {
		background: rgba(34, 197, 94, 0.1);
		color: #86efac;
		border: 1px solid rgba(34, 197, 94, 0.2);
	}

	.info-badge {
		background: rgba(59, 130, 246, 0.1);
		color: #93c5fd;
		border: 1px solid rgba(59, 130, 246, 0.2);
	}

	.error {
		margin-bottom: 1rem;
		padding: 0.75rem;
		background: rgba(239, 68, 68, 0.1);
		border: 1px solid rgba(239, 68, 68, 0.3);
		border-radius: 0.5rem;
		color: #fca5a5;
		font-size: 0.875rem;
	}
</style>
