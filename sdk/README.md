# Solaga SDK

Build your own casino games on the Solana blockchain using the Solaga platform.

## Features

- **Verifiable Randomness**: Cryptographically secure random number generation
- **Token Management**: Easy integration with Ga token
- **Game Templates**: Pre-built game examples (Coin Flip, Dice, etc.)
- **Type-Safe**: Full TypeScript support
- **Extensible**: Create custom games by extending base classes

## Installation

```bash
npm install @solaga/sdk
```

## Quick Start

### Creating a Simple Coin Flip Game

```typescript
import { Connection, PublicKey } from "@solana/web3.js";
import { AnchorProvider, BN } from "@coral-xyz/anchor";
import { CoinFlipGame, GameConfig } from "@solaga/sdk";

// Setup connection and provider
const connection = new Connection("https://api.devnet.solana.com");
const provider = new AnchorProvider(connection, wallet, {});

// Configure your game
const config: GameConfig = {
  programId: new PublicKey("YourGameProgramId"),
  minBet: new BN(1_000_000), // 1 Ga token
  maxBet: new BN(100_000_000), // 100 Ga tokens
  houseEdge: 2, // 2%
};

// Create game instance
const coreProgramId = new PublicKey("SolagaCoreProgramId");
const game = new CoinFlipGame(connection, provider, config, coreProgramId);

// Initialize the game (once)
await game.initialize();

// Place a bet
const betAmount = new BN(10_000_000); // 10 Ga tokens
const signature = await game.placeBet(betAmount, { side: "heads" });

// Resolve and get results
const result = await game.resolve();
console.log(`Won: ${result.won}, Payout: ${result.payout.toString()}`);
```

## Building Custom Games

Extend the `SolagaGame` base class to create your own games:

```typescript
import { SolagaGame, GameResult } from "@solaga/sdk";
import { BN } from "@coral-xyz/anchor";

export class RouletteGame extends SolagaGame {
  async initialize(): Promise<string> {
    // Initialize your game logic
    return "init_signature";
  }

  async placeBet(betAmount: BN, gameParams: { number: number }): Promise<string> {
    if (!this.validateBet(betAmount)) {
      throw new Error("Invalid bet amount");
    }

    // Implement bet placement logic
    return "bet_signature";
  }

  async resolve(): Promise<GameResult> {
    // Request randomness
    const randomnessReq = await this.randomness.requestRandomness({
      player: this.provider.wallet.publicKey,
      game: this.config.programId,
      betAmount: new BN(1000),
      minValue: 0,
      maxValue: 36, // Roulette numbers
    });

    const result = await randomnessReq.getResult();

    // Determine win/loss and calculate payout
    const won = result.value === yourChosenNumber;
    const payout = won ? this.calculatePayout(betAmount.mul(new BN(36))) : new BN(0);

    return {
      won,
      payout,
      randomValue: result.value,
      signature: randomnessReq.signature,
    };
  }
}
```

## API Reference

### Core Classes

#### `SolagaGame`
Base class for all games. Extend this to create custom games.

**Methods:**
- `initialize()`: Initialize game instance
- `placeBet(amount, params)`: Place a bet
- `resolve()`: Resolve game and get results
- `getPlayerState(player)`: Get player statistics
- `getConfig()`: Get game configuration

#### `VerifiableRandomness`
Handle verifiable random number generation.

**Methods:**
- `requestRandomness(request)`: Request a random number
- `verifyRandomness(result)`: Verify randomness proof
- `static generateLocal(min, max)`: Generate client-side random (for testing)
- `static calculatePayout(trueOdds, houseEdge)`: Calculate fair payout

#### `GaToken`
Manage Ga token interactions.

**Methods:**
- `getBalance(owner)`: Get token balance
- `transfer(from, to, owner, amount)`: Transfer tokens
- `getAssociatedTokenAccount(owner)`: Get ATA address
- `static formatAmount(amount, decimals)`: Format for display

### Utility Functions

#### `RandomnessUtils`
- `calculateProbability(favorable, total)`: Calculate win probability
- `calculateExpectedValue(bet, payout, probability)`: Calculate EV
- `simulateOutcomes(probability, iterations)`: Test game fairness

#### `TokenUtils`
- `calculateFee(amount, feePercentage)`: Calculate platform fee
- `hasSufficientBalance(balance, required)`: Check balance

## Examples

See the `examples/` directory for complete game implementations:
- Coin Flip
- Dice Roll
- Roulette
- Crash Game
- Slots

## License

MIT
