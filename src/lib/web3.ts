import { ethers, type BrowserProvider, type Contract } from 'ethers';
import VotingABI from './config/Voting.abi.json';
import deploymentInfo from './config/deployment-localhost.json';

let provider: BrowserProvider | null = null;
let signer: ethers.Signer | null = null;
let votingContract: Contract | null = null;

/**
 * Initialize Web3 provider dari MetaMask
 */
export async function getProvider(): Promise<BrowserProvider> {
    if (provider) return provider;

    if (typeof window === 'undefined' || !window.ethereum) {
        throw new Error('MetaMask tidak terdeteksi. Silakan install MetaMask extension.');
    }

    provider = new ethers.BrowserProvider(window.ethereum);
    return provider;
}

/**
 * Get signer (wallet yang terkoneksi)
 */
export async function getSigner(): Promise<ethers.Signer> {
    if (signer) return signer;

    const prov = await getProvider();
    signer = await prov.getSigner();
    return signer;
}

/**
 * Get Voting contract instance
 */
export async function getVotingContract(): Promise<Contract> {
    if (votingContract) return votingContract;

    const sign = await getSigner();
    votingContract = new ethers.Contract(deploymentInfo.address, VotingABI, sign);
    return votingContract;
}

/**
 * Connect wallet (request account access)
 */
export async function connectWallet(): Promise<string> {
    try {
        const prov = await getProvider();
        const accounts = await prov.send('eth_requestAccounts', []);

        if (accounts.length === 0) {
            throw new Error('Tidak ada account yang ditemukan');
        }

        // Reset signer untuk mendapatkan account yang baru
        signer = await prov.getSigner();
        votingContract = null; // Reset contract untuk menggunakan signer baru

        return accounts[0];
    } catch (error: any) {
        if (error.code === 4001) {
            throw new Error('User menolak koneksi wallet');
        }
        throw error;
    }
}

/**
 * Disconnect wallet
 */
export function disconnectWallet(): void {
    provider = null;
    signer = null;
    votingContract = null;
}

/**
 * Get current connected account
 */
export async function getCurrentAccount(): Promise<string | null> {
    try {
        const prov = await getProvider();
        const accounts = await prov.send('eth_accounts', []);
        return accounts.length > 0 ? accounts[0] : null;
    } catch {
        return null;
    }
}

/**
 * Get network information
 */
export async function getNetwork(): Promise<{ chainId: number; name: string }> {
    const prov = await getProvider();
    const network = await prov.getNetwork();
    return {
        chainId: Number(network.chainId),
        name: network.name
    };
}

/**
 * Switch network
 */
export async function switchNetwork(chainId: number): Promise<void> {
    if (!window.ethereum) {
        throw new Error('MetaMask tidak terdeteksi');
    }

    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${chainId.toString(16)}` }]
        });
    } catch (error: any) {
        // Error code 4902 means the chain has not been added to MetaMask
        if (error.code === 4902) {
            throw new Error(`Network dengan chainId ${chainId} belum ditambahkan ke MetaMask`);
        }
        throw error;
    }
}

/**
 * Get account balance
 */
export async function getBalance(address: string): Promise<string> {
    const prov = await getProvider();
    const balance = await prov.getBalance(address);
    return ethers.formatEther(balance);
}

/**
 * Format address untuk display (0x1234...5678)
 */
export function formatAddress(address: string): string {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format timestamp ke readable date
 */
export function formatTimestamp(timestamp: number): string {
    return new Date(timestamp * 1000).toLocaleString('id-ID');
}

/**
 * Calculate time remaining
 */
export function getTimeRemaining(deadline: number): string {
    const now = Math.floor(Date.now() / 1000);
    const remaining = deadline - now;

    if (remaining <= 0) return 'Berakhir';

    const days = Math.floor(remaining / 86400);
    const hours = Math.floor((remaining % 86400) / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);

    if (days > 0) return `${days} hari ${hours} jam`;
    if (hours > 0) return `${hours} jam ${minutes} menit`;
    return `${minutes} menit`;
}

// Type declarations untuk window.ethereum
declare global {
    interface Window {
        ethereum?: any;
    }
}
