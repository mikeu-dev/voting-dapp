# Voting dApp - Decentralized Voting Platform

Platform voting terdesentralisasi yang dibangun dengan **SvelteKit** dan **Ethereum Smart Contracts**. Aplikasi ini memungkinkan pengguna untuk membuat proposal dan memberikan vote secara transparan dan aman menggunakan teknologi blockchain.

![Voting dApp](https://img.shields.io/badge/SvelteKit-FF3E00?style=for-the-badge&logo=svelte&logoColor=white)
![Solidity](https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white)
![Ethereum](https://img.shields.io/badge/Ethereum-3C3C3D?style=for-the-badge&logo=ethereum&logoColor=white)

## ✨ Fitur

- 🔐 **Wallet Integration** - Connect dengan MetaMask
- 📝 **Create Proposals** - Buat proposal voting dengan deadline
- 🗳️ **Vote** - Berikan vote Yes/No pada proposal
- 📊 **Real-time Results** - Lihat hasil voting secara real-time
- 🔒 **Secure** - Satu wallet = satu vote per proposal
- 🎨 **Modern UI** - Glassmorphism design dengan smooth animations
- 📱 **Responsive** - Mobile-friendly interface

## 🛠️ Tech Stack

### Smart Contract
- **Solidity** ^0.8.28
- **Hardhat** - Development environment
- **Ethers.js** - Ethereum library

### Frontend
- **SvelteKit** - Web framework
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Svelte 5 Runes** - State management

## 📋 Prerequisites

- **Node.js** >= 18.x
- **pnpm** (atau npm/yarn)
- **MetaMask** browser extension

## 🚀 Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Compile Smart Contract

```bash
pnpm compile
```

### 3. Start Local Blockchain

Buka terminal baru dan jalankan:

```bash
pnpm node
```

Ini akan memulai Hardhat local network di `http://127.0.0.1:8545`

### 4. Deploy Contract

Di terminal lain, deploy contract ke local network:

```bash
pnpm deploy:local
```

Contract address dan ABI akan otomatis tersimpan di `src/lib/config/`

### 5. Configure MetaMask

1. Buka MetaMask
2. Tambah network baru:
   - **Network Name**: Hardhat Local
   - **RPC URL**: http://127.0.0.1:8545
   - **Chain ID**: 31337
   - **Currency Symbol**: ETH

3. Import test account dari Hardhat node output (copy private key dari Account #0)

### 6. Start Development Server

```bash
pnpm dev
```

Buka browser di `http://localhost:5173`

## 🧪 Testing

### Run Smart Contract Tests

```bash
pnpm test:contract
```

### Run Frontend Tests

```bash
pnpm test:unit
```

### Run E2E Tests

```bash
pnpm test:e2e
```

## 📁 Project Structure

```
voting-dapp/
├── contracts/              # Smart contracts
│   └── Voting.sol
├── scripts/                # Deployment scripts
│   └── deploy.cjs
├── test/                   # Contract tests
│   └── Voting.test.cjs
├── src/
│   ├── lib/
│   │   ├── components/     # Svelte components
│   │   │   ├── WalletConnect.svelte
│   │   │   ├── ProposalCard.svelte
│   │   │   ├── CreateProposal.svelte
│   │   │   └── ProposalList.svelte
│   │   ├── stores/         # State management
│   │   │   ├── wallet.svelte.ts
│   │   │   └── proposals.svelte.ts
│   │   ├── config/         # Contract config
│   │   │   ├── Voting.abi.json
│   │   │   └── deployment-localhost.json
│   │   └── web3.ts         # Web3 utilities
│   └── routes/             # SvelteKit routes
│       ├── +layout.svelte
│       ├── +page.svelte
│       └── layout.css
├── hardhat.config.cjs      # Hardhat configuration
└── package.json
```

## 📜 Smart Contract Functions

### Create Proposal
```solidity
function createProposal(
    string memory _title,
    string memory _description,
    uint256 _duration
) external returns (uint256)
```

### Vote
```solidity
function vote(uint256 _proposalId, bool _support) external
```

### End Proposal
```solidity
function endProposal(uint256 _proposalId) external
```

### Query Functions
- `getProposal(uint256 _proposalId)` - Get proposal details
- `getAllProposals()` - Get all proposal IDs
- `getActiveProposals()` - Get active proposal IDs
- `hasUserVoted(uint256 _proposalId, address _user)` - Check if user voted
- `getTotalVotes(uint256 _proposalId)` - Get total votes

## 🎯 Usage Flow

1. **Connect Wallet** - Click "Connect Wallet" di header
2. **Create Proposal** - Click "Buat Proposal Baru", isi form
3. **Vote** - Pilih proposal, click "Vote Ya" atau "Vote Tidak"
4. **View Results** - Lihat progress bar untuk hasil real-time
5. **End Proposal** - Creator bisa mengakhiri proposal kapan saja

## 🔧 Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm compile` - Compile smart contracts
- `pnpm test:contract` - Run contract tests
- `pnpm deploy:local` - Deploy to local network
- `pnpm node` - Start Hardhat local node
- `pnpm format` - Format code with Prettier
- `pnpm lint` - Lint code

## 🌐 Deployment to Testnet

### 1. Setup Environment Variables

Create `.env` file:

```env
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
ETHERSCAN_API_KEY=your_etherscan_api_key
```

### 2. Update hardhat.config.cjs

Uncomment testnet configuration:

```javascript
sepolia: {
  url: process.env.SEPOLIA_RPC_URL || "",
  accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
}
```

### 3. Deploy

```bash
pnpm hardhat run scripts/deploy.cjs --network sepolia --config hardhat.config.cjs
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [SvelteKit](https://kit.svelte.dev/)
- [Hardhat](https://hardhat.org/)
- [Ethers.js](https://docs.ethers.org/)
- [TailwindCSS](https://tailwindcss.com/)

## 📧 Contact

Untuk pertanyaan atau feedback, silakan buka issue di repository ini.

---

**Built with ❤️ using SvelteKit & Ethereum**
