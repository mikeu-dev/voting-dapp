/**
 * Proposals Store - Svelte 5 Runes
 * Manages proposals data and interactions
 */

import { getVotingContract, formatTimestamp, getTimeRemaining } from '../web3';
import { wallet } from './wallet.svelte';

export interface Proposal {
    id: number;
    title: string;
    description: string;
    yesVotes: number;
    noVotes: number;
    createdAt: number;
    deadline: number;
    creator: string;
    active: boolean;
    hasVoted?: boolean;
    timeRemaining?: string;
    formattedDeadline?: string;
}

interface ProposalsState {
    proposals: Proposal[];
    isLoading: boolean;
    error: string | null;
    filter: 'all' | 'active' | 'ended';
}

const proposalsState = $state<ProposalsState>({
    proposals: [],
    isLoading: false,
    error: null,
    filter: 'all'
});

/**
 * Load all proposals
 */
export async function loadProposals(): Promise<void> {
    proposalsState.isLoading = true;
    proposalsState.error = null;

    try {
        const contract = await getVotingContract();
        const proposalIds = await contract.getAllProposals();

        const proposalsData: Proposal[] = [];

        for (const id of proposalIds) {
            const proposal = await contract.getProposal(id);

            // Check if user has voted
            let hasVoted = false;
            if (wallet.address) {
                hasVoted = await contract.hasUserVoted(id, wallet.address);
            }

            proposalsData.push({
                id: Number(proposal.id),
                title: proposal.title,
                description: proposal.description,
                yesVotes: Number(proposal.yesVotes),
                noVotes: Number(proposal.noVotes),
                createdAt: Number(proposal.createdAt),
                deadline: Number(proposal.deadline),
                creator: proposal.creator,
                active: proposal.active,
                hasVoted,
                timeRemaining: getTimeRemaining(Number(proposal.deadline)),
                formattedDeadline: formatTimestamp(Number(proposal.deadline))
            });
        }

        proposalsState.proposals = proposalsData.reverse(); // Newest first
    } catch (error: any) {
        proposalsState.error = error.message || 'Gagal memuat proposals';
        throw error;
    } finally {
        proposalsState.isLoading = false;
    }
}

/**
 * Create new proposal
 */
export async function createProposal(
    title: string,
    description: string,
    durationInHours: number
): Promise<void> {
    if (!wallet.isConnected) {
        throw new Error('Wallet belum terhubung');
    }

    proposalsState.isLoading = true;
    proposalsState.error = null;

    try {
        const contract = await getVotingContract();
        const durationInSeconds = durationInHours * 3600;

        const tx = await contract.createProposal(title, description, durationInSeconds);
        await tx.wait();

        // Reload proposals
        await loadProposals();
    } catch (error: any) {
        proposalsState.error = error.message || 'Gagal membuat proposal';
        throw error;
    } finally {
        proposalsState.isLoading = false;
    }
}

/**
 * Vote on proposal
 */
export async function vote(proposalId: number, support: boolean): Promise<void> {
    if (!wallet.isConnected) {
        throw new Error('Wallet belum terhubung');
    }

    proposalsState.isLoading = true;
    proposalsState.error = null;

    try {
        const contract = await getVotingContract();
        const tx = await contract.vote(proposalId, support);
        await tx.wait();

        // Update specific proposal
        await loadProposals();
    } catch (error: any) {
        proposalsState.error = error.message || 'Gagal memberikan vote';
        throw error;
    } finally {
        proposalsState.isLoading = false;
    }
}

/**
 * End proposal (only creator)
 */
export async function endProposal(proposalId: number): Promise<void> {
    if (!wallet.isConnected) {
        throw new Error('Wallet belum terhubung');
    }

    proposalsState.isLoading = true;
    proposalsState.error = null;

    try {
        const contract = await getVotingContract();
        const tx = await contract.endProposal(proposalId);
        await tx.wait();

        // Reload proposals
        await loadProposals();
    } catch (error: any) {
        proposalsState.error = error.message || 'Gagal mengakhiri proposal';
        throw error;
    } finally {
        proposalsState.isLoading = false;
    }
}

/**
 * Set filter
 */
export function setFilter(filter: 'all' | 'active' | 'ended'): void {
    proposalsState.filter = filter;
}

/**
 * Computed values
 */
export const proposals = {
    get all() {
        return proposalsState.proposals;
    },
    get filtered() {
        const now = Math.floor(Date.now() / 1000);

        switch (proposalsState.filter) {
            case 'active':
                return proposalsState.proposals.filter(p => p.active && p.deadline > now);
            case 'ended':
                return proposalsState.proposals.filter(p => !p.active || p.deadline <= now);
            default:
                return proposalsState.proposals;
        }
    },
    get isLoading() {
        return proposalsState.isLoading;
    },
    get error() {
        return proposalsState.error;
    },
    get filter() {
        return proposalsState.filter;
    },
    get stats() {
        const now = Math.floor(Date.now() / 1000);
        const active = proposalsState.proposals.filter(p => p.active && p.deadline > now).length;
        const ended = proposalsState.proposals.filter(p => !p.active || p.deadline <= now).length;
        const totalVotes = proposalsState.proposals.reduce((sum, p) => sum + p.yesVotes + p.noVotes, 0);

        return {
            total: proposalsState.proposals.length,
            active,
            ended,
            totalVotes
        };
    }
};
