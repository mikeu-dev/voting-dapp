/**
 * Wallet Store - Svelte 5 Runes
 * Manages wallet connection state
 */

import { connectWallet, disconnectWallet, getCurrentAccount, getNetwork, getBalance, formatAddress } from '../web3';

interface WalletState {
    address: string | null;
    chainId: number | null;
    isConnected: boolean;
    balance: string;
    isConnecting: boolean;
    error: string | null;
}

const walletState = $state<WalletState>({
    address: null,
    chainId: null,
    isConnected: false,
    balance: '0',
    isConnecting: false,
    error: null
});

/**
 * Connect wallet
 */
export async function connect(): Promise<void> {
    walletState.isConnecting = true;
    walletState.error = null;

    try {
        const address = await connectWallet();
        const network = await getNetwork();
        const balance = await getBalance(address);

        walletState.address = address;
        walletState.chainId = network.chainId;
        walletState.balance = balance;
        walletState.isConnected = true;

        // Listen for account changes
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', handleAccountsChanged);
            window.ethereum.on('chainChanged', handleChainChanged);
        }
    } catch (error: any) {
        walletState.error = error.message || 'Gagal menghubungkan wallet';
        throw error;
    } finally {
        walletState.isConnecting = false;
    }
}

/**
 * Disconnect wallet
 */
export function disconnect(): void {
    disconnectWallet();

    walletState.address = null;
    walletState.chainId = null;
    walletState.isConnected = false;
    walletState.balance = '0';
    walletState.error = null;

    // Remove listeners
    if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
    }
}

/**
 * Handle account changes
 */
function handleAccountsChanged(accounts: string[]): void {
    if (accounts.length === 0) {
        disconnect();
    } else {
        walletState.address = accounts[0];
        updateBalance();
    }
}

/**
 * Handle chain changes
 */
function handleChainChanged(): void {
    // Reload page when chain changes (recommended by MetaMask)
    window.location.reload();
}

/**
 * Update balance
 */
async function updateBalance(): Promise<void> {
    if (!walletState.address) return;

    try {
        const balance = await getBalance(walletState.address);
        walletState.balance = balance;
    } catch (error) {
        console.error('Failed to update balance:', error);
    }
}

/**
 * Check if wallet is already connected on page load
 */
export async function checkConnection(): Promise<void> {
    try {
        const address = await getCurrentAccount();

        if (address) {
            const network = await getNetwork();
            const balance = await getBalance(address);

            walletState.address = address;
            walletState.chainId = network.chainId;
            walletState.balance = balance;
            walletState.isConnected = true;

            // Setup listeners
            if (window.ethereum) {
                window.ethereum.on('accountsChanged', handleAccountsChanged);
                window.ethereum.on('chainChanged', handleChainChanged);
            }
        }
    } catch (error) {
        console.error('Failed to check connection:', error);
    }
}

/**
 * Computed values
 */
export const wallet = {
    get address() {
        return walletState.address;
    },
    get formattedAddress() {
        return walletState.address ? formatAddress(walletState.address) : null;
    },
    get chainId() {
        return walletState.chainId;
    },
    get isConnected() {
        return walletState.isConnected;
    },
    get balance() {
        return walletState.balance;
    },
    get formattedBalance() {
        return parseFloat(walletState.balance).toFixed(4);
    },
    get isConnecting() {
        return walletState.isConnecting;
    },
    get error() {
        return walletState.error;
    }
};

declare global {
    interface Window {
        ethereum?: any;
    }
}
