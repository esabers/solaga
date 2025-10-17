# Solaga Deployment Guide

## ✅ What's Already Done

1. **Ga Token Deployed** on Devnet
   - Mint: `9zvAeCQK4HFBVL3PXvKDcozDX7fER7ZL5QE22bcSA8jH`
   - Your Balance: 10,000 GA tokens

2. **Program Code Written**
   - Location: `programs/solaga-core/src/lib.rs`
   - Ready to deploy!

3. **Wallet Configured**
   - Address: `2FctaSdfVvXXieSWpfbPS9U9M7GkDt2tiKHqbzFQoU1z`
   - Has devnet SOL for deployment

## 🔧 Install Missing Build Tools

Run these commands in your terminal:

```bash
# Method 1: Try manual download (if network works)
curl https://release.solana.com/v1.18.20/solana-release-x86_64-apple-darwin.tar.bz2 | tar jxf -
cd solana-release
export PATH=$PWD/bin:$PATH

# Verify
cargo-build-bpf --version

# Method 2: Alternative download
wget https://github.com/solana-labs/solana/releases/download/v1.18.20/solana-release-aarch64-apple-darwin.tar.bz2
tar jxf solana-release-aarch64-apple-darwin.tar.bz2
export PATH=$PWD/solana-release/bin:$PATH
```

## 🚀 Deploy the Program

Once build tools are installed:

### Step 1: Build the Program

```bash
cd /Users/eriksaberski/Documents/GitHub/solaga
anchor build
```

This will create: `target/deploy/solaga_core.so`

### Step 2: Deploy to Devnet

```bash
anchor deploy --provider.cluster devnet
```

You'll see output like:
```
Program Id: 2ZDA4SP9JgRWjZmxkrkGkisn9ARfLerGpEdGjXjTCkZ1
```

### Step 3: Initialize the Pool

```bash
# Create escrow token account for the pool
spl-token create-account 9zvAeCQK4HFBVL3PXvKDcozDX7fER7ZL5QE22bcSA8jH --owner 2ZDA4SP9JgRWjZmxkrkGkisn9ARfLerGpEdGjXjTCkZ1

# Fund the pool with liquidity (send 50,000 GA tokens)
spl-token transfer 9zvAeCQK4HFBVL3PXvKDcozDX7fER7ZL5QE22bcSA8jH 50000 <ESCROW_TOKEN_ACCOUNT_ADDRESS>
```

### Step 4: Update Frontend

Edit `app/components/CoinFlipGame.tsx`:

```typescript
// Replace these lines:
const CORE_PROGRAM_ID = '11111111111111111111111111111111';
const GAME_PROGRAM_ID = '22222222222222222222222222222222';

// With:
const CORE_PROGRAM_ID = '2ZDA4SP9JgRWjZmxkrkGkisn9ARfLerGpEdGjXjTCkZ1';
const GAME_PROGRAM_ID = '2ZDA4SP9JgRWjZmxkrkGkisn9ARfLerGpEdGjXjTCkZ1'; // Same for now
```

## 🎮 How the Game Works

### On-Chain Logic

1. **Place Bet**
   - User deposits GA tokens
   - Chooses heads (0) or tails (1)
   - Tokens held in escrow

2. **Resolve Bet**
   - Uses Solana slot hash for randomness
   - Last byte % 2 determines outcome
   - Winner gets 1.9x their bet
   - Loser loses everything

3. **Pool Management**
   - All funds stored in program-controlled escrow
   - Track total wagered and paid out
   - House keeps 5.26% edge

### Game Stats

- **Minimum Bet**: 0.001 GA (1,000,000 lamports)
- **Maximum Bet**: 1 GA (1,000,000,000 lamports)
- **Payout**: 1.9x on win
- **House Edge**: ~5.26%

## 📊 View on Solana Explorer

**Ga Token:**
https://explorer.solana.com/address/9zvAeCQK4HFBVL3PXvKDcozDX7fER7ZL5QE22bcSA8jH?cluster=devnet

**Your Wallet:**
https://explorer.solana.com/address/2FctaSdfVvXXieSWpfbPS9U9M7GkDt2tiKHqbzFQoU1z?cluster=devnet

**Program (after deployment):**
https://explorer.solana.com/address/2ZDA4SP9JgRWjZmxkrkGkisn9ARfLerGpEdGjXjTCkZ1?cluster=devnet

## 🧪 Test the Game

### Via Command Line

```bash
# Place a bet (1 GA on heads)
anchor run test-bet

# Check bet status
solana account <BET_ACCOUNT_ADDRESS> --url devnet
```

### Via Frontend

1. Go to http://localhost:3000
2. Connect Phantom wallet (make sure on Devnet)
3. Click "Flip Coin"
4. Choose heads or tails
5. Confirm transaction
6. Wait for result!

## 🐛 Troubleshooting

### "Program not found"
- Make sure you deployed: `anchor deploy`
- Check you're on devnet: `solana config get`

### "Insufficient funds"
- You need SOL for transaction fees
- Get more: `solana airdrop 1`

### "Invalid account"
- Pool needs to be initialized first
- Create escrow token account

### Build fails
```bash
# Clean and rebuild
anchor clean
rm -rf target
anchor build
```

## 🎯 Next Steps

1. **Add More Games**
   - Copy `programs/solaga-core` structure
   - Modify game logic in `lib.rs`
   - Deploy as new program

2. **Improve Randomness**
   - Integrate Switchboard VRF
   - Use Solana's native randomness (1.18+)
   - Multi-step commit-reveal

3. **Add Features**
   - Player statistics
   - Leaderboard
   - Progressive jackpot
   - Multi-player modes

4. **Security Audits**
   - Test edge cases
   - Audit randomness
   - Check for exploits
   - Rate limiting

## 📞 Need Help?

The program is ready - it's just about getting the build environment set up!

Key files:
- Program: `programs/solaga-core/src/lib.rs`
- Frontend: `app/components/CoinFlipGame.tsx`
- Config: `Anchor.toml`
