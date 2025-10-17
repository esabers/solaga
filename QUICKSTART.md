# Quick Start Guide

Get Solaga running locally in 5 minutes!

## 1. Install Dependencies

The frontend is ready to run now. For Solana program development, you'll need:

```bash
# Install Rust (for Solana programs)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# Install Anchor (for Solana program development)
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

## 2. Run the Frontend

```bash
cd app
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 3. Connect Your Wallet

1. Install [Phantom Wallet](https://phantom.app/) browser extension
2. Create a wallet or import existing
3. Switch to **Devnet** in wallet settings
4. Click "Connect Wallet" in the app

## 4. Get Test Tokens

### Get Devnet SOL
```bash
# Airdrop SOL for transactions
solana airdrop 2 <YOUR_WALLET_ADDRESS> --url devnet
```

### Get Test Ga Tokens
> Note: Ga token isn't deployed yet. The app will show placeholder data.
>
> To deploy the token and programs, follow the full development guide in README.md

## 5. Play Games

Try the example games:
- **Coin Flip** - 50/50 chance, double your bet
- **Dice Roll** - Bet over/under, variable odds

> ⚠️ Currently in demo mode - games show mock results. Full functionality requires deploying Solana programs.

## Next Steps

### For Players
- Wait for mainnet launch
- Join our [Discord](https://discord.gg/solaga) for updates
- Follow on [Twitter](https://twitter.com/solaga)

### For Developers

#### Deploy Programs
```bash
# Build programs
anchor build

# Deploy to devnet
anchor deploy --provider.cluster devnet

# Update program IDs in app
# Edit app/app/page.tsx and update the program IDs
```

#### Create Your Own Game
```bash
# Copy template
cp -r programs/game-template programs/my-game

# Edit the game logic
code programs/my-game/src/lib.rs

# Build and test
anchor build
anchor test
```

#### Use the SDK
```bash
cd sdk
npm run build

# Link locally for development
npm link
cd ../app
npm link @solaga/sdk
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed game development guide.

## Troubleshooting

### Wallet Won't Connect
- Make sure you're on Devnet
- Try refreshing the page
- Check browser console for errors

### Games Not Working
- Games currently use mock data (programs not deployed)
- Deploy programs to devnet for full functionality
- Check wallet has SOL for transactions

### Build Errors
- Ensure all dependencies are installed
- Run `npm install` in both root and app directories
- Clear cache: `rm -rf node_modules && npm install`

### Anchor Build Fails
- Install Rust and Anchor (see step 1)
- Run `anchor --version` to verify installation
- Check `Anchor.toml` configuration

## Architecture Overview

```
┌─────────────┐
│   Frontend  │  Next.js + Wallet Adapters
│  (Port 3000)│
└──────┬──────┘
       │
       ↓
┌─────────────┐
│     SDK     │  TypeScript Game Library
│  @solaga/sdk│
└──────┬──────┘
       │
       ↓
┌─────────────┐
│   Solana    │  On-chain Programs
│  Programs   │  • solaga-core
│  (Devnet)   │  • game-template
└─────────────┘
```

## Key Files

- `app/app/page.tsx` - Main frontend page
- `sdk/src/` - SDK source code
- `programs/solaga-core/` - Core platform program
- `programs/game-template/` - Example game
- `Anchor.toml` - Anchor configuration

## Resources

- [Solana Docs](https://docs.solana.com/)
- [Anchor Book](https://book.anchor-lang.com/)
- [Wallet Adapter](https://github.com/solana-labs/wallet-adapter)
- [Switchboard VRF](https://docs.switchboard.xyz/)

## Support

Need help? Reach out:
- 💬 [Discord](https://discord.gg/solaga)
- 🐛 [GitHub Issues](https://github.com/yourusername/solaga/issues)
- 📧 Email: hello@solaga.io

Happy building! 🎰✨
