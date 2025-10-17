# Solaga 🎰

A decentralized casino platform on Solana where users can play provably fair games and developers can build their own games using verifiable randomness.

## Project Vision

Solaga enables players to:
- Play casino games with **verifiable on-chain randomness**
- Build custom games using our **SDK and primitives**
- Create unique experiences like roulette, crash, slots, and more

All game outcomes are **provably fair** and can be verified on-chain.

## Project Structure

```
solaga/
├── programs/              # Solana programs (Rust)
│   ├── solaga-core/      # Core platform (randomness, tokens, treasury)
│   └── game-template/    # Example game implementation
├── app/                  # Next.js frontend
│   ├── components/       # React components
│   ├── contexts/         # Wallet providers
│   └── lib/             # Hooks and utilities
├── sdk/                  # TypeScript SDK for game developers
│   └── src/             # SDK source code
└── tests/               # Integration tests
```

## Features

### For Players
- 🎲 Play provably fair casino games
- 🔒 Verifiable randomness on-chain
- ⚡ Fast, low-cost transactions on Solana
- 💰 Native Ga token for betting

### For Developers
- 🛠️ Build custom games with our SDK
- 🎯 Pre-built primitives (randomness, token handling)
- 📚 Template games to fork and customize
- 🧪 Testing utilities for fair game verification

## Getting Started

### Prerequisites

Install the following tools:

1. **Node.js and npm** (already installed ✅)
   ```bash
   node --version  # Should be v18+
   ```

2. **Rust and Cargo**
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

3. **Solana CLI**
   ```bash
   sh -c "$(curl -sSfL https://release.solana.com/stable/install)"
   ```

4. **Anchor Framework**
   ```bash
   cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
   avm install latest
   avm use latest
   ```

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Install SDK dependencies**
   ```bash
   cd sdk
   npm install
   cd ..
   ```

3. **Install frontend dependencies**
   ```bash
   cd app
   npm install
   cd ..
   ```

### Development

#### Run the frontend
```bash
npm run dev
# Open http://localhost:3000
```

#### Build Solana programs
```bash
# Once Anchor is installed:
anchor build
```

#### Run tests
```bash
anchor test
```

#### Build SDK
```bash
cd sdk
npm run build
```

## Creating Your First Game

### 1. Use the SDK

```typescript
import { SolagaGame, GameConfig, VerifiableRandomness } from '@solaga/sdk';
import { Connection, PublicKey } from '@solana/web3.js';
import { AnchorProvider, BN } from '@coral-xyz/anchor';

// Extend SolagaGame
export class MyCustomGame extends SolagaGame {
  async initialize(): Promise<string> {
    // Initialize your game
  }

  async placeBet(betAmount: BN, gameParams: any): Promise<string> {
    // Place bet logic
  }

  async resolve(): Promise<GameResult> {
    // Use this.randomness to get verifiable random numbers
    const randomReq = await this.randomness.requestRandomness({
      player: this.provider.wallet.publicKey,
      game: this.config.programId,
      betAmount,
      minValue: 0,
      maxValue: 100,
    });

    const result = await randomReq.getResult();
    // Implement your game logic here
  }
}
```

### 2. Fork the Game Template

Copy `programs/game-template` and customize:

```bash
cp -r programs/game-template programs/my-game
cd programs/my-game
# Edit src/lib.rs with your game logic
```

### 3. Deploy Your Game

```bash
anchor build
anchor deploy --provider.cluster devnet
```

## SDK Documentation

See [`sdk/README.md`](./sdk/README.md) for detailed SDK documentation.

### Key SDK Components

- **`SolagaGame`** - Base class for all games
- **`VerifiableRandomness`** - On-chain random number generation
- **`GaToken`** - Token utilities for betting
- **`CoinFlipGame`** & **`DiceGame`** - Example implementations

## Architecture

### Core Components

1. **Solaga Core Program** (`programs/solaga-core`)
   - Platform treasury and liquidity management
   - Verifiable randomness service (Switchboard VRF)
   - Ga token integration
   - Game registry

2. **SDK** (`sdk/`)
   - TypeScript library for game developers
   - Pre-built game templates
   - Randomness utilities
   - Token management

3. **Frontend** (`app/`)
   - Next.js web application
   - Wallet integration (Phantom, Solflare, Backpack)
   - Example game UIs
   - Game discovery

## Randomness

Solaga uses **Switchboard VRF** (Verifiable Random Function) to ensure all game outcomes are:
- **Unpredictable** - Cannot be predicted before commitment
- **Verifiable** - Proof can be verified on-chain
- **Tamper-proof** - Neither players nor house can manipulate

## Token Economics

### Ga Token
- Native platform token for all games
- Used for betting and payouts
- Fees collected support platform treasury
- Liquidity providers earn yield

### House Edge
- Configurable per-game (typically 1-2%)
- Ensures platform sustainability
- Transparent and on-chain

## Roadmap

- [x] Core platform architecture
- [x] SDK for game developers
- [x] Example games (Coin Flip, Dice)
- [ ] Deploy to devnet
- [ ] Integrate Switchboard VRF
- [ ] Deploy Ga token
- [ ] Add more game templates (Roulette, Crash, Slots)
- [ ] Game marketplace
- [ ] Liquidity pools
- [ ] Revenue sharing for game creators
- [ ] Mobile app

## Contributing

We welcome contributions! Please see our contributing guidelines.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Security

- All contracts will be audited before mainnet deployment
- Bug bounty program coming soon
- Report security issues to: security@solaga.io

## License

MIT License - see LICENSE file for details

## Support

- 📚 [Documentation](https://docs.solaga.io)
- 💬 [Discord](https://discord.gg/solaga)
- 🐦 [Twitter](https://twitter.com/solaga)
- 📧 Email: hello@solaga.io

---

Built with ❤️ on Solana
